#!/usr/bin/env node
/**
 * 列出手册候选，帮 agent 挑对的用。【Tier 3：目录快照 + 运行时合并私有 + BM25 候选卡片】
 *
 *   node scripts/list.mjs <任务描述/关键词>       按相关度返回候选卡片（默认 top-20）
 *   node scripts/list.mjs <关键词> --top 5       自定义返回条数
 *   node scripts/list.mjs --catalog              列「全量压缩目录」（id｜一行 when｜分类｜来源），低置信度兜底用（旧名 --all 仍兼容，等价 --catalog）
 *   node scripts/list.mjs <关键词> --json        机器可读（含 retriever_version / schema_version / 词法状态 / coverage / margin）
 *   node scripts/list.mjs --kind experience      列武器库（按需读）
 *   node scripts/list.mjs --parent <作业手册id>   列某本作业手册的武器库
 *
 * 数据流（方案 §4.1，本机核实）：
 *   ① 读「共享目录快照」generated/catalog.shared.json（随技能包发）——路径相对技能包根解析
 *   ② 运行时扫描「私有目录」root/manuals（纯内存，不落盘、不缓存）
 *   ③ 按稳定 id 合并（同名时共享优先；私有同名不生效，每条 path 指向最终生效的那份）
 *   ④ 纯 JS BM25 打分 → top-K 候选卡片
 *
 * 无匹配要拆责任（方案 §4.2，决策 B）：
 *   - 脚本只报「词法证据状态」lexical_strong / lexical_weak / no_lexical_match / ambiguous，
 *     coverage（查询词权重覆盖率）、margin（top1/top2 相对差）只作诊断。
 *   - 语义判断（match / weak / none）归调用方模型。
 *   - 铁律：no_lexical_match ≠ no_relevant_manual；词法零命中不等于没有对口手册。
 *
 * 「重估触发」注记（方案 §7 / 决策 A）：现在不做 embedding / 独立服务 / MCP。只有真实评测证明
 * 存在「持续、明显、且元数据/词法补不齐」的召回缺口时才重议；届时唯一真解是放宽离线
 * （上查询侧编码器），不是把 BM25 调狠。
 */
import fs from "node:fs";
import path from "node:path";
import { createHash } from "node:crypto";
import { fileURLToPath } from "node:url";
import {
  RETRIEVER_VERSION,
  SCHEMA_VERSION,
  CATALOG_VERSION,
  CANONICAL_DATA_DIR,
  CAPABILITY_HINT,
  findCatalogPath,
  manualFieldText,
  manualTypeLabel,
  parseContractCards,
  readManuals,
  readManualsFrom,
  readSkillVersion,
  resolveLibraryDir,
  resolveRoot,
  toPosix,
  TAXONOMY,
} from "./lib.mjs";
import { norm, tokenize, TYPE_WEIGHT, matchAliasGroups } from "./tokenize.mjs";
import { detectTrigger } from "./trigger-check.mjs";
import { detectWeaponHook } from "./hook-manager.mjs";
import { detectClaudeLanguage } from "./claude-language.mjs";
import { searchSkills, reasonLine, availabilityOf, expandQuery } from "./skill-search.mjs";

export { RETRIEVER_VERSION, SCHEMA_VERSION };

// 可调的算法参数（集中放这里，方便以后用检索测试校准）
const K1 = 1.2;
const B = 0.75;
const FIELD_WEIGHTS = { name: 5, title: 5, keywords: 4, when: 3.5, description: 2.5, category: 2, body: 1 };
const ALIAS_FACTOR = 0.6;
const ABS_MIN = 0.8; // 低于此视为词法信号很弱（只影响词法状态判定，不做硬切候选）
const STRONG_MIN_COVERAGE = 0.5; // 强命中要求查询词权重覆盖到一半以上，低于此只算弱命中
const STRONG_MIN_MARGIN = 0.12; // 第一名与第二名差距太小 → 判为「候选接近」，不标强命中
const DEFAULT_TOP = 20;
// P0-2 B：「疑似没有对口」判定（在冻结 eval30 上校准；环境变量 AP_NO_NO_MATCH_HINT=1 关闭）
//   手册通道：词法弱命中，且 top1 分 < 16，或 top1 分 < 21 且 ≥top1/2 的候选有 ≥4 个（高分扎堆）→ 标疑似。
//   校准结果（eval30）：无匹配 6/6 标出；17 条有手册 gold 的 0 条被标。
const WEAK_TOP1_MIN = 16;
const WEAK_CROWD_TOP1 = 21;
const WEAK_CROWD_COUNT = 4;
const NO_MATCH_HINT_OFF = /^(1|true|yes)$/i.test(String(process.env.AP_NO_NO_MATCH_HINT || "").trim());
// P1-B1 降级（a）：对外文本只提示弱信号（不是结论），不再下「疑似没有对口手册」的判定；规则计算与 JSON 字段名不动，另加同值别名 weak_signal。
const MANUAL_NO_MATCH_HINT =
  "弱信号（不是结论）：下面候选可能不对口，只是词面接近；先读各条描述再判断，都不像就明说没有对口，别硬套最接近的一本（可 --catalog 看全量目录或换个说法再查）。";
// P1-B1：手册通道「疑似没有对口」泛化（复用 AP_NO_NO_MATCH_HINT 开关；只影响提示与诊断，不改分数/排序）
//   规则 W（weak_single_term）：kept 非空、21 <= top1 <= 30、top1 未命中 title、top5Share >= 0.85、margin >= 0.35。
//   规则 S（strong_generic_no_anchor）：lexical_strong、top1 >= 140、top1 为 research-manual、且该 top1 锚点组命中不同锚点数 < 2。
//   锚点只用于豁免、不参与打分；按原始查询 kwRaw 匹配（同一标签只计一次；research-manual 组含工作语境组）。
const B1_WEAK_TOP1_MIN = 21;
const B1_WEAK_TOP1_MAX = 30;
const B1_WEAK_TOP5_SHARE = 0.85;
const B1_WEAK_MARGIN = 0.35;
const B1_STRONG_TOP1_MIN = 140;
const B1_ANCHOR_MIN = 2;
const B1_ANCHOR_MANUALS = new Set(["research-manual"]);
const B1_WORK_ANCHOR_TERMS = [
  "项目", "团队", "公司", "部门", "岗位", "客户", "版本", "迭代", "上线", "发布",
  "运营", "销售", "推广", "营销", "品牌", "市场", "业务", "企业", "组织", "员工",
  "同事", "领导", "老板", "甲方", "乙方", "研发", "需求", "排期", "进度", "策划",
  "开业", "新店", "门店", "店铺", "创业", "经营", "生意", "团建", "培训", "课程",
  "招聘", "面试", "入职", "新品", "落地", "交付", "验收", "汇报", "复盘", "季度",
  "咖啡店", "书店", "餐厅", "饭店", "网店",
];
const B1_KAIDIAN_ANCHOR_RE = /开店|开(?:了)?(?:个|一家|家|一间|间)[一-龥]{0,4}店/;
const B1_RESEARCH_ANCHOR_TERMS = [
  "来源", "出处", "依据", "核实", "验证", "求证", "查证", "真的假的", "靠谱",
  "研究", "论文", "文献", "引用", "调研", "选型",
];
/** P1-B1：返回 top1 对应锚点组的命中标签（去重；非 research-manual 返回空）。 */
function b1AnchorHits(q, top1Id) {
  if (!B1_ANCHOR_MANUALS.has(top1Id)) return [];
  const labels = [];
  for (const t of B1_WORK_ANCHOR_TERMS) if (q.includes(t)) labels.push(t);
  if (B1_KAIDIAN_ANCHOR_RE.test(q)) labels.push("开店");
  if (top1Id === "research-manual") for (const t of B1_RESEARCH_ANCHOR_TERMS) if (q.includes(t)) labels.push(t);
  return [...new Set(labels)];
}
const SKILL_NO_MATCH_HINT =
  "疑似没有对口 skill：下面只是词面碰到的低分候选（top1 分 ≤2.2、前 10 没有名称命中）；先读描述，都不像就明说没有对口，别硬套最接近的一个；也可 list.mjs --catalog 看手册通道或换个说法再查。";
// 武器卡（合同卡）通道：弱信号提示 + 字段权重（与手册通道同一套分词 / 别名归一，打分轻量、可解释）
const WEAPON_WEAK_HINT =
  "弱信号（不是结论）：武器卡只是词面接近，先读每张卡的干什么 / 何时选再判断；都不像就按手册候选做，别硬套。";
const WEAPON_FIELD_W = { name: 4, aliases: 4, when: 2.5, does: 1.4, skills: 2.5, matrix: 1.5 };
const STAR_MATRIX_BONUS = 3;
const MATRIX_MARK_RANK = { "★": 3, "○": 2, "△": 1 };
const compactText = (s) => norm(s).replace(/[\s，。、；：？！,.;:?!「」『』（）()【】\[\]"'“”‘’《》<>—\-_…·/\\|+]/g, "");
/** 给一张武器卡打分：分词重叠（term × 字段权重）+ 名称 / aliases / 矩阵功能列名整列或首尾命中加权。 */
function scoreWeapon(w, qNorm) {
  const qterms = new Map();
  for (const { term, type } of tokenize(qNorm)) qterms.set(term, (qterms.get(term) || 0) + (TYPE_WEIGHT[type] || 1));
  const matrixCols = Array.isArray(w.matrixCols) ? w.matrixCols : [];
  const matrixMarks = w.matrixMarks && typeof w.matrixMarks === "object" && !Array.isArray(w.matrixMarks) ? w.matrixMarks : {};
  const textFields = {
    name: `${w.name} ${w.id}`,
    aliases: (w.aliases || []).join(" "),
    when: w.when || "",
    does: w.does || "",
    skills: (w.skills || []).join(" "),
    matrix: matrixCols.join(" "),
  };
  const termSets = {};
  for (const k of Object.keys(textFields)) termSets[k] = new Set(tokenize(textFields[k]).map((t) => t.term));
  let score = 0;
  let matchedQ = 0;
  let totalQ = 0;
  const hits = [];
  const matchedFields = new Set();
  for (const [term, qw] of qterms) {
    totalQ += qw;
    let fwSum = 0;
    for (const f of Object.keys(WEAPON_FIELD_W)) if (termSets[f].has(term)) { fwSum += WEAPON_FIELD_W[f]; matchedFields.add(f); }
    if (fwSum > 0) { score += qw * fwSum; matchedQ += qw; hits.push(term); }
  }
  const qCompact = compactText(qNorm);
  const exact = [];
  const seenExact = new Set();
  const addExact = (raw) => {
    const label = String(raw).trim();
    const k = label.toLowerCase();
    if (label && !seenExact.has(k)) { seenExact.add(k); exact.push(label); }
  };
  for (const raw of [w.name, w.id, ...(w.aliases || [])]) {
    const a = compactText(raw);
    if (a.length < 2) continue;
    if (qCompact === a || qCompact.includes(a)) { score += 6 + Math.min(5, a.length * 0.5); addExact(raw); }
    else if (a.length >= 4 && a.includes(qCompact) && qCompact.length >= 3) { score += 3; addExact(raw); }
  }
  // 矩阵功能列名（如 剪辑 / 字幕生成 / 烧录 / 资产库 / GLTF 导入）：整列命中或查询首尾包含该列；
  // 只落在列中间（如「配乐跟画面 / 剪辑点」里的「剪辑」）不算，避免把「剪辑」推给配乐工具。
  // 命中列时记下列名与格子档位；命中的列是 ★ 才加小分（只按命中列加权，不做工具全局加分）。
  const matrixMatches = [];
  let starColumnHit = false;
  for (const raw of matrixCols) {
    const main = String(raw).replace(/[（(][^）)]*[）)]/g, " ").replace(/\s+/g, " ").trim();
    const a = compactText(main);
    if (a.length < 2) continue;
    const base = 12 + Math.min(5, a.length * 0.5);
    let matched = false;
    if (qCompact === a) { score += base; matched = true; }
    else if (qCompact.includes(a)) { score += base * (a.length / qCompact.length); matched = true; }
    else if (a.includes(qCompact) && qCompact.length >= 2 && (a.startsWith(qCompact) || a.endsWith(qCompact))) {
      score += base * (qCompact.length / a.length);
      matched = true;
    }
    if (!matched) continue;
    addExact(main);
    matchedFields.add("matrix");
    const rawMark = matrixMarks[raw];
    const mark = Object.prototype.hasOwnProperty.call(MATRIX_MARK_RANK, rawMark) ? rawMark : null;
    matrixMatches.push({ column: String(raw), mark });
    if (mark === "★") starColumnHit = true;
  }
  if (starColumnHit) score += STAR_MATRIX_BONUS;
  const matrixMark = matrixMatches.reduce((best, m) => ((MATRIX_MARK_RANK[m.mark] || 0) > (MATRIX_MARK_RANK[best] || 0) ? m.mark : best), null);
  const qWords = new Set(tokenize(qNorm).filter((t) => t.type === "word").map((t) => t.term));
  for (const sk of w.skills || []) if (qWords.has(norm(sk))) { score += 3; addExact(sk); }
  const coverage = totalQ ? matchedQ / totalQ : 0;
  const contentHits = hits.filter((t) => [...t].length >= 2);
  const weak = score < 4 || contentHits.length === 0 || (exact.length === 0 && coverage < 0.34);
  return { score: Number(score.toFixed(2)), coverage: Number(coverage.toFixed(3)), exact, matchedFields: [...matchedFields], hits: contentHits.slice(0, 12), weak, matrixMatches, matrixMark };
}
// P1-B0：默认手册通道附带「需显式触发」skill 提示（只披露、不调用；环境变量 AP_NO_EXPLICIT_SKILL_HINT=1 关闭）。
//   候选 = searchSkills 结果里 needsExplicit && nameHit && score>=3.0 && hits>=2 且无明确冲突操作；取最高分，同分最多 2 条。
//   早退门：expandQuery 没有扩出英文词、query 也不含英文词 → 不扫 skill。
//   假设（2026-12-20 本机实测：824 个 skill 里 146 个 disabled-auto 的 name/description 全 ASCII，nonAsciiName=0、disabledCNdesc=0）：
//   disabled-auto skill 的 name/description 全 ASCII 是实测属性、不是契约；若出现中文名/中文描述，纯中文无扩词 query 会被早退门漏掉。
const EXPLICIT_HINT_OFF = /^(1|true|yes)$/i.test(String(process.env.AP_NO_EXPLICIT_SKILL_HINT || "").trim());
const EXPLICIT_HINT_TOP = 20;
const EXPLICIT_HINT_MIN_SCORE = 3.0;
const EXPLICIT_HINT_MIN_HITS = 2;
const EXPLICIT_HINT_MAX = 2;
// 护栏按「只挡冲突操作、不挡材料所在/提及对象」审计（2026-12-20）：
//   裸词 标题/文档/代码/注释 → 动词/产物语境；读后感/广告 是文种（写作任务可能对口）→ 删；
//   操作词与产物专名保留；video 侧删泛词「生成」，介绍 收窄为 产品/品牌介绍。
const EXPLICIT_WRITING_CONFLICT_RE = /翻译|总结(?!成)|摘要|概括|错别字|校对|(?:起|拟|取|想)\s*(?:个|一个|几个|两个|三个|[0-9一二两三四五六七八九十]+\s*个)?\s*标题|压缩|润色|配图|排版|解读|朗读|打印|发送|读一下|读一读|读读|讲了什么|讲的什么|正则|SQL|slogan|(?:(?:写|撰写|编写|起草|生成|做|制作|产出|输出|导出|整理|修改|改|新建|创建|补充)(?:一下|一个|一份|一篇|这个|这份|这篇|个|份|篇|这|那)*\s*(?:[A-Za-z][A-Za-z0-9 ._-]{0,12}\s*)?(?:API|接口|技术|使用说明|使用|产品|用户|说明|帮助|开发|需求)?|(?:API|接口|技术|使用说明|产品|用户|说明|帮助|开发|需求))\s*文档(?!里|中|内|的|时)|(?:写|加|添加|补|补充|编|敲|生成|改|修改)(?:一下|一个|一份|一段|这个|这份|这段|个|份|段|点|些|上)?\s*(?:[A-Za-z][A-Za-z0-9 ._-]{0,12}\s*)?(?:代码|注释)(?!时|的|里|中|内)/i;
const EXPLICIT_VIDEO_CONFLICT_RE = /脚本|策划|分镜|运营|(?:起|拟|取|想)\s*(?:个|一个|几个|两个|三个|[0-9一二两三四五六七八九十]+\s*个)?\s*标题|封面|文案|动画|祝福|教程|宣传|广告|vlog|剪辑|渲染|(?:产品|品牌)介绍|演示|开箱|测评|品牌/i;

const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = resolveRoot();
const libDir = resolveLibraryDir(skillDir, root);
const packagedLib = path.join(skillDir, "library");
const libIsPackaged = !!libDir && path.resolve(libDir) === path.resolve(packagedLib);
const warn = (s) => process.stderr.write(s + "\n");

/* ======================= ①+② 装载共享 + 私有 ======================= */

/** 把一本读出来的手册（readManuals* 形状）标准化成统一记录。 */
function fromBook(b, { source, absPath }) {
  return {
    id: String(b.name || "").trim(),
    name: String(b.name || "").trim(),
    title: b.title || "",
    description: String(b.description || ""),
    keywords: Array.isArray(b.keywords) ? b.keywords : [],
    when: String(b.when || ""),
    category: b.category || "",
    domain: b.domain || "",
    status: b.status || "active",
    superseded_by: b.superseded_by || "",
    type: b.type || "",
    kind: b.kind || "",
    parent: b.parent || "",
    body: String(b.body || ""),
    format: b.format || "manual",
    source,
    absPath,
    dispPath: toPosix(absPath),
  };
}

/** 从快照一条文档记录转成统一记录（路径相对技能包根 → 绝对）。 */
function fromCatalogDoc(d) {
  const absPath = path.join(skillDir, ...String(d.path || "").split("/"));
  return {
    id: String(d.id || d.name || "").trim(),
    name: String(d.id || d.name || "").trim(),
    title: d.title || "",
    description: String(d.description || ""),
    keywords: Array.isArray(d.keywords) ? d.keywords : [],
    when: String(d.when || ""),
    category: d.category || "",
    domain: d.domain || "",
    status: d.status || "active",
    superseded_by: d.superseded_by || "",
    type: d.type || "",
    kind: d.kind || "",
    parent: d.parent || "",
    body: String(d.body || ""),
    format: "manual",
    source: "共享",
    absPath,
    dispPath: toPosix(absPath),
  };
}

/** 快照 weapons 条 → 运行期武器卡记录（路径相对技能包根 → 绝对）。 */
function fromCatalogWeapon(w) {
  const absPath = path.join(skillDir, ...String(w.path || "").split("/"));
  return {
    id: String(w.id || ""),
    name: w.name || "",
    aliases: Array.isArray(w.aliases) ? w.aliases : [],
    tier: w.tier || "supplement",
    locator: w.locator || "",
    askUser: !!w.ask_user,
    when: w.when || "",
    does: w.does || "",
    best: w.best || "",
    skills: Array.isArray(w.skills) ? w.skills : [],
    line: Number(w.line) || 0,
    matrixCols: Array.isArray(w.matrix_cols) ? w.matrix_cols : [],
    matrixMarks: w.matrix_marks && typeof w.matrix_marks === "object" && !Array.isArray(w.matrix_marks) ? w.matrix_marks : {},
    parent: w.parent || "",
    source: "共享",
    absPath,
    dispPath: toPosix(absPath),
  };
}

/** 快照不可用时的实时扫描：直接从武器库正文解析合同卡（与 build-catalog 同一个解析器）。 */
function liveWeaponsFromBooks(books, source) {
  const out = [];
  for (const b of books) {
    if (!b || b.error || String(b.kind || "").toLowerCase() !== "experience") continue;
    const absPath = b.file;
    const dispPath = toPosix(absPath);
    for (const c of parseContractCards(b.body)) {
      out.push({
        id: c.id,
        name: c.name,
        aliases: c.aliases,
        tier: c.tier,
        locator: c.locator,
        askUser: !!c.askUser,
        when: c.when,
        does: c.does,
        best: c.best || "",
        skills: c.skills,
        line: (c.line || 0) + (b.bodyLineOffset || 0),
        matrixCols: c.matrixCols || [],
        matrixMarks: c.matrixMarks || {},
        parent: b.parent || "",
        source,
        absPath,
        dispPath,
      });
    }
  }
  return out;
}

/** 运行期对快照做「最小校验」（便宜、不重 hash）：JSON 能解析、版本兼容、documents 是数组、字段齐全。 */
function minimalValidate(cat) {
  if (!cat || typeof cat !== "object") return "快照不是对象";
  if (cat.catalog_version !== CATALOG_VERSION) return `catalog_version 不兼容（${cat.catalog_version} ≠ ${CATALOG_VERSION}）`;
  if (cat.retriever_version !== RETRIEVER_VERSION) return `retriever_version 不兼容（${cat.retriever_version} ≠ ${RETRIEVER_VERSION}）`;
  if (cat.schema_version !== SCHEMA_VERSION) return `schema_version 不兼容（${cat.schema_version} ≠ ${SCHEMA_VERSION}）`;
  const ver = readSkillVersion(skillDir);
  // 快照缺 skill_version（缺字段/空串）也视为不兼容，与 build-catalog 的 checkSnapshotConsistency 判定一致，避免静默用未经校验的快照。
  if (!ver || !cat.skill_version || cat.skill_version !== ver) return `skill_version 不兼容（${cat.skill_version || "缺失"} ≠ ${ver || "缺失"}）`;
  if (!Array.isArray(cat.documents)) return "documents 不是数组";
  for (const d of cat.documents) {
    if (!d || typeof d !== "object") return "documents 里有非对象条目";
    for (const k of ["id", "name", "path", "keywords", "when", "description"]) if (!(k in d)) return `文档 ${d.id || "?"} 缺字段 ${k}`;
  }
  return ""; // 通过
}

/**
 * 装载共享手册。返回 { docs, state, note }：
 *   state: 'fresh' 用快照 | 'absent' 无快照回退扫描 | 'stale' 版本不符回退扫描 | 'invalid' 损坏回退扫描 | 'scan' 外部指定库直接扫描 | 'none' 无共享库
 */
function loadShared() {
  if (!libDir) return { docs: [], weapons: [], state: "none", note: "" };
  if (!libIsPackaged) {
    // 非随包技能库（AGENT_PLAYBOOK_LIBRARY 外部指定，或 root 自己就是源仓库、共享库在 root 下）→ 直接扫，不信任快照（快照路径基于技能包根）
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), weapons: liveWeaponsFromBooks(books, "共享"), state: "scan", note: "" };
  }
  const catalogPath = findCatalogPath(skillDir);
  if (!catalogPath) {
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), weapons: liveWeaponsFromBooks(books, "共享"), state: "absent", note: "没有共享目录快照，已回退实时扫描共享库" };
  }
  let cat;
  try {
    cat = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
  } catch (err) {
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), weapons: liveWeaponsFromBooks(books, "共享"), state: "invalid", note: `共享目录快照损坏（${String(err.message).split("\n")[0]}），已回退实时扫描` };
  }
  const bad = minimalValidate(cat);
  if (bad) {
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    const state = /不是数组|非对象|缺字段|不是对象/.test(bad) ? "invalid" : "stale";
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), weapons: liveWeaponsFromBooks(books, "共享"), state, note: `共享目录快照不可用（${bad}），已回退实时扫描` };
  }
  if (!Array.isArray(cat.weapons)) {
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), weapons: liveWeaponsFromBooks(books, "共享"), state: "stale", note: "共享目录快照不可用（缺 weapons 段），已回退实时扫描" };
  }
  return { docs: cat.documents.map(fromCatalogDoc), weapons: cat.weapons.map(fromCatalogWeapon), state: "fresh", note: "" };
}

const sharedLoad = loadShared();
if (sharedLoad.note) warn(`[catalog:${sharedLoad.state}] ${sharedLoad.note}`);

const privBooks = readManuals(root).filter((b) => !b.error);
const privDocs = privBooks.map((b) => fromBook(b, { source: "私有", absPath: b.file }));

/* ---------------- 武器卡（合同卡）：共享快照 weapons + 私有实时解析，按 id 合并（同名共享优先，私有同名不生效） ---------------- */
const weaponsAll = Array.isArray(sharedLoad.weapons) ? [...sharedLoad.weapons] : [];
const sharedWeaponIds = new Set(weaponsAll.map((x) => String(x.id || "").toLowerCase()).filter(Boolean));
const sharedBookIds = new Set(sharedLoad.docs.map((d) => String(d.id || "").toLowerCase()).filter(Boolean));
for (const w of liveWeaponsFromBooks(privBooks.filter((b) => !sharedBookIds.has(String(b.name || "").toLowerCase())), "私有")) {
  if (sharedWeaponIds.has(String(w.id || "").toLowerCase())) continue;
  weaponsAll.push(w);
}

/* ---------------- ③ 按稳定 id 合并：同名共享优先（私有同名不生效） ---------------- */
const byId = new Map();
for (const d of sharedLoad.docs) if (d.id) byId.set(d.id.toLowerCase(), d);
for (const d of privDocs) {
  if (!d.id) continue;
  const key = d.id.toLowerCase();
  // 同名私有不再覆盖共享：共享那本生效，私有同名被忽略
  if (byId.has(key)) continue;
  byId.set(key, d);
}
const all = [...byId.values()];

const opts = parseArgs(process.argv.slice(2));
const isExp = (d) => String(d.kind || "").toLowerCase() === "experience";
const docsAll = all.filter((d) => !isExp(d));
// --domain <大类> / --category <类目>：先收窄范围再检索（渐进披露：目录 → 大类 → 类目 → 手册）
const scopeDomain = String(opts.domain || "").trim();
const scopeCategory = String(opts.category || "").trim();
const scopeOn = !!(scopeDomain || scopeCategory);
const docs = scopeOn
  ? docsAll.filter((d) => (!scopeDomain || String(d.domain || "") === scopeDomain) && (!scopeCategory || String(d.category || "") === scopeCategory))
  : docsAll;
const exps = all.filter(isExp);
const nPriv = docs.filter((d) => d.source === "私有").length;
const nShared = docs.filter((d) => d.source === "共享").length;

// 附属武器库归组：主手册候选卡片按 parent 带出 attachedExp（共享快照 + 私有运行时已合并进 exps；节标题运行时从正文 ### 提取）；只是「选了这本才有」的提示，只读当前主手册这本
const expByParent = new Map();
for (const e of exps) {
  const k = String(e.parent || "").toLowerCase();
  if (!k) continue;
  if (!expByParent.has(k)) expByParent.set(k, []);
  expByParent.get(k).push(e);
}
// 节标题运行时从正文提取。注意：共享快照里的 body 会被截断（≤8000 字符），长武器库会漏掉靠后的节，
// 所以优先读原文件整本正文；读不到再退回 body。
const expHeadings = (e) => {
  let body = String(e.body || "");
  try {
    if (e.absPath && fs.existsSync(e.absPath)) body = fs.readFileSync(e.absPath, "utf8");
  } catch {
    /* 读不到就用 body */
  }
  return body.split("\n").filter((l) => /^###\s+/.test(l)).map((l) => l.replace(/^###\s+/, "").trim());
};
const attachedExpOf = (d) => (expByParent.get(String(d.id || d.name || "").toLowerCase()) || []).map((e) => ({ id: e.id, title: e.title, source: e.source, sections: expHeadings(e) }));

/* ---------------- 建小型内存索引（BM25） ---------------- */
for (const d of docs) {
  const ft = manualFieldText(d);
  d.norm = {};
  d.fields = {};
  for (const f of Object.keys(FIELD_WEIGHTS)) {
    const toks = tokenize(ft[f]);
    const tf = new Map();
    for (const { term } of toks) tf.set(term, (tf.get(term) || 0) + 1);
    d.fields[f] = { tf, len: toks.length };
    d.norm[f] = norm(ft[f]).replace(/\s+/g, " ");
  }
}
const N = docs.length;
const df = new Map();
for (const d of docs) {
  const seen = new Set();
  for (const f of Object.keys(FIELD_WEIGHTS)) for (const term of d.fields[f].tf.keys()) seen.add(term);
  for (const term of seen) df.set(term, (df.get(term) || 0) + 1);
}
const idfOf = (term) => {
  const dfv = df.get(term) || 0;
  return Math.log(1 + (N - dfv + 0.5) / (dfv + 0.5));
};
const avgLen = {};
for (const f of Object.keys(FIELD_WEIGHTS)) {
  const total = docs.reduce((s, d) => s + d.fields[f].len, 0);
  avgLen[f] = total / Math.max(1, N);
}

/* ======================= P0-2 E：--log（默认关，--log 才写） ======================= */
// 本机 JSONL 日志：~/.agents/skills/agent-playbook-data/logs/list-log.jsonl（AGENT_PLAYBOOK_LOG_PATH 可改路径）。
// 只存：ts / channel / query_hash（sha256，原话不入库）/ 扩词后的任务词 / top-N 候选 id 与排名、分 / 快照版本。
// 保留 30 天：每次写入顺手清掉 30 天前的行。写失败不影响检索。
const LOG_RETENTION_DAYS = 30;
const logFilePath = () => process.env.AGENT_PLAYBOOK_LOG_PATH || path.join(CANONICAL_DATA_DIR, "logs", "list-log.jsonl");
const queryHash = (q) => "sha256:" + createHash("sha256").update(String(q || "").trim(), "utf8").digest("hex");
function appendSearchLog(entry) {
  try {
    const now = new Date();
    const line = JSON.stringify({ ts: now.toISOString(), ...entry });
    const file = logFilePath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const cutoff = now.getTime() - LOG_RETENTION_DAYS * 24 * 3600 * 1000;
    const keep = [];
    if (fs.existsSync(file)) {
      for (const l of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
        if (!l.trim()) continue;
        try {
          const o = JSON.parse(l);
          if (o && o.ts && Date.parse(o.ts) >= cutoff) keep.push(l);
        } catch {
          /* 丢掉坏行 */
        }
      }
    }
    keep.push(line);
    fs.writeFileSync(file, keep.join("\n") + "\n", "utf8");
  } catch {
    /* 日志失败不影响检索 */
  }
}
const logSnapshot = (extra = {}) => ({
  retriever_version: RETRIEVER_VERSION,
  skill_version: readSkillVersion(skillDir),
  catalog_state: sharedLoad.state,
  ...extra,
});

/* ======================= 参数解析 ======================= */
function parseArgs(argv) {
  const opts = { json: false, catalog: false, top: DEFAULT_TOP, topSet: false, words: [], kind: "", parent: "", search: false, weapons: false, log: false, domain: "", category: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opts.json = true;
    else if (a === "--all") opts.catalog = true; // 旧名兼容：--all 等价 --catalog（C21/C22）
    else if (a === "--catalog") opts.catalog = true;
    else if (a === "--log") opts.log = true;
    else if (a === "--top") { const n = parseInt(argv[++i], 10); if (Number.isFinite(n) && n > 0) { opts.top = n; opts.topSet = true; } }
    else if (/^--top=/.test(a)) { const n = parseInt(a.slice(6), 10); if (Number.isFinite(n) && n > 0) { opts.top = n; opts.topSet = true; } }
    else if (a === "--kind") opts.kind = String(argv[++i] || "").trim().toLowerCase();
    else if (/^--kind=/.test(a)) opts.kind = a.slice(7).trim().toLowerCase();
    else if (a === "--search") opts.search = true;
    else if (a === "--domain") opts.domain = String(argv[++i] || "").trim();
    else if (/^--domain=/.test(a)) opts.domain = a.slice(9).trim();
    else if (a === "--category") opts.category = String(argv[++i] || "").trim();
    else if (/^--category=/.test(a)) opts.category = a.slice(11).trim();
    else if (a === "--weapons") opts.weapons = true;
    else if (a === "--parent") opts.parent = String(argv[++i] || "").trim();
    else if (/^--parent=/.test(a)) opts.parent = a.slice(9).trim();
    else opts.words.push(a);
  }
  return opts;
}

const kwRaw = opts.words.join(" ").trim();
const normQ = norm(kwRaw).replace(/\s+/g, " ");

// 触发配置检测（只读）：SKILL「命中时」的自查已接进每次检索——只有结论是「需要提议」时，
// 才在输出末尾带一行 [触发配置]（--json 带 trigger_config 字段）；已配好 / 已拒绝 / 无可查 → 静默。
let tcHint = null;
try {
  const tc = detectTrigger({ skillDir });
  if (tc && tc.verdict === "propose") tcHint = tc;
} catch {
  /* 检测失败不影响检索 */
}
const tcField = tcHint
  ? {
      trigger_config: {
        verdict: tcHint.verdict,
        proposal: tcHint.proposal,
        target: tcHint.target,
        new_file: Boolean(tcHint.newFile),
        refuse_command: tcHint.refuseCommand,
      },
    }
  : {};
const tcHow = tcHint
  ? tcHint.newFile
    ? `这次是新建文件 ${tcHint.target}，只写常驻指令这一段。按 SKILL「命中时」处理：同一会话只处理一次——一句话问用户并等确认，同意才新建（不想要时整段或整个文件删掉即可），不同意就不建、也不改任何文件；拒绝就运行 ${tcHint.refuseCommand} 记下拒绝，之后不再提。`
    : `按 SKILL「命中时」处理：同一会话只处理一次——一句话问用户并等确认，同意才写（先备份、可回退）；拒绝就运行 ${tcHint.refuseCommand} 记下拒绝，之后不再提。`
  : "";
const tcLine = tcHint
  ? `[触发配置] 常驻指令还没配好（只读检测，未改动任何文件；在配好或拒绝前，每次检索都会带这一行）。${tcHow}提议：${tcHint.proposal}`
  : "";
// 武器库闸 hook 检测（只读，照 trigger-check 的机制）：只有「没装、也没拒绝、宿主有 settings.json」才在输出末尾带一行提议；
// 已装（含漂移）/ 已拒绝 / 非 Claude Code 宿主（没有 ~/.claude/settings.json）/ 读不了 → 静默。
let whHint = null;
try {
  const wh = detectWeaponHook({ skillDir });
  if (wh && wh.verdict === "propose") whHint = wh;
} catch {
  /* 检测失败不影响检索 */
}
const whField = whHint ? { weapon_hook: { verdict: "propose", install_command: whHint.installCommand, state_file: whHint.stateFile } } : {};
const whLine = whHint
  ? `[武器库闸未装（可选）] Claude Code 的武器库闸 hook 还没装（只读检测，未改动任何文件；装上或拒绝前每次检索都会带这一行）。按 SKILL「命中时：武器库闸」处理：同一会话只处理一次——一句话问用户；同意就运行 ${whHint.installCommand}（先备份 ~/.claude/settings.json，可 --uninstall 撤回；装上后每条消息自动查一次武器库、收工时 Stop 回执门核对回复有没有写「用了什么、影响了哪个决定」，不装照旧）；拒绝就把一行「- 拒绝：武器库闸」记进 ${whHint.stateFile}，之后不再提。`
  : "";
// Claude Code 语言设置检测（只读，同机制）：settings.json 在、没设 language、也没拒绝 → 带一行提议；
// 已设（其它语言也算）/ 已拒绝 / 非 Claude Code 宿主（没有 settings.json）/ 读不了 → 静默。
let lgHint = null;
try {
  const lg = detectClaudeLanguage({ skillDir });
  if (lg && lg.verdict === "propose") lgHint = lg;
} catch {
  /* 检测失败不影响检索 */
}
const lgField = lgHint
  ? { claude_language: { verdict: "propose", set_command: lgHint.setCommand, refuse_command: lgHint.refuseCommand, state_file: lgHint.stateFile } }
  : {};
const lgLine = lgHint
  ? `[Claude Code 语言设置（可选）] Claude Code 的默认语言还没设（只读检测，未改动任何文件；设好或拒绝前每次检索都会带这一行）。按 SKILL「命中时：Claude Code 语言设置」处理：同一会话只处理一次——一句话问用户；同意就运行 ${lgHint.setCommand}（在 ~/.claude/settings.json 顶层加 "language": "简体中文"，先备份、可 --unset 撤回；回复、语音听写、自动生成的会话标题都会跟着用简体中文）；拒绝就运行 ${lgHint.refuseCommand} 记下，之后不再提。`
  : "";
// 可选配置的文本输出：两条及以上同时要提议 → 合成一段 [可选配置] + 每条一条 bullet（新用户第一轮不用同时看几条「要不要装」）；
// 只一条 → 保持现行单行原样。--json 字段（trigger_config / weapon_hook / claude_language）各自不变。
const optItems = [
  tcLine && { label: "触发配置", line: tcLine, head: /^\[触发配置\] / },
  whLine && { label: "武器库闸（可选）", line: whLine, head: /^\[武器库闸未装（可选）\] / },
  lgLine && { label: "Claude Code 语言设置（可选）", line: lgLine, head: /^\[Claude Code 语言设置（可选）\] / },
].filter(Boolean);
const optFields = { ...tcField, ...whField, ...lgField };
const optCountText = (n) => (n === 2 ? "两" : n === 3 ? "三" : String(n));
const optConfigText = () => {
  if (optItems.length >= 2) {
    return [
      `[可选配置] 还有${optCountText(optItems.length)}条可选配置没配（只读检测，未改动任何文件；在配好或拒绝前，每次检索都会带这一段）。同一会话只处理一次——一句话问用户；同意才写 / 装（改已有文件会先备份，可回退），拒绝按各条说的记下。`,
      ...optItems.map((o) => `- ${o.label}：` + o.line.replace(o.head, "")),
    ].join("\n");
  }
  return optItems.map((o) => o.line).join("\n");
};
const exitText = () => {
  const t = optConfigText();
  if (t) console.log(t);
  process.exit(0);
};

/* ======================= --weapons 参数互斥 / 无查询 ======================= */
// --weapons 与 --search / --catalog（含旧名 --all）/ --kind 互斥（各走各的通道）；--json / --top / --log 可用。
// --weapons 可以加 --parent <作业手册id>：武器卡通道只扫这本手册的武器库（作用域过滤）；手册通道照常。
// 单用 --parent 仍是「列某本作业手册的武器库」（下面的显式取分支）。
if (opts.weapons) {
  const conflicts = [];
  if (opts.search) conflicts.push("--search");
  if (opts.catalog) conflicts.push("--catalog");
  if (opts.kind) conflicts.push("--kind");
  if (conflicts.length) {
    const msg = `--weapons 不能和 ${conflicts.join(" / ")} 一起用：--weapons 是合并检索（手册 + 武器卡），要单查某一边请分开跑（已装 skill 用 --search）。`;
    if (opts.json) console.log(JSON.stringify({ ...optFields, mode: "weapons", error: "conflicting-flags", conflicting: conflicts, message: msg }, null, 2));
    else console.error(msg);
    process.exit(2);
  }
  if (!kwRaw) {
    if (opts.json) {
      console.log(JSON.stringify({ ...optFields, mode: "weapons", error: "no-query" }, null, 2));
      process.exit(0);
    }
    printUsage();
    exitText();
  }
}

const fieldName = (f) => ({ name: "id", title: "标题", keywords: "关键词", when: "何时用", description: "说明", category: "分类", body: "正文" }[f] || f);

function printUsage() {
  console.log("用法：node scripts/list.mjs <任务描述或关键词>        （返回 top-20 候选卡片，带词法状态 / coverage / margin）");
  console.log("      node scripts/list.mjs --catalog                 （列全量压缩目录（按大类 → 类目分组），低置信度兜底用；旧名 --all 同）");
  console.log("      node scripts/list.mjs --catalog --domain <大类>  （只看某个大类；可再加 --category <类目> 收窄）");
  console.log("      node scripts/list.mjs <关键词> --domain <大类> [--category <类目>]  （先按大类 / 类目收窄再检索）");
  console.log("      node scripts/list.mjs <关键词> --top 5 --json    （机器可读）");
  console.log("      node scripts/list.mjs --kind experience         （列武器库，按需读）");
  console.log("      node scripts/list.mjs --parent <作业手册id>      （列某本作业手册的武器库）");
  console.log(`      node scripts/list.mjs --search "<关键词>" --top 5   （现场扫已装 skill：name + 路径 + 命中理由，不塞正文）`);
  console.log(`      node scripts/list.mjs --weapons "<原话>" --top 5   （【武器库候选】合并检索：手册 + 武器卡；手册常规 ≤3、武器卡 ≤2（硬上限）、总数默认 5，武器卡不足时手册回填；--json 的 mode="weapons"）`);
  console.log(`      node scripts/list.mjs --weapons "<原话>" --parent <作业手册id>   （--parent 只限定武器卡通道：武器卡只扫这本手册的武器库；手册候选仍查全库，用于阶段交接）`);
  console.log(`      node scripts/list.mjs <关键词> --log              （把本次查询哈希 / 扩词 / top 候选 id 追加到本机日志；默认关；保留 30 天；不存原话）`);
  const catState = { fresh: "共享快照", absent: "共享实时扫描", stale: "共享实时扫描", invalid: "共享实时扫描", scan: "共享实时扫描", none: "无共享库" }[sharedLoad.state] || sharedLoad.state;
  console.log(`现有手册：私有 ${nPriv} 本 · 共享 ${nShared} 本（${catState}）` + (exps.length ? `（另武器库 ${exps.length} 本，默认不进检索）` : ""));
}

/* ======================= 武器库：显式取 ======================= */
const wantExp = !opts.weapons && (opts.kind === "experience" || !!opts.parent); // --weapons --parent 走下面的合并检索，不是列武器库
if (wantExp) {
  // --parent <主手册id>：取该主手册的附属经验整本（不做节内检索，多余关键词忽略）；--kind experience：列全部
  const list = exps.filter((d) => (opts.parent ? String(d.parent || "").toLowerCase() === opts.parent.toLowerCase() : true));
  if (opts.json) {
    console.log(JSON.stringify({ ...optFields, retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION, mode: "experience", catalog_state: sharedLoad.state,
      count: list.length, candidates: list.map((d) => ({ id: d.id, title: d.title, parent: d.parent, source: d.source, path: d.dispPath })) }, null, 2));
    process.exit(0);
  }
  if (!list.length) {
    console.log(opts.parent ? `「${opts.parent}」还没有武器库。` : "还没有任何武器库。");
    exitText();
  }
  console.log("（武器库：功能 × 武器矩阵 + 各工具配套 + 预设只作候选；只读当前选定主手册这本，不是主手册的做法与交付要求，按需读）");
  for (const d of list) console.log(`- ${d.title}  [${d.id}]（${d.source}${d.parent ? ` · 附属 ${d.parent}` : ""}）\n  ${d.description}\n  ${d.dispPath}`);
  exitText();
}

/* ======================= --catalog：全量压缩目录（低置信度兜底） ======================= */
const oneLine = (s, n = 60) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};

/* ======================= P0-2 C：候选卡（前 4 个并排 + 不要用于 + 去处） ======================= */
// 「不要用于」从手册正文「何时不用」节自动抽一句（≤40 字）；抽不到显示「未提供」，不生成式补写。
// 文本卡片限长：何时用 ≤60 字、不要用于 ≤40 字；--json 加 not_for / type / type_label 新字段（旧字段不删）。
// 环境变量 AP_NO_CARD=1 关闭卡片、回到旧列表文本。
const NOT_FOR_MAX = 40;
const CARD_WHEN_MAX = 60;
const CARD_BEST_MAX = 120;
const CARD_REST_WHEN_MAX = 60;
const CARD_N = 4;
const CARD_OFF = /^(1|true|yes)$/i.test(String(process.env.AP_NO_CARD || "").trim());
const cleanInline = (s) =>
  String(s || "")
    .replace(/\*\*|__/g, "")
    .replace(/`/g, "")
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/\s+/g, " ")
    .trim();
const clipChars = (s, n) => {
  const arr = [...String(s || "")];
  return arr.length > n ? arr.slice(0, n - 1).join("") + "…" : arr.join("");
};
const clipNotFor = (text) => {
  const t = cleanInline(text).replace(/[。.]$/, "").trim();
  if ([...t].length <= NOT_FOR_MAX) return t;
  const head = [...t].slice(0, NOT_FOR_MAX - 1).join("");
  const idx = Math.max(head.lastIndexOf("；"), head.lastIndexOf(";"), head.lastIndexOf("，"));
  if (idx >= 12) return head.slice(0, idx) + "…";
  return head + "…";
};
/** 从正文抽「何时不用」一句：优先 `**不用**：…` / `不用：…` 行；否则取该节第一条列表项。抽不到返回 ""。 */
function extractNotFor(bodyText) {
  const lines = String(bodyText || "").split(/\r?\n/);
  const i = lines.findIndex((l) => /^##\s+.*何时不用/.test(l));
  if (i < 0) return "";
  const buf = [];
  for (let j = i + 1; j < lines.length; j++) {
    if (/^##\s+/.test(lines[j])) break;
    buf.push(lines[j]);
  }
  for (const l of buf) {
    const m = l.match(/(?:\*\*)?(?:不用于|不用)(?:\*\*)?\s*[:：]\s*(.+)$/);
    if (m) return clipNotFor(m[1]);
  }
  for (const l of buf) {
    const m = l.match(/^\s*[-*]\s+(.+)$/);
    if (m) return clipNotFor(m[1]);
  }
  return "";
}
const notForCache = new Map();
/** 优先读原文件整本正文（快照 body 截断 8000 字）；读不到退回 body；没有「何时不用」节 → 「未提供」。 */
function notForOf(d) {
  const key = d.id || d.name;
  if (notForCache.has(key)) return notForCache.get(key);
  let body = String(d.body || "");
  try {
    if (d.absPath && fs.existsSync(d.absPath)) body = fs.readFileSync(d.absPath, "utf8");
  } catch {
    /* 读不到就用 body */
  }
  const v = extractNotFor(body) || "未提供";
  notForCache.set(key, v);
  return v;
}
const typeLabelOf = (d) => {
  const cls = d.domain && d.category ? ` · ${d.domain} / ${d.category}` : d.category ? ` · ${d.category}` : d.domain ? ` · ${d.domain}` : "";
  const st = d.status === "deprecated" ? `｜已停用${d.superseded_by ? ` → ${d.superseded_by}` : ""}` : d.status === "experimental" ? "｜实验" : "";
  return `${manualTypeLabel(d.type)}${cls}（${d.source}）${st}`;
};
const shortExpOf = (d) => {
  const att = attachedExpOf(d);
  if (!att.length) return "";
  return att.map((a) => `${a.id}${a.sections.length ? `（${a.sections.length} 节；选定这本再读：--parent ${d.id}）` : ""}`).join("；");
};

/* ======================= --search：现场扫已装 skill ======================= */
// 与手册检索是两条路：手册读共享快照，skill 是现场扫文件系统。
// --json 的 mode 用 "skill_search"（手册是 "search"），两边字段不混。
if (opts.search) {
  const q = kwRaw;
  if (!q) {
    if (opts.json) console.log(JSON.stringify({ ...optFields, mode: "skill_search", error: "no-query" }, null, 2));
    else {
      console.log('用法：node scripts/list.mjs --search "<关键词>" [--top 5]');
      exitText();
    }
    process.exit(0);
  }
  const r = searchSkills(q, { top: opts.top });
  const expKeys = Object.keys(r.expansion || {});
  const sNoMatch = !!r.likelyNoMatch;
  const sHint = sNoMatch ? SKILL_NO_MATCH_HINT : null;
  if (opts.log) {
    const taskTerms = [];
    for (const k of expKeys) for (const e of r.expansion[k]) if (!taskTerms.includes(e)) taskTerms.push(e);
    appendSearchLog({
      channel: "skill",
      query_hash: queryHash(q),
      task_terms: taskTerms,
      top: r.results.map((s, i) => ({ id: s.name, rank: i + 1, score: Number(s.score.toFixed(2)) })),
      snapshot: logSnapshot({ scanned_skills: r.scanned }),
    });
  }
  // P0-2 D：availability（AP_NO_AVAILABILITY=1 关闭；关闭时只剩旧的 [需显式触发] 标记）
  const AVAIL_OFF = /^(1|true|yes)$/i.test(String(process.env.AP_NO_AVAILABILITY || "").trim());
  const availOf = (s) => (AVAIL_OFF ? null : availabilityOf(s));
  const availLine = (s, a) =>
    a.availability === "disabled-auto"
      ? `需宿主支持的显式调用方式（如用户自己输入 /${s.name} 触发；作者关了自动调用）`
      : a.evidence;
  if (opts.json) {
    console.log(JSON.stringify({
      ...optFields,
      mode: "skill_search",
      query: r.query,
      ...(expKeys.length ? { expansion: r.expansion } : {}),
      scanned: r.scanned,
      count: r.results.length,
      likely_no_match: sNoMatch,
      no_match_hint: sHint,
      results: r.results.map((s) => {
        const a = availOf(s);
        return {
          name: s.name,
          path: s.file,
          root: s.rootId,
          needs_explicit_invocation: s.needsExplicit,
          ...(a ? { availability: a.availability, availability_evidence: a.evidence } : {}),
          score: Number(s.score.toFixed(2)),
          reason: reasonLine(s),
          description: oneLine(s.description, 120),
        };
      }),
    }, null, 2));
    process.exit(0);
  }
  if (expKeys.length) {
    const all = [];
    for (const k of expKeys) for (const e of r.expansion[k]) if (!all.includes(e)) all.push(e);
    console.log(`检索词：${expKeys.join(" / ")}（已扩：${all.join(" / ")}）`);
  }
  console.log(`skill 搜索「${r.query}」→ 扫了 ${r.scanned} 个已装 skill，命中 ${r.results.length} 条（top ${opts.top}）`);
  if (!r.results.length) {
    console.log("（没有对得上的 skill）→ 疑似没有对口 skill：按通用方法做，并标明「未匹配 skill」；别编一个名字出来。");
    exitText();
  }
  if (sNoMatch) console.log(`⚠️ ${SKILL_NO_MATCH_HINT}`);
  for (const s of r.results) {
    const flag = s.needsExplicit ? "  [需显式触发]" : "";
    console.log(`- ${s.name}（${s.rootId}）${flag}  score=${s.score.toFixed(1)}`);
    const a = availOf(s);
    if (a) console.log(`  availability=${a.availability} — ${availLine(s, a)}`);
    console.log(`  ${oneLine(s.description, 110)}`);
    console.log(`  ${reasonLine(s)}`);
    console.log(`  ${s.file}`);
  }
  if (r.results.some((s) => s.needsExplicit)) {
    console.log("\n[需显式触发] = availability=disabled-auto：作者关掉了自动调用，别隐式调用；需宿主支持的显式调用方式（如用户自己输入 /<name> 触发），或给用户替代、由用户确认。");
  }
  console.log("\n选定就这一轮读它的 SKILL.md 做第一步，别只给建议。");
  exitText();
}


if (opts.catalog) {
  const domainOrder = Object.keys(TAXONOMY);
  const groups = [];
  for (const dm of [...domainOrder, ""]) {
    const inDomain = docs.filter((d) => {
      const dv = String(d.domain || "");
      return dm === "" ? !dv || !domainOrder.includes(dv) : dv === dm;
    });
    if (!inDomain.length) continue;
    const known = dm && TAXONOMY[dm] ? TAXONOMY[dm] : [];
    const cats = [];
    for (const ct of [...known, ""]) {
      const inCat = inDomain.filter((d) => (ct === "" ? !known.includes(d.category || "") : String(d.category || "") === ct));
      if (inCat.length) cats.push({ category: ct || "未分类", items: inCat });
    }
    groups.push({ domain: dm || "未分类", count: inDomain.length, categories: cats });
  }
  const statusTag = (d) => (d.status === "deprecated" ? `｜已停用${d.superseded_by ? ` → ${d.superseded_by}` : ""}` : d.status === "experimental" ? "｜实验" : "");
  const expsCatalog = scopeOn ? exps.filter((e) => docs.some((d) => String(d.id || "").toLowerCase() === String(e.parent || "").toLowerCase())) : exps;
  if (opts.json) {
    console.log(JSON.stringify({ ...optFields, retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION, mode: "catalog", catalog_state: sharedLoad.state,
      count: docs.length,
      ...(scopeOn ? { scope: { domain: scopeDomain || null, category: scopeCategory || null } } : {}),
      domains: groups.map((g) => ({ domain: g.domain, count: g.count, categories: g.categories.map((c) => ({ category: c.category, count: c.items.length })) })),
      candidates: docs.map((d) => ({ id: d.id, when: oneLine(d.when, 80), category: d.category, domain: d.domain || "", status: d.status || "active", superseded_by: d.superseded_by || "", manual_type: d.type || "", source: d.source, path: d.dispPath })),
      experience: expsCatalog.map((d) => ({ id: d.id, when: oneLine(d.when, 80), parent: d.parent, source: d.source })) }, null, 2));
    process.exit(0);
  }
  console.log("（--catalog：全量压缩目录，按「大类 → 类目」分组；每条带手册类型：整包手册 / 基础功能手册；先看大类，可加 --domain <大类> / --category <类目> 收窄，挑中某本再读全文）");
  if (scopeOn) console.log(`（已筛：${scopeDomain ? `domain=${scopeDomain}` : ""}${scopeDomain && scopeCategory ? " · " : ""}${scopeCategory ? `category=${scopeCategory}` : ""}）`);
  for (const g of groups) {
    console.log(`\n〔大类〕${g.domain}（${g.count} 本）`);
    for (const c of g.categories) {
      console.log(`  〔类目〕${c.category}（${c.items.length} 本）`);
      for (const d of c.items) console.log(`  - ${d.id}｜${manualTypeLabel(d.type)}｜${oneLine(d.when || d.description, 60)}｜${d.source}${statusTag(d)}`);
    }
  }
  if (expsCatalog.length) {
    console.log("\n（武器库：附属资源，不进常规检索）");
    for (const d of expsCatalog) console.log(`- ${d.id}｜${oneLine(d.when || d.description, 60)}｜附属 ${d.parent || "-"}｜${d.source}`);
  }
  const nBundle = docs.filter((d) => String(d.type || "").trim() === "整包手册").length;
  const nBasic = docs.filter((d) => String(d.type || "").trim() === "基础功能手册").length;
  const nUntyped = docs.length - nBundle - nBasic;
  const typePart = nBundle + nBasic ? `｜整包 ${nBundle} · 基础功能 ${nBasic}${nUntyped ? ` · 未标 ${nUntyped}` : ""}` : "";
  console.log(`\n共 ${docs.length} 本（私有 ${nPriv} · 共享 ${nShared}${typePart}）` + (expsCatalog.length ? ` · 武器库另 ${expsCatalog.length} 本` : ""));
  exitText();
}
if (!kwRaw) {
  printUsage();
  exitText();
}

/* ======================= BM25 打分 ======================= */
// 查询词项权重表：原始查询 token + 别名扩展 token（别名降权）
const qmap = new Map();
for (const { term, type } of tokenize(normQ)) qmap.set(term, (qmap.get(term) || 0) + (TYPE_WEIGHT[type] || 1));
for (const group of matchAliasGroups(normQ)) {
  for (const alias of group) {
    for (const { term, type } of tokenize(alias)) {
      const w = ALIAS_FACTOR * (TYPE_WEIGHT[type] || 1);
      qmap.set(term, (qmap.get(term) || 0) + w);
    }
  }
}
const totalQWeight = [...qmap.values()].reduce((s, w) => s + w, 0) || 1;

function scoreDoc(d) {
  let total = 0;
  const reasons = [];
  const matchedFields = [];
  const hitTerms = new Set();
  const termContrib = new Map();
  for (const f of Object.keys(FIELD_WEIGHTS)) {
    const { tf, len } = d.fields[f];
    let fs = 0;
    for (const [term, qw] of qmap) {
      const tfv = tf.get(term) || 0;
      if (!tfv) continue;
      const idf = idfOf(term);
      if (idf <= 0) continue;
      const v = (qw * idf * (tfv * (K1 + 1))) / (tfv + K1 * (1 - B + (B * len) / (avgLen[f] || 1)));
      fs += v;
      termContrib.set(term, (termContrib.get(term) || 0) + FIELD_WEIGHTS[f] * v);
      hitTerms.add(term);
    }
    if (fs > 0) {
      total += FIELD_WEIGHTS[f] * fs;
      if (f !== "body") matchedFields.push(f);
    }
  }
  // 精确短语加分
  const exact = [];
  let bonus = 0;
  if (normQ.length >= 2) {
    if (d.norm.title && d.norm.title.includes(normQ)) { bonus += 10; exact.push("标题整串"); }
    if (d.norm.keywords) {
      for (const kw of (Array.isArray(d.keywords) ? d.keywords : String(d.keywords || "").split(/[,，、;；|]/))) {
        const nk = norm(kw).trim();
        if (nk.length >= 2 && (d.norm.keywords.includes(nk) && (normQ.includes(nk) || nk.includes(normQ)))) { bonus += 9; exact.push(`关键词「${kw.trim()}」`); break; }
      }
    }
    if (d.norm.when && d.norm.when.includes(normQ)) { bonus += 4; exact.push("场景整串"); }
    if (d.norm.description && d.norm.description.includes(normQ)) { bonus += 2; exact.push("说明整串"); }
  }
  total += bonus;
  if (matchedFields.length) reasons.push("字段命中：" + matchedFields.map(fieldName).join("、"));
  if (exact.length) reasons.push("精确：" + [...new Set(exact)].join("、"));
  // coverage：doc 覆盖了多少查询词权重（诊断，不作概率）
  let covered = 0;
  for (const t of hitTerms) covered += qmap.get(t) || 0;
  const coverage = Math.min(1, covered / totalQWeight);
  // P1-B1：top1 诊断——term 贡献最大的 5 个之和 ÷ score（含 bonus；只作规则 W 特征，不进总分）
  const topContribs = [...termContrib.values()].sort((a, b) => b - a);
  let top5Sum = 0;
  for (let i = 0; i < Math.min(5, topContribs.length); i++) top5Sum += topContribs[i];
  const top5Share = total > 0 ? top5Sum / total : 0;
  return { score: total, reasons, strong: exact.length > 0, matchedFields, coverage, top5Share };
}

const scored = docs
  .map((d) => ({ d, ...scoreDoc(d) }))
  .filter((x) => x.score >= ABS_MIN) // 绝对噪声地板：丢掉纯属巧合的极小分，真命中通常是几十到几百
  .sort((a, b) => b.score - a.score || String(a.d.title).localeCompare(String(b.d.title)));

const top1 = scored.length ? scored[0].score : 0;
const top2 = scored.length > 1 ? scored[1].score : 0;
const margin = top2 > 0 ? (top1 - top2) / top1 : (top1 > 0 ? 1 : 0);
const topCoverage = scored.length ? scored[0].coverage : 0;
// 不按 REL_FLOOR 硬切（保召回）；只截到 top-K（默认 20）
const kept = scored.slice(0, opts.top);

/** 整体词法状态（只报证据，不替模型做语义判定）。 */
function lexicalState() {
  if (!kept.length) return "no_lexical_match";
  if (top1 < ABS_MIN) return "no_lexical_match";
  if (topCoverage < STRONG_MIN_COVERAGE) return "lexical_weak";
  if (top1 < WEAK_TOP1_MIN) return "lexical_weak"; // 分数太低不配叫强命中（低分靠覆盖率不能自动升强）
  if (margin < STRONG_MIN_MARGIN && kept.length >= 2) return "ambiguous";
  return "lexical_strong";
}
const LEX = lexicalState();
const LEX_LABEL = NO_MATCH_HINT_OFF
  ? {
      lexical_strong: "词法强命中（候选很可能对口，读描述确认）",
      lexical_weak: "词法弱命中（部分重合，务必读描述/看目录判断）",
      no_lexical_match: "词法没命中（≠ 没有对口手册，看 --catalog 或换说法）",
      ambiguous: "词法命中但候选接近（多本都像，读描述区分）",
    }[LEX]
  : {
      lexical_strong: "词法强命中（候选很可能对口，读描述确认）",
      lexical_weak: "词法弱命中（部分重合；先读候选描述，都不像就明说没有对口，别硬套最接近的一本）",
      no_lexical_match: "词法没命中（≠ 没有对口手册；先读候选描述，都不像就明说没有对口，别硬套最接近的一本；也可 --catalog 看全量目录或换说法）",
      ambiguous: "词法命中但候选接近（多本都像，读描述区分）",
    }[LEX];
const crowdedTop = scored.filter((x) => x.score >= top1 / 2).length;
const existingRuleHit = !kept.length || LEX === "no_lexical_match" || (LEX === "lexical_weak" && (top1 < WEAK_TOP1_MIN || (top1 < WEAK_CROWD_TOP1 && crowdedTop >= WEAK_CROWD_COUNT)));
const top1Doc = kept.length ? kept[0] : null;
const hintTitleHit = !!top1Doc && top1Doc.matchedFields.includes("title");
const hintTop5Share = top1Doc ? top1Doc.top5Share : 0;
const hintAnchorHits = top1Doc ? b1AnchorHits(kwRaw, top1Doc.d.id) : [];
const ruleWeakSingleTerm =
  !!top1Doc &&
  top1 >= B1_WEAK_TOP1_MIN && top1 <= B1_WEAK_TOP1_MAX &&
  !hintTitleHit &&
  hintTop5Share >= B1_WEAK_TOP5_SHARE &&
  margin >= B1_WEAK_MARGIN;
const ruleStrongGenericNoAnchor =
  LEX === "lexical_strong" &&
  top1 >= B1_STRONG_TOP1_MIN &&
  !!top1Doc && B1_ANCHOR_MANUALS.has(top1Doc.d.id) &&
  hintAnchorHits.length < B1_ANCHOR_MIN;
const noMatchRule = NO_MATCH_HINT_OFF
  ? null
  : existingRuleHit
    ? "existing"
    : ruleWeakSingleTerm
      ? "weak_single_term"
      : ruleStrongGenericNoAnchor
        ? "strong_generic_no_anchor"
        : null;
const likelyNoMatch = noMatchRule !== null;
const noMatchHint = likelyNoMatch ? MANUAL_NO_MATCH_HINT : null;
const hintFeatures = {
  top1_id: top1Doc ? top1Doc.d.id : null,
  top1_score: Number(top1.toFixed(2)),
  top5_share: Number(hintTop5Share.toFixed(3)),
  title_hit: hintTitleHit,
  anchor_hits: hintAnchorHits,
  anchor_count: hintAnchorHits.length,
};

/** B0：默认手册通道附带的「需显式触发」skill 提示（只列 disabled-auto；不改手册候选/字段）。 */
function hasExplicitSkillConflict(s, q) {
  const hits = (Array.isArray(s.hits) ? s.hits : []).map((h) => String(h).toLowerCase());
  if ((hits.includes("writing") || hits.includes("article")) && EXPLICIT_WRITING_CONFLICT_RE.test(q)) return true;
  if ((hits.includes("video") || hits.includes("short")) && EXPLICIT_VIDEO_CONFLICT_RE.test(q)) return true;
  return false;
}
function explicitSkillAction(name) {
  return `回复时请对用户明说：这个 skill（${name}）需用户按当前宿主支持的方式自己触发（例如在 Claude Code 里输入 /${name}，仅为示例，具体以当前宿主为准），不要自行调用。`;
}
function findExplicitSkillHints(query) {
  if (EXPLICIT_HINT_OFF || !query) return [];
  const { extra } = expandQuery(query);
  // 早退门：没有扩词且不含英文词 → 对 disabled-auto（当前安装里 name/desc 全 ASCII）不可能有词面命中。
  // 全 ASCII 是 2026-12-20 的实测属性、不是契约；见文件顶部常量注释。
  if (!extra.length && !/[A-Za-z]{2,}/.test(query)) return [];
  let res;
  try {
    res = searchSkills(query, { top: EXPLICIT_HINT_TOP });
  } catch {
    return [];
  }
  const eligible = (res.results || []).filter((s) =>
    s.needsExplicit === true &&
    s.nameHit === true &&
    typeof s.score === "number" && s.score >= EXPLICIT_HINT_MIN_SCORE &&
    Array.isArray(s.hits) && s.hits.length >= EXPLICIT_HINT_MIN_HITS &&
    !hasExplicitSkillConflict(s, query)
  );
  if (!eligible.length) return [];
  const topScore = eligible[0].score;
  return eligible
    .filter((s) => Math.abs(s.score - topScore) < 1e-9)
    .slice(0, EXPLICIT_HINT_MAX)
    .map((s) => {
      const av = availabilityOf(s);
      return {
        name: s.name,
        availability: av.availability,
        availability_evidence: av.evidence,
        needs_explicit_invocation: true,
        score: Number(s.score.toFixed(2)),
        hits: s.hits,
        action: explicitSkillAction(s.name),
      };
    });
}
function explicitSkillHintLine(hints) {
  if (!hints || !hints.length) return "";
  const names = hints.map((h) => h.name);
  const nameStr = names.join("、");
  if (hints.length === 1) {
    return `【需显式触发的 skill】另有一个可能对口但不能自动调用的 skill：${nameStr}（availability=disabled-auto，作者关了自动调用）。${hints[0].action}`;
  }
  return `【需显式触发的 skill】另有 ${hints.length} 个可能对口但不能自动调用的 skill（同分）：${nameStr}（availability=disabled-auto，作者关了自动调用）。回复时请对用户明说：这些 skill（${nameStr}）需用户按当前宿主支持的方式自己触发（例如在 Claude Code 里输入 ${names.map((n) => `/${n}`).join(" 或 ")}，仅为示例，具体以当前宿主为准），不要自行调用。`;
}
// --weapons 不扫已装 skill；「需显式触发」skill 提示只在普通手册通道跑（--weapons 模式下置空，避免扫盘）。
const explicitSkillHints = opts.weapons ? [] : findExplicitSkillHints(kwRaw);
const explicitSkillHintOut = explicitSkillHintLine(explicitSkillHints);

if (opts.log && !opts.weapons) {
  appendSearchLog({
    channel: "manual",
    query_hash: queryHash(kwRaw),
    task_terms: [], // 手册通道没有扩词；不记别名组里的中文词（短查询时它们等于原话片段）
    top: kept.map((x, i) => ({ id: x.d.id, rank: i + 1, score: Number(x.score.toFixed(2)) })),
    snapshot: logSnapshot(),
  });
}

/** 单卡词法标签（相对 top1 的位置，诊断用）。整体不是强命中、或这张卡自身覆盖率低，都不标强命中。 */
const cardLexical = (x) => {
  if (LEX === "no_lexical_match") return "no_lexical_match";
  if (LEX === "lexical_strong" && x.coverage >= STRONG_MIN_COVERAGE && x.score >= top1 * 0.75) return "lexical_strong";
  return "lexical_weak";
};

/* ======================= --weapons：手册 + 武器卡 合并检索 ======================= */
// 渐进披露里的「运行中」检索：一次查询给出两边候选，不混排——手册在前、武器卡在后。
// 配额：总条数默认 5（--top 可改，上限 5）；手册常规 ≤3、武器卡 ≤2（硬上限）；某边不够另一边回填（手册最多 5、武器卡硬上限 2）。
// 弱信号（likely_no_match）的那一边最多 1 条，并标「弱信号，先读描述再判断」。
// 手册侧沿用现成词法 / coverage / margin 判定（与手册通道同分同序）；武器卡侧同一套分词打分。
// 不再扫已装 skill（找已装 skill 用 list.mjs --search）；触发时 hook 只查手册（见 weapon-gate.mjs）。
// 旧命令与旧 --json mode 不动；本模式 --json mode="weapons"，--log channel="weapons"（只存哈希 / 候选 id、排名、分）。
if (opts.weapons) {
  // 武器卡侧：同一套分词打分；--parent <作业手册id> 时武器卡只扫这本手册的武器库（按卡上的 parent 过滤）；手册通道照常
  const weaponScope = opts.parent ? String(opts.parent).toLowerCase() : null;
  const weaponsScoped = weaponScope ? weaponsAll.filter((w) => String(w.parent || "").toLowerCase() === weaponScope) : weaponsAll;
  const weaponScored = weaponsScoped
    .map((w) => ({ w, ...scoreWeapon(w, normQ) }))
    .filter((x) => x.score > 0)
    .sort((a, b) => b.score - a.score || (a.w.id < b.w.id ? -1 : a.w.id > b.w.id ? 1 : 0));
  const weaponTop = weaponScored[0] || null;
  const weaponNoMatch = !weaponTop || weaponTop.weak;
  const WEAPONS_WEAPON_MAX = 2;
  const weaponPool = weaponNoMatch ? weaponScored.slice(0, 1) : weaponScored.slice(0, WEAPONS_WEAPON_MAX);
  const WEAPONS_TOTAL = 5;
  const WEAPONS_MANUAL_MAX = 3;
  const WEAPONS_WEAK_TAG = "弱信号，先读描述再判断";
  const total = Math.min(opts.topSet ? opts.top : WEAPONS_TOTAL, WEAPONS_TOTAL);

  // 手册侧（沿用现成门控）
  const manualWeak = likelyNoMatch;
  const manualPool = manualWeak ? kept.slice(0, 1) : kept.slice(0, total);

  // 槽位：两通道按 [手册, 武器卡] 轮转，某边用完按顺序回填（武器卡硬上限 2；手册可回填到 total）。
  const takeM = [];
  const takeW = [];
  let mi = 0;
  let wi = 0;
  const channelOrder = ["m", "w"];
  for (let i = 0; i < total; i++) {
    let placed = false;
    for (let k = 0; k < channelOrder.length && !placed; k++) {
      const ch = channelOrder[(i + k) % channelOrder.length];
      if (ch === "m" && mi < manualPool.length) { takeM.push(manualPool[mi++]); placed = true; }
      else if (ch === "w" && wi < weaponPool.length && takeW.length < WEAPONS_WEAPON_MAX) { takeW.push(weaponPool[wi++]); placed = true; }
    }
    if (!placed) break;
  }

  const manualItems = takeM.map((x) => ({ x, weak: manualWeak }));
  const weaponItems = takeW.map((x) => ({ ...x, weak: weaponNoMatch || x.weak }));

  if (opts.log) {
    const top = [];
    for (const x of takeM) top.push({ id: x.d.id, channel: "manual", rank: top.length + 1, score: Number(x.score.toFixed(2)) });
    for (const x of takeW) top.push({ id: x.w.id, channel: "weapon", rank: top.length + 1, score: Number(x.score.toFixed(2)) });
    appendSearchLog({
      channel: "weapons",
      query_hash: queryHash(kwRaw),
      task_terms: [],
      top,
      snapshot: logSnapshot(),
    });
  }

  const manualOut = manualItems.map(({ x, weak }) => ({
    id: x.d.id, name: x.d.name, title: x.d.title, source: x.d.source, path: x.d.dispPath,
    domain: x.d.domain || "",
    status: x.d.status || "active",
    superseded_by: x.d.superseded_by || "",
    manual_type: x.d.type || "",
    when: oneLine(x.d.when || x.d.description, 100),
    type: "manual",
    type_label: typeLabelOf(x.d),
    not_for: notForOf(x.d),
    score: Number(x.score.toFixed(2)),
    lexical: cardLexical(x),
    coverage: Number(x.coverage.toFixed(3)),
    margin: Number(margin.toFixed(3)),
    matchedFields: x.matchedFields.map(fieldName),
    reasons: x.reasons,
    attachedExp: attachedExpOf(x.d),
    weak,
  }));
  const parentTitleOf = (pid) => {
    const hit = docs.find((d) => String(d.id || "").toLowerCase() === String(pid || "").toLowerCase());
    return hit ? hit.title : "";
  };
  const weaponOut = weaponItems.map(({ w, weak, score, coverage, exact, matchedFields, hits, matrixMatches, matrixMark }) => ({
    id: w.id,
    name: w.name,
    tier: w.tier,
    locator: w.locator,
    ask_user: !!w.askUser,
    parent: w.parent,
    parent_title: parentTitleOf(w.parent),
    source: w.source,
    path: w.dispPath,
    when: oneLine(w.when || w.does, 120),
    does: oneLine(w.does, 120),
    best: oneLine(w.best || "", 120),
    skills: w.skills || [],
    score: Number(score),
    coverage: Number(coverage),
    exact,
    matchedFields,
    hits,
    matrix_matches: matrixMatches || [],
    matrix_mark: matrixMark || null,
    weak,
  }));

  if (opts.json) {
    console.log(JSON.stringify({
      ...optFields,
      retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION,
      query: kwRaw, mode: "weapons", catalog_state: sharedLoad.state,
      top: total,
      count: { manual: takeM.length, weapon: takeW.length, total: takeM.length + takeW.length },
      manual: {
        channel: "manual",
        quota: WEAPONS_MANUAL_MAX,
        count: takeM.length,
        lexical: LEX, lexical_label: LEX_LABEL,
        likely_no_match: manualWeak,
        weak_signal: manualWeak,
        no_match_hint: manualWeak ? MANUAL_NO_MATCH_HINT : null,
        no_match_rule: noMatchRule,
        hint_features: hintFeatures,
        coverage: Number(topCoverage.toFixed(3)),
        margin: Number(margin.toFixed(3)),
        candidates: manualOut,
      },
      weapon: {
        channel: "weapon",
        quota: WEAPONS_WEAPON_MAX,
        count: takeW.length,
        scanned: weaponsScoped.length,
        scope: weaponScope ? String(opts.parent) : null,
        likely_no_match: weaponNoMatch,
        weak_signal: weaponNoMatch,
        no_match_hint: weaponNoMatch ? WEAPON_WEAK_HINT : null,
        candidates: weaponOut,
      },
    }, null, 2));
    process.exit(0);
  }

  // 文本：第一行固定标记「【武器库候选】」（阶段 2 hook / 以后常驻指令若引用这个字面）。
  console.log(`【武器库候选】检索「${kwRaw}」→ 手册 ${takeM.length} 条 · 武器卡 ${takeW.length} 条（共 ${takeM.length + takeW.length} 条）`);
  console.log(`〔手册候选〕词法：${LEX_LABEL}｜coverage=${topCoverage.toFixed(2)} · margin=${margin.toFixed(2)}`);
  if (weaponScope) console.log(`（--parent ${opts.parent} 只限定武器卡通道；手册候选仍查全库，用于阶段交接）`);
  if (!takeM.length) console.log("（手册侧没有候选——词法没命中 ≠ 没有对口手册；可 --catalog 看全量目录或换个说法）");
  if (manualWeak) console.log(`⚠️ ${MANUAL_NO_MATCH_HINT}`);
  manualItems.forEach(({ x, weak }, i) => {
    const d = x.d;
    console.log(`${i + 1}) ${d.title}  [${d.id}]  score=${x.score.toFixed(1)}｜${cardLexical(x)}｜coverage=${x.coverage.toFixed(2)}${weak ? `｜${WEAPONS_WEAK_TAG}` : ""}`);
    console.log(`   类型：${typeLabelOf(d)}`);
    console.log(`   何时用：${clipChars(cleanInline(d.when || d.description), CARD_WHEN_MAX)}`);
    console.log(`   不要用于：${notForOf(d)}`);
    console.log(`   去处：${d.dispPath}`);
    const att = shortExpOf(d);
    if (att) console.log(`   武器库：${att}`);
  });

  if (!weaponItems.length && weaponScope) {
    console.log(weaponsScoped.length
      ? `〔武器卡候选〕只扫了 ${opts.parent} 的武器库（${weaponsScoped.length} 张），这次没有对得上的卡`
      : `〔武器卡候选〕--parent ${opts.parent} 没有武器卡（parent 填主手册 id，不是 -exp；检查 id 有没有写错，或去掉 --parent 看全库）`);
  }
  if (weaponItems.length) {
    const tierLabel = (t) => ({ core: "核心主线", covered: "已被覆盖", supplement: "补充" }[t] || t);
    console.log(`〔武器卡候选〕合同卡 / 工具表行（干什么 / 何时选 / 配套 skill / 去处）；扫了 ${weaponsScoped.length} 张${weaponScope ? `（只扫 ${opts.parent} 的武器库）` : ""}${weaponNoMatch ? `｜⚠️ ${WEAPON_WEAK_HINT}` : ""}`);
    weaponItems.forEach(({ w, weak, score, exact, matrixMatches }, i) => {
      const matrixAsk = (matrixMatches || []).some((m) => m.mark === "△");
      console.log(`${i + 1}) ${w.name}  [${w.id}]  score=${score.toFixed(1)}｜${tierLabel(w.tier)}${w.askUser || matrixAsk ? "｜换线先问用户" : ""}${weak ? `｜${WEAPONS_WEAK_TAG}` : ""}`);
      if (matrixMatches && matrixMatches.length) console.log(`   矩阵命中：${matrixMatches.map((m) => `${m.column}${m.mark ? ` ${m.mark}` : ""}`).join(" / ")}${matrixAsk ? "（△ 换线先问用户）" : ""}`);
      console.log(`   干什么：${clipChars(cleanInline(w.does), CARD_WHEN_MAX)}`);
      if (w.when) console.log(`   何时选：${clipChars(cleanInline(w.when), CARD_WHEN_MAX)}`);
      if (w.best) console.log(`   最佳用法：${clipChars(cleanInline(w.best), CARD_BEST_MAX)}`);
      if (w.skills && w.skills.length) console.log(`   配套 skill：${w.skills.slice(0, 6).join(" / ")}${w.skills.length > 6 ? " 等" : ""}`);
      if (exact && exact.length) console.log(`   精确命中：${exact.slice(0, 4).join(" / ")}`);
      console.log(`   去处：${w.dispPath}`);
      if (w.line) console.log(`   卡原文：${w.dispPath}:${w.line}（先读这张卡：配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里）`);
    });
  }
  if (!weaponItems.length && weaponsScoped.length) {
    console.log(`   → 没命中≠没武器：回武器表（${weaponsScoped[0].dispPath}「一、武器表」）按功能列竖着挑，选中后读它的卡（二、武器配套同名卡）再动手；也可以换词再查 --weapons。`);
  }

  console.log("\n命中候选先按「去处」打开卡原文（摘要只是粗筛；最佳用法、配套 skill、升级配件全在卡里）再定用不用；选定的这一轮按卡里的最佳用法做第一步，别只给建议；都不像就明说没有对口。");
  console.log(`\n${CAPABILITY_HINT}`);
  exitText();
}

if (opts.json) {
  console.log(JSON.stringify({
    ...optFields,
    retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION,
    query: kwRaw, mode: "search", catalog_state: sharedLoad.state,
    lexical: LEX, lexical_label: LEX_LABEL,
    likely_no_match: likelyNoMatch,
    weak_signal: likelyNoMatch,
    no_match_hint: noMatchHint,
    no_match_rule: noMatchRule,
    hint_features: hintFeatures,
    explicit_skill_hints: explicitSkillHints,
    coverage: Number(topCoverage.toFixed(3)), margin: Number(margin.toFixed(3)),
    count: kept.length,
    candidates: kept.map((x) => ({
      id: x.d.id, name: x.d.name, title: x.d.title, source: x.d.source, path: x.d.dispPath,
      domain: x.d.domain || "",
      status: x.d.status || "active",
      superseded_by: x.d.superseded_by || "",
      manual_type: x.d.type || "",
      when: oneLine(x.d.when || x.d.description, 100),
      type: "manual",
      type_label: typeLabelOf(x.d),
      not_for: notForOf(x.d),
      score: Number(x.score.toFixed(2)),
      lexical: cardLexical(x),
      coverage: Number(x.coverage.toFixed(3)),
      margin: Number(margin.toFixed(3)),
      matchedFields: x.matchedFields.map(fieldName),
      reasons: x.reasons,
      attachedExp: attachedExpOf(x.d),
    })),
  }, null, 2));
  process.exit(0);
}

if (!kept.length) {
  console.log(`检索「${kwRaw}」：${LEX_LABEL}`);
  console.log("⚠️ 弱信号（不是结论）：词法没命中、没有候选——不等于没有对口手册；用 --catalog 看全量压缩目录，或换个说法再试；看了都不像就明说没有对口，别硬套最接近的一本。");
  console.log(`（共 ${docs.length} 本：私有 ${nPriv} · 共享 ${nShared}）`);
  if (explicitSkillHintOut) console.log(explicitSkillHintOut);
  exitText();
}

console.log(`检索「${kwRaw}」→ 候选 ${kept.length} 条｜词法：${LEX_LABEL}｜coverage=${topCoverage.toFixed(2)} · margin=${margin.toFixed(2)}`);
if (likelyNoMatch) console.log(`⚠️ ${MANUAL_NO_MATCH_HINT}`);
if (!CARD_OFF) {
  const cards = kept.slice(0, CARD_N);
  const rest = kept.slice(CARD_N);
  if (cards.length) console.log(`【候选卡 1–${cards.length}】并排看：名称 · 类型 · 何时用 · 不要用于 · 去处 · 词法状态`);
  cards.forEach((x, i) => {
    const d = x.d;
    console.log(`${i + 1}) ${d.title}  [${d.id}]  score=${x.score.toFixed(1)}｜${cardLexical(x)}｜coverage=${x.coverage.toFixed(2)}`);
    console.log(`   类型：${typeLabelOf(d)}`);
    console.log(`   何时用：${clipChars(cleanInline(d.when || d.description), CARD_WHEN_MAX)}`);
    console.log(`   不要用于：${notForOf(d)}`);
    console.log(`   去处：${d.dispPath}`);
    const att = shortExpOf(d);
    if (att) console.log(`   武器库：${att}`);
  });
  if (rest.length) {
    console.log(`【其余候选 ${CARD_N + 1}–${kept.length}】`);
    for (const x of rest) {
      const d = x.d;
      console.log(`- ${d.title}  [${d.id}]（${d.source}）  score=${x.score.toFixed(1)}｜${cardLexical(x)}｜coverage=${x.coverage.toFixed(2)}`);
      console.log(`  何时用：${clipChars(cleanInline(d.when || d.description), CARD_REST_WHEN_MAX)}｜去处：${d.dispPath}`);
    }
  }
} else {
  for (const x of kept) {
    const legacy = x.d.format === "legacy" ? " · 旧格式 SKILL.md" : "";
    console.log(`- ${x.d.title}  [${x.d.id}]（${x.d.source}${legacy}）  score=${x.score.toFixed(1)}｜${cardLexical(x)}｜coverage=${x.coverage.toFixed(2)}`);
    console.log(`  ${oneLine(x.d.when || x.d.description, 120)}`);
    if (x.reasons.length) console.log(`  命中：${x.reasons.join("；")}`);
    const att = attachedExpOf(x.d);
    if (att.length) console.log(`  附属经验：${att.map((a) => `${a.title}[${a.id}]${a.sections.length ? `（${a.sections.length} 节：${a.sections.join(" · ")}）` : ""}`).join("；")}  ← 选定这本再读它的武器库（别的手册的不读），自己翻到对应节`);
    console.log(`  ${x.d.dispPath}`);
  }
}
console.log(`\n共 ${docs.length} 本（私有 ${nPriv} · 共享 ${nShared}）· 按相关度排序` + (exps.length ? ` · 武器库另 ${exps.length} 本（--kind experience 看）` : "") + `｜共享快照：${sharedLoad.state}`);
if (explicitSkillHintOut) console.log(explicitSkillHintOut);
if (optItems.length) console.log(optConfigText());

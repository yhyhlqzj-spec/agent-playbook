#!/usr/bin/env node
/**
 * 列出手册，帮 agent 挑对的用。零依赖、离线、纯 Node 内置模块。
 *
 *   node scripts/list.mjs <任务描述/关键词>      按相关度返回 top-K 候选（默认 8）
 *   node scripts/list.mjs <关键词> --top 5       自定义返回条数（最多不超过实际有效）
 *   node scripts/list.mjs --all                  列全部（仅精简目录：标题 + id，不含正文）
 *   node scripts/list.mjs <关键词> --json        机器可读（含 retriever_version / schema_version / 命中原因）
 *
 * 设计（见 docs/系统设计定稿说明.md 与 _维护/检索地基重构-计划.md）：
 *   1) 分段：中文→字符 bigram(主)+unigram(辅)；英文/数字→完整词项（不拆碎）；中英边界不切 n-gram。
 *   2) 字段加权 BM25（k1=1.2,b=0.75）：各字段独立算 BM25 再按权重合并（field-weighted BM25）。
 *   3) 精确短语加分（标题/关键词整串命中给高分，when 中、description 小）。
 *   4) 别名/同义词组做输入归一（口语→手册）。
 *   5) 永远 top-K，不 dump 全部；每个候选带「命中原因」；置信度用「最高分强度 + 一二名分差 + 是否强命中」三信号。
 * 真正的「哪本对口」仍由 agent 读这些候选的描述自己判断——检索负责找全，判断交给模型。
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot, toPosix } from "./lib.mjs";

export const RETRIEVER_VERSION = "2.0.0";
export const SCHEMA_VERSION = "1.0.0";

// 可调的算法参数（集中放这里，方便以后用检索测试校准）
const K1 = 1.2;
const B = 0.75;
const FIELD_WEIGHTS = { name: 5, title: 5, keywords: 4, when: 3.5, description: 2.5, category: 2, body: 1 };
const TYPE_WEIGHT = { word: 1, bi: 1, uni: 0.35 }; // unigram 单字区分度弱，压权
const ALIAS_FACTOR = 0.6;
const ABS_MIN = 0.8; // 低于此视为无有效匹配
const REL_FLOOR = 0.3; // 只保留离最高分不太远的候选
const DEFAULT_TOP = 8;

// 别名 / 同义词表：同一组里的词视为"同一类活"。可继续补。
const ALIAS_GROUPS = [
  ["剪辑", "剪片", "剪个片", "剪一条片子", "剪片子", "片子", "出片", "成片", "粗剪", "混剪", "卡点", "剪成"],
  ["写作", "文案", "口播", "脚本", "短视频脚本", "旁白", "详情", "社媒", "文稿", "写稿", "改稿", "润色"],
  ["生图", "生视频", "文生图", "图生图", "文生视频", "图生视频", "提示词", "反推", "出图", "冰箱贴", "文创", "包装", "设计稿", "产品设计"],
  ["搜索", "搜一下", "搜一搜", "查找", "查一下", "查资料", "查询", "检索", "联网", "上网查", "核实", "查证", "求证", "验证", "调研", "打听"],
  ["规划", "计划", "方案", "思路", "怎么做", "怎么干", "怎么安排", "拆解", "技术选型", "落地", "评估", "工作计划", "工作思路"],
  ["你觉得呢", "你说呢", "你怎么看", "你的看法", "给个建议", "有什么建议"],
];

/* ---------------- 文本归一化与分段 ---------------- */
const norm = (s) => {
  const str = String(s ?? "");
  return (str.normalize ? str.normalize("NFKC") : str).toLowerCase();
};
const CJK_RE = /[㐀-䶿一-鿿豈-﫿]/;
const WORD_RE = /[a-z0-9]/;

/** 把一段文本切成带类型的词项：[{term,type}]，type: 'bi'|'uni'|'word' */
function tokenize(s) {
  const chars = [...norm(s)];
  const out = [];
  let cjk = "";
  let word = "";
  const flushCjk = () => {
    if (!cjk) return;
    const cs = [...cjk];
    for (const c of cs) out.push({ term: c, type: "uni" });
    for (let i = 0; i + 1 < cs.length; i++) out.push({ term: cs[i] + cs[i + 1], type: "bi" });
    cjk = "";
  };
  const flushWord = () => {
    if (!word) return;
    out.push({ term: word, type: "word" });
    word = "";
  };
  for (const c of chars) {
    if (CJK_RE.test(c)) {
      flushWord();
      cjk += c;
    } else if (WORD_RE.test(c)) {
      flushCjk();
      word += c;
    } else {
      flushCjk();
      flushWord();
    }
  }
  flushCjk();
  flushWord();
  return out;
}

// 两串共有的不同字符数（用于别名口语触发）
const charOverlap = (a, b) => {
  const A = new Set([...a]);
  const B = new Set([...b]);
  let n = 0;
  for (const c of A) if (B.has(c)) n++;
  return n;
};

function matchAliasGroups(normQ) {
  const groups = [];
  if (!normQ) return groups;
  for (const group of ALIAS_GROUPS) {
    const hit = group.some((t) => {
      const tl = norm(t);
      if (normQ.includes(tl) || tl.includes(normQ)) return true;
      const need = tl.length <= 2 ? tl.length : Math.max(3, Math.ceil(tl.length * 0.6));
      return charOverlap(normQ, tl) >= need;
    });
    if (hit) groups.push(group);
  }
  return groups;
}

/* ---------------- 读手册并建小型内存索引 ---------------- */
const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const root = resolveRoot();
const libDir = resolveLibraryDir(skillDir, root);

const priv = readManuals(root).filter((b) => !b.error).map((b) => ({ ...b, source: "私有", base: root }));
const shared = libDir
  ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error).map((b) => ({ ...b, source: "共享", base: libDir }))
  : [];
const all = [...priv, ...shared];
// 经验手册（kind: experience）是作业手册的附属资源，默认不参与检索、不抢候选位；
// 只由作业手册指路后按需读，或用 --kind experience / --parent <id> 显式取。
const isExp = (b) => String(b.kind || "").toLowerCase() === "experience";
const docs = all.filter((b) => !isExp(b));
const exps = all.filter(isExp);
// 目录计数只算作业手册（docs），经验手册单列
const nPriv = docs.filter((b) => b.source === "私有").length;
const nShared = docs.filter((b) => b.source === "共享").length;

const fieldText = (b) => ({
  name: b.name || "",
  title: b.title || "",
  keywords: Array.isArray(b.keywords) ? b.keywords.join(" ") : b.keywords || "",
  when: b.when || "",
  description: b.description || "",
  category: b.category || "",
  body: b.body || "",
});

for (const b of docs) {
  const ft = fieldText(b);
  b.norm = {};
  b.fields = {};
  for (const f of Object.keys(FIELD_WEIGHTS)) {
    const toks = tokenize(ft[f]);
    const tf = new Map();
    for (const { term } of toks) tf.set(term, (tf.get(term) || 0) + 1);
    b.fields[f] = { tf, len: toks.length };
    b.norm[f] = norm(ft[f]).replace(/\s+/g, " ");
  }
  b.dispPath = b.source === "共享" && libDir ? `${toPosix(libDir)}/${b.rel}` : toPosix(path.relative(root, b.file));
}
// 经验手册不参与打分，只补路径，供 --kind / --parent / --all 用
for (const b of exps) {
  b.dispPath = b.source === "共享" && libDir ? `${toPosix(libDir)}/${b.rel}` : toPosix(path.relative(root, b.file));
}

const N = docs.length;
const df = new Map();
for (const b of docs) {
  const seen = new Set();
  for (const f of Object.keys(FIELD_WEIGHTS)) for (const term of b.fields[f].tf.keys()) seen.add(term);
  for (const term of seen) df.set(term, (df.get(term) || 0) + 1);
}
const idfOf = (term) => {
  const d = df.get(term) || 0;
  return Math.log(1 + (N - d + 0.5) / (d + 0.5));
};
// 每个字段的平均长度（用于长度归一）
const avgLen = {};
for (const f of Object.keys(FIELD_WEIGHTS)) {
  const total = docs.reduce((s, b) => s + b.fields[f].len, 0);
  avgLen[f] = total / Math.max(1, N);
}

/* ---------------- 检索 ---------------- */
function parseArgs(argv) {
  const opts = { json: false, all: false, top: DEFAULT_TOP, words: [], kind: "", parent: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opts.json = true;
    else if (a === "--all") opts.all = true;
    else if (a === "--top") { const n = parseInt(argv[++i], 10); if (Number.isFinite(n) && n > 0) opts.top = n; }
    else if (/^--top=/.test(a)) { const n = parseInt(a.slice(6), 10); if (Number.isFinite(n) && n > 0) opts.top = n; }
    else if (a === "--kind") opts.kind = String(argv[++i] || "").trim().toLowerCase();
    else if (/^--kind=/.test(a)) opts.kind = a.slice(7).trim().toLowerCase();
    else if (a === "--parent") opts.parent = String(argv[++i] || "").trim();
    else if (/^--parent=/.test(a)) opts.parent = a.slice(9).trim();
    else opts.words.push(a);
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
const kwRaw = opts.words.join(" ").trim();
const normQ = norm(kwRaw).replace(/\s+/g, " ");

function printUsage() {
  console.log("用法：node scripts/list.mjs <任务描述或关键词>        （按相关度返回 top-K 候选）");
  console.log("      node scripts/list.mjs --all                     （列全部，仅精简目录）");
  console.log("      node scripts/list.mjs <关键词> --top 5 --json    （机器可读）");
  console.log("      node scripts/list.mjs --kind experience         （列经验手册，按需读）");
  console.log("      node scripts/list.mjs --parent <作业手册id>      （列某本作业手册的附属经验）");
  console.log(`现有手册：私有 ${nPriv} 本 · 共享 ${nShared} 本` + (exps.length ? `（其中经验手册 ${exps.length} 本，默认不进检索）` : ""));
}

// --kind experience / --parent <id>：显式取经验手册（默认检索不返回它们）
const wantExp = opts.kind === "experience" || !!opts.parent;
if (wantExp) {
  const list = exps
    .filter((b) => (opts.parent ? String(b.parent || "").toLowerCase() === opts.parent.toLowerCase() : true))
    .filter((b) => (kwRaw ? norm(b.title + " " + b.description + " " + b.body).includes(normQ) : true));
  if (opts.json) {
    console.log(JSON.stringify({ retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION, mode: "experience",
      count: list.length, candidates: list.map((b) => ({ id: b.name, title: b.title, parent: b.parent, source: b.source, path: b.dispPath })) }, null, 2));
    process.exit(0);
  }
  if (!list.length) {
    console.log(opts.parent ? `「${opts.parent}」还没有附属经验手册。` : "还没有任何经验手册。");
    process.exit(0);
  }
  console.log("（经验手册：可复用的结构 / 样例，不是做法与验收；按需读）");
  for (const b of list) console.log(`- ${b.title}  [${b.name}]（${b.source}${b.parent ? ` · 附属 ${b.parent}` : ""}）\n  ${b.description}\n  ${b.dispPath}`);
  process.exit(0);
}

// --all：精简目录（只有标题 + id + 来源，不 dump 正文）
if (opts.all && !kwRaw) {
  if (opts.json) {
    console.log(JSON.stringify({ retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION, mode: "index", count: docs.length,
      candidates: docs.map((b) => ({ id: b.name, title: b.title, source: b.source, path: b.dispPath })),
      experience: exps.map((b) => ({ id: b.name, title: b.title, parent: b.parent, source: b.source, path: b.dispPath })) }, null, 2));
    process.exit(0);
  }
  console.log("（--all：全部手册精简目录；挑中某本再看全文）");
  for (const b of docs) console.log(`- ${b.title}  [${b.name}]（${b.source}）`);
  if (exps.length) {
    console.log("\n（经验手册：附属资源，不进常规检索；作业手册里会指路，也可 --kind experience 看）");
    for (const b of exps) console.log(`- ${b.title}  [${b.name}]（${b.source}${b.parent ? ` · 附属 ${b.parent}` : ""}）`);
  }
  console.log(`\n共 ${docs.length} 本（私有 ${nPriv} · 共享 ${nShared}）` + (exps.length ? ` · 经验手册另 ${exps.length} 本` : ""));
  process.exit(0);
}

if (!kwRaw) {
  printUsage();
  process.exit(0);
}

// 查询词项权重表：原始查询 token + 别名扩展 token（别名降权）
const qmap = new Map(); // term -> weight
for (const { term, type } of tokenize(normQ)) qmap.set(term, (qmap.get(term) || 0) + (TYPE_WEIGHT[type] || 1));
for (const group of matchAliasGroups(normQ)) {
  for (const alias of group) {
    for (const { term, type } of tokenize(alias)) {
      const w = ALIAS_FACTOR * (TYPE_WEIGHT[type] || 1);
      qmap.set(term, (qmap.get(term) || 0) + w);
    }
  }
}

function scoreDoc(b) {
  let total = 0;
  const reasons = [];
  const matchedFields = [];
  // 字段加权 BM25
  for (const f of Object.keys(FIELD_WEIGHTS)) {
    const { tf, len } = b.fields[f];
    let fs = 0;
    const hits = [];
    for (const [term, qw] of qmap) {
      const tfv = tf.get(term) || 0;
      if (!tfv) continue;
      const idf = idfOf(term);
      if (idf <= 0) continue;
      fs += qw * idf * (tfv * (K1 + 1)) / (tfv + K1 * (1 - B + (B * len) / (avgLen[f] || 1)));
      if (TYPE_WEIGHT.word || true) hits.push(term);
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
    if (b.norm.title && b.norm.title.includes(normQ)) { bonus += 10; exact.push("标题整串"); }
    if (b.norm.keywords) {
      for (const kw of (Array.isArray(b.keywords) ? b.keywords : String(b.keywords || "").split(/[,，、;；|]/))) {
        const nk = norm(kw).trim();
        if (nk.length >= 2 && (b.norm.keywords.includes(nk) && (normQ.includes(nk) || nk.includes(normQ)))) { bonus += 9; exact.push(`关键词「${kw.trim()}」`); break; }
      }
    }
    if (b.norm.when && b.norm.when.includes(normQ)) { bonus += 4; exact.push("场景整串"); }
    if (b.norm.description && b.norm.description.includes(normQ)) { bonus += 2; exact.push("说明整串"); }
  }
  total += bonus;
  // 命中原因（人类可读）
  if (matchedFields.length) reasons.push("字段命中：" + matchedFields.map((f) => fieldName(f)).join("、"));
  if (exact.length) reasons.push("精确：" + [...new Set(exact)].join("、"));
  return { score: total, reasons, strong: exact.length > 0, matchedFields };
}

const fieldName = (f) => ({ name: "id", title: "标题", keywords: "关键词", when: "何时用", description: "说明", category: "分类", body: "正文" }[f] || f);

const scored = docs
  .map((b) => ({ b, ...scoreDoc(b) }))
  .filter((x) => x.score > 0)
  .sort((a, b) => b.score - a.score || String(a.b.title).localeCompare(String(b.b.title)));

let top1 = scored.length ? scored[0].score : 0;
let top2 = scored.length > 1 ? scored[1].score : 0;
const floor = Math.max(ABS_MIN, top1 * REL_FLOOR);
let kept = scored.filter((x) => x.score >= floor).slice(0, opts.top);

function classify() {
  if (!kept.length) return "无";
  const gap = top2 > 0 ? (top1 - top2) / top1 : 1;
  const strong = kept[0].strong;
  if (strong && top1 >= 6) return "高";
  if (top1 >= 6 || (strong && gap > 0.2)) return "中";
  return "低";
}
const CONF = classify();
const CONF_LABEL = { "高": "高（很可能对口）", "中": "中（可能对口，读描述确认）", "低": "低（不太确定，读描述判断）", "无": "无" }[CONF];

if (opts.json) {
  console.log(JSON.stringify({
    retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION,
    query: kwRaw, mode: "search", confidence: CONF, count: kept.length,
    candidates: kept.map((x) => ({ id: x.b.name, name: x.b.name, title: x.b.title, source: x.b.source, path: x.b.dispPath, score: Number(x.score.toFixed(2)), reasons: x.reasons })),
  }, null, 2));
  process.exit(0);
}

if (!kept.length) {
  console.log(`没有匹配「${kwRaw}」的手册。换个说法再试，或用 --all 看全部精简目录。`);
  console.log(`（共 ${docs.length} 本：私有 ${nPriv} · 共享 ${nShared}）`);
  process.exit(0);
}

console.log(`检索「${kwRaw}」→ top ${kept.length}｜置信度：${CONF_LABEL}`);
for (const x of kept) {
  const legacy = x.b.format === "legacy" ? " · 旧格式 SKILL.md" : "";
  console.log(`- ${x.b.title}  [${x.b.name}]（${x.b.source}${legacy}）  score=${x.score.toFixed(1)}`);
  console.log(`  ${x.b.description}`);
  if (x.reasons.length) console.log(`  命中原因：${x.reasons.join("；")}`);
  console.log(`  ${x.b.dispPath}`);
}
console.log(`\n共 ${docs.length} 本（私有 ${nPriv} · 共享 ${nShared}）· 按相关度排序` + (exps.length ? ` · 经验手册另 ${exps.length} 本（--kind experience 看）` : ""));

#!/usr/bin/env node
/**
 * 列出手册候选，帮 agent 挑对的用。【Tier 3：目录快照 + 运行时合并私有 + BM25 候选卡片】
 *
 *   node scripts/list.mjs <任务描述/关键词>       按相关度返回候选卡片（默认 top-20）
 *   node scripts/list.mjs <关键词> --top 5       自定义返回条数
 *   node scripts/list.mjs --all                  列全部（精简目录：标题 + id + 来源，不含正文）
 *   node scripts/list.mjs --catalog              列「全量压缩目录」（id｜一行 when｜分类｜来源），低置信度兜底用
 *   node scripts/list.mjs <关键词> --json        机器可读（含 retriever_version / schema_version / 词法状态 / coverage / margin）
 *   node scripts/list.mjs --kind experience      列经验手册（按需读）
 *   node scripts/list.mjs --parent <作业手册id>   列某本作业手册的附属经验手册
 *
 * 数据流（方案 §4.1，本机核实）：
 *   ① 读「共享目录快照」generated/catalog.shared.json（随技能包发）——路径相对技能包根解析
 *   ② 运行时扫描「私有目录」root/manuals（纯内存，不落盘、不缓存）
 *   ③ 按稳定 id merge（同 id 私有覆盖共享；每条 path 指向最终生效的那份）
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
import { fileURLToPath } from "node:url";
import {
  RETRIEVER_VERSION,
  SCHEMA_VERSION,
  CATALOG_VERSION,
  findCatalogPath,
  manualFieldText,
  readManuals,
  readManualsFrom,
  readSkillVersion,
  resolveLibraryDir,
  resolveRoot,
  toPosix,
} from "./lib.mjs";
import { norm, tokenize, TYPE_WEIGHT, matchAliasGroups } from "./tokenize.mjs";
import { detectTrigger } from "./trigger-check.mjs";
import { searchSkills, reasonLine } from "./skill-search.mjs";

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
    kind: d.kind || "",
    parent: d.parent || "",
    body: String(d.body || ""),
    format: "manual",
    source: "共享",
    absPath,
    dispPath: toPosix(absPath),
  };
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
  if (!libDir) return { docs: [], state: "none", note: "" };
  if (!libIsPackaged) {
    // 外部指定共享库（如 AGENT_PLAYBOOK_LIBRARY）→ 直接扫，不信任快照（快照路径基于技能包根）
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), state: "scan", note: "" };
  }
  const catalogPath = findCatalogPath(skillDir);
  if (!catalogPath) {
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), state: "absent", note: "没有共享目录快照，已回退实时扫描共享库" };
  }
  let cat;
  try {
    cat = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
  } catch (err) {
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), state: "invalid", note: `共享目录快照损坏（${String(err.message).split("\n")[0]}），已回退实时扫描` };
  }
  const bad = minimalValidate(cat);
  if (bad) {
    const books = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
    const state = /不是数组|非对象|缺字段|不是对象/.test(bad) ? "invalid" : "stale";
    return { docs: books.map((b) => fromBook(b, { source: "共享", absPath: b.file })), state, note: `共享目录快照不可用（${bad}），已回退实时扫描` };
  }
  return { docs: cat.documents.map(fromCatalogDoc), state: "fresh", note: "" };
}

const sharedLoad = loadShared();
if (sharedLoad.note) warn(`[catalog:${sharedLoad.state}] ${sharedLoad.note}`);

const privBooks = readManuals(root).filter((b) => !b.error);
const privDocs = privBooks.map((b) => fromBook(b, { source: "私有", absPath: b.file }));

/* ---------------- ③ 按稳定 id merge：私有覆盖共享 ---------------- */
const byId = new Map();
for (const d of sharedLoad.docs) if (d.id) byId.set(d.id.toLowerCase(), { ...d, overrodeShared: false });
let privOverrides = 0;
for (const d of privDocs) {
  if (!d.id) continue;
  const key = d.id.toLowerCase();
  const prior = byId.get(key);
  // 私有覆盖共享：path 指向私有那份（final 生效）
  byId.set(key, { ...d, overrodeShared: !!(prior && prior.source === "共享") });
  if (prior && prior.source === "共享") privOverrides++;
}
const all = [...byId.values()];

const isExp = (d) => String(d.kind || "").toLowerCase() === "experience";
const docs = all.filter((d) => !isExp(d));
const exps = all.filter(isExp);
const nPriv = docs.filter((d) => d.source === "私有").length;
const nShared = docs.filter((d) => d.source === "共享").length;

// 附属经验归组：主手册候选卡片按 parent 带出 attachedExp（共享快照 + 私有运行时已合并进 exps；节标题运行时从正文 ### 提取）
const expByParent = new Map();
for (const e of exps) {
  const k = String(e.parent || "").toLowerCase();
  if (!k) continue;
  if (!expByParent.has(k)) expByParent.set(k, []);
  expByParent.get(k).push(e);
}
// 节标题运行时从正文提取。注意：共享快照里的 body 会被截断（≤8000 字符），长经验手册会漏掉靠后的节，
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

/* ======================= 参数解析 ======================= */
function parseArgs(argv) {
  const opts = { json: false, all: false, catalog: false, top: DEFAULT_TOP, words: [], kind: "", parent: "", search: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opts.json = true;
    else if (a === "--all") opts.all = true;
    else if (a === "--catalog") opts.catalog = true;
    else if (a === "--top") { const n = parseInt(argv[++i], 10); if (Number.isFinite(n) && n > 0) opts.top = n; }
    else if (/^--top=/.test(a)) { const n = parseInt(a.slice(6), 10); if (Number.isFinite(n) && n > 0) opts.top = n; }
    else if (a === "--kind") opts.kind = String(argv[++i] || "").trim().toLowerCase();
    else if (/^--kind=/.test(a)) opts.kind = a.slice(7).trim().toLowerCase();
    else if (a === "--search") opts.search = true;
    else if (a === "--parent") opts.parent = String(argv[++i] || "").trim();
    else if (/^--parent=/.test(a)) opts.parent = a.slice(9).trim();
    else opts.words.push(a);
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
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
const tcField = tcHint ? { trigger_config: { verdict: tcHint.verdict, proposal: tcHint.proposal } } : {};
const tcLine = tcHint
  ? `[触发配置] 常驻指令还没配好（只读检测，未改动任何文件；在配好或拒绝前，每次检索都会带这一行）。按 SKILL「命中时」处理：同一会话只处理一次——一句话问用户并等确认，同意才写（先备份、可回退），拒绝记进状态文件。提议：${tcHint.proposal}`
  : "";
const exitText = () => {
  if (tcLine) console.log(tcLine);
  process.exit(0);
};

const fieldName = (f) => ({ name: "id", title: "标题", keywords: "关键词", when: "何时用", description: "说明", category: "分类", body: "正文" }[f] || f);

function printUsage() {
  console.log("用法：node scripts/list.mjs <任务描述或关键词>        （返回 top-20 候选卡片，带词法状态 / coverage / margin）");
  console.log("      node scripts/list.mjs --all                     （列全部，仅精简目录）");
  console.log("      node scripts/list.mjs --catalog                 （列全量压缩目录，低置信度兜底用）");
  console.log("      node scripts/list.mjs <关键词> --top 5 --json    （机器可读）");
  console.log("      node scripts/list.mjs --kind experience         （列经验手册，按需读）");
  console.log("      node scripts/list.mjs --parent <作业手册id>      （列某本作业手册的附属经验）");
  console.log(`      node scripts/list.mjs --search "<关键词>" --top 5   （现场扫已装 skill：name + 路径 + 命中理由，不塞正文）`);
  const catState = { fresh: "共享快照", absent: "共享实时扫描", stale: "共享实时扫描", invalid: "共享实时扫描", scan: "外部共享库", none: "无共享库" }[sharedLoad.state] || sharedLoad.state;
  console.log(`现有手册：私有 ${nPriv} 本 · 共享 ${nShared} 本（${catState}）` + (exps.length ? `（另经验手册 ${exps.length} 本，默认不进检索）` : ""));
}

/* ======================= 经验手册：显式取 ======================= */
const wantExp = opts.kind === "experience" || !!opts.parent;
if (wantExp) {
  // --parent <主手册id>：取该主手册的附属经验整本（不做节内检索，多余关键词忽略）；--kind experience：列全部
  const list = exps.filter((d) => (opts.parent ? String(d.parent || "").toLowerCase() === opts.parent.toLowerCase() : true));
  if (opts.json) {
    console.log(JSON.stringify({ ...tcField, retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION, mode: "experience", catalog_state: sharedLoad.state,
      count: list.length, candidates: list.map((d) => ({ id: d.id, title: d.title, parent: d.parent, source: d.source, path: d.dispPath })) }, null, 2));
    process.exit(0);
  }
  if (!list.length) {
    console.log(opts.parent ? `「${opts.parent}」还没有附属经验手册。` : "还没有任何经验手册。");
    exitText();
  }
  console.log("（经验手册：可复用的结构 / 样例，不是做法与交付要求；按需读）");
  for (const d of list) console.log(`- ${d.title}  [${d.id}]（${d.source}${d.parent ? ` · 附属 ${d.parent}` : ""}）\n  ${d.description}\n  ${d.dispPath}`);
  exitText();
}

/* ======================= --catalog：全量压缩目录（低置信度兜底） ======================= */
const oneLine = (s, n = 60) => {
  const t = String(s || "").replace(/\s+/g, " ").trim();
  return t.length > n ? t.slice(0, n - 1) + "…" : t;
};

/* ======================= --search：现场扫已装 skill ======================= */
// 与手册检索是两条路：手册读共享快照，skill 是现场扫文件系统。
// --json 的 mode 用 "skill_search"（手册是 "search"），两边字段不混。
if (opts.search) {
  const q = kwRaw;
  if (!q) {
    if (opts.json) console.log(JSON.stringify({ ...tcField, mode: "skill_search", error: "no-query" }, null, 2));
    else {
      console.log('用法：node scripts/list.mjs --search "<关键词>" [--top 5]');
      exitText();
    }
    process.exit(0);
  }
  const r = searchSkills(q, { top: opts.top });
  if (opts.json) {
    console.log(JSON.stringify({
      ...tcField,
      mode: "skill_search",
      query: r.query,
      scanned: r.scanned,
      count: r.results.length,
      results: r.results.map((s) => ({
        name: s.name,
        path: s.file,
        root: s.rootId,
        needs_explicit_invocation: s.needsExplicit,
        score: Number(s.score.toFixed(2)),
        reason: reasonLine(s),
        description: oneLine(s.description, 120),
      })),
    }, null, 2));
    process.exit(0);
  }
  console.log(`skill 搜索「${r.query}」→ 扫了 ${r.scanned} 个已装 skill，命中 ${r.results.length} 条（top ${opts.top}）`);
  if (!r.results.length) {
    console.log("（没有对得上的 skill）→ 按通用方法做，并标明「未匹配 skill」；别编一个名字出来。");
    exitText();
  }
  for (const s of r.results) {
    const flag = s.needsExplicit ? "  [需显式触发]" : "";
    console.log(`- ${s.name}（${s.rootId}）${flag}  score=${s.score.toFixed(1)}`);
    console.log(`  ${oneLine(s.description, 110)}`);
    console.log(`  ${reasonLine(s)}`);
    console.log(`  ${s.file}`);
  }
  if (r.results.some((s) => s.needsExplicit)) {
    console.log("\n[需显式触发] = 作者关掉了自动触发，别隐式调用；给用户显式命令或替代，由用户确认。");
  }
  console.log("\n选定就这一轮读它的 SKILL.md 做第一步，别只给建议。");
  exitText();
}


if (opts.catalog) {
  if (opts.json) {
    console.log(JSON.stringify({ ...tcField, retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION, mode: "catalog", catalog_state: sharedLoad.state,
      count: docs.length,
      candidates: docs.map((d) => ({ id: d.id, when: oneLine(d.when, 80), category: d.category, source: d.source, path: d.dispPath })),
      experience: exps.map((d) => ({ id: d.id, when: oneLine(d.when, 80), parent: d.parent, source: d.source })) }, null, 2));
    process.exit(0);
  }
  console.log("（--catalog：全量压缩目录，帮你低置信度时看全貌；挑中某本再读全文）");
  for (const d of docs) console.log(`- ${d.id}｜${oneLine(d.when || d.description, 60)}｜${d.category || "-"}｜${d.source}`);
  if (exps.length) {
    console.log("\n（经验手册：附属资源，不进常规检索）");
    for (const d of exps) console.log(`- ${d.id}｜${oneLine(d.when || d.description, 60)}｜附属 ${d.parent || "-"}｜${d.source}`);
  }
  console.log(`\n共 ${docs.length} 本（私有 ${nPriv} · 共享 ${nShared}）` + (exps.length ? ` · 经验手册另 ${exps.length} 本` : ""));
  exitText();
}

/* ======================= --all：精简目录 ======================= */
if (opts.all && !kwRaw) {
  if (opts.json) {
    console.log(JSON.stringify({ ...tcField, retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION, mode: "index", catalog_state: sharedLoad.state,
      count: docs.length,
      candidates: docs.map((d) => ({ id: d.id, title: d.title, source: d.source, path: d.dispPath })),
      experience: exps.map((d) => ({ id: d.id, title: d.title, parent: d.parent, source: d.source, path: d.dispPath })) }, null, 2));
    process.exit(0);
  }
  console.log("（--all：全部手册精简目录；挑中某本再看全文）");
  for (const d of docs) console.log(`- ${d.title}  [${d.id}]（${d.source}）`);
  if (exps.length) {
    console.log("\n（经验手册：附属资源，不进常规检索；作业手册里会指路，也可 --kind experience 看）");
    for (const d of exps) console.log(`- ${d.title}  [${d.id}]（${d.source}${d.parent ? ` · 附属 ${d.parent}` : ""}）`);
  }
  console.log(`\n共 ${docs.length} 本（私有 ${nPriv} · 共享 ${nShared}）` + (exps.length ? ` · 经验手册另 ${exps.length} 本` : ""));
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
  for (const f of Object.keys(FIELD_WEIGHTS)) {
    const { tf, len } = d.fields[f];
    let fs = 0;
    for (const [term, qw] of qmap) {
      const tfv = tf.get(term) || 0;
      if (!tfv) continue;
      const idf = idfOf(term);
      if (idf <= 0) continue;
      fs += qw * idf * (tfv * (K1 + 1)) / (tfv + K1 * (1 - B + (B * len) / (avgLen[f] || 1)));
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
  return { score: total, reasons, strong: exact.length > 0, matchedFields, coverage };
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
  if (margin < STRONG_MIN_MARGIN && kept.length >= 2) return "ambiguous";
  return "lexical_strong";
}
const LEX = lexicalState();
const LEX_LABEL = {
  lexical_strong: "词法强命中（候选很可能对口，读描述确认）",
  lexical_weak: "词法弱命中（部分重合，务必读描述/看目录判断）",
  no_lexical_match: "词法没命中（≠ 没有对口手册，看 --catalog 或换说法）",
  ambiguous: "词法命中但候选接近（多本都像，读描述区分）",
}[LEX];

/** 单卡词法标签（相对 top1 的位置，诊断用）。整体不是强命中、或这张卡自身覆盖率低，都不标强命中。 */
const cardLexical = (x) => {
  if (LEX === "no_lexical_match") return "no_lexical_match";
  if (LEX === "lexical_strong" && x.coverage >= STRONG_MIN_COVERAGE && x.score >= top1 * 0.75) return "lexical_strong";
  return "lexical_weak";
};

if (opts.json) {
  console.log(JSON.stringify({
    ...tcField,
    retriever_version: RETRIEVER_VERSION, schema_version: SCHEMA_VERSION,
    query: kwRaw, mode: "search", catalog_state: sharedLoad.state,
    lexical: LEX, lexical_label: LEX_LABEL,
    coverage: Number(topCoverage.toFixed(3)), margin: Number(margin.toFixed(3)),
    count: kept.length,
    candidates: kept.map((x) => ({
      id: x.d.id, name: x.d.name, title: x.d.title, source: x.d.source, path: x.d.dispPath,
      when: oneLine(x.d.when || x.d.description, 100),
      score: Number(x.score.toFixed(2)),
      lexical: cardLexical(x),
      coverage: Number(x.coverage.toFixed(3)),
      margin: Number(margin.toFixed(3)),
      matchedFields: x.matchedFields.map(fieldName),
      reasons: x.reasons,
      attachedExp: attachedExpOf(x.d),
      overrodeShared: !!x.d.overrodeShared,
    })),
  }, null, 2));
  process.exit(0);
}

if (!kept.length) {
  console.log(`检索「${kwRaw}」：${LEX_LABEL}`);
  console.log("⚠️ 词法没命中 ≠ 没有对口手册：用 `--catalog` 看全量压缩目录、或 `--all` 看精简目录，换个说法再试。");
  console.log(`（共 ${docs.length} 本：私有 ${nPriv} · 共享 ${nShared}）`);
  exitText();
}

console.log(`检索「${kwRaw}」→ 候选 ${kept.length} 条｜词法：${LEX_LABEL}｜coverage=${topCoverage.toFixed(2)} · margin=${margin.toFixed(2)}`);
for (const x of kept) {
  const legacy = x.d.format === "legacy" ? " · 旧格式 SKILL.md" : "";
  const ov = x.d.overrodeShared ? " · 私有覆盖共享同名" : "";
  console.log(`- ${x.d.title}  [${x.d.id}]（${x.d.source}${legacy}${ov}）  score=${x.score.toFixed(1)}｜${cardLexical(x)}｜coverage=${x.coverage.toFixed(2)}`);
  console.log(`  ${oneLine(x.d.when || x.d.description, 120)}`);
  if (x.reasons.length) console.log(`  命中：${x.reasons.join("；")}`);
  const att = attachedExpOf(x.d);
  if (att.length) console.log(`  附属经验：${att.map((a) => `${a.title}[${a.id}]${a.sections.length ? `（${a.sections.length} 节：${a.sections.join(" · ")}）` : ""}`).join("；")}  ← 需要结构/预设时读它，自己翻到对应节`);
  console.log(`  ${x.d.dispPath}`);
}
console.log(`\n共 ${docs.length} 本（私有 ${nPriv} · 共享 ${nShared}）· 按相关度排序` + (exps.length ? ` · 经验手册另 ${exps.length} 本（--kind experience 看）` : "") + `｜共享快照：${sharedLoad.state}`);
if (tcLine) console.log(tcLine);

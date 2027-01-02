#!/usr/bin/env node
/**
 * 构建期生成「共享目录快照」generated/catalog.shared.json（随技能包发；运行时 list.mjs 读它做 BM25 候选发现）。
 *
 *   node scripts/build-catalog.mjs                  扫描 skillDir/library 的共享手册，重建快照
 *   node scripts/build-catalog.mjs --check          只校验：快照 vs 共享手册是否一致（fresh/stale/invalid）
 *   node scripts/build-catalog.mjs --library <dir>  指定共享库目录（测试用）
 *   node scripts/build-catalog.mjs --out <file>     指定输出文件（测试用）
 *   node scripts/build-catalog.mjs --json           机器可读输出
 *
 * 纯 Node、零依赖、离线。
 *
 * 铁律（方案 §4/§5）：
 *   - 快照里只存「相对技能包根」的路径，绝不写开发机绝对路径。
 *   - 幂等：无变化不写（第二遍无 diff）；文档按 id 排序、字段顺序固定。
 *   - metadata_hash 是「内容哈希」（name/description/keywords/when/category/body，换行归一），跨机器一致；
 *     size 是「归一后字节数」（跨机稳定），一致性辅助。**不写 mtime / 磁盘字节数**——它们随 checkout/
 *     操作系统变，会制造无意义 diff，破坏「幂等 + 换机可用」。内容一致性由 metadata_hash 保证。
 *   - 构建期做一次「快照 vs 共享手册内容」一致性校验，不一致就报错退出，不允许发布脏快照。
 *
 * 「重估触发」：见 tokenize.mjs 顶部注记。现在不引入 embedding / 独立服务 / MCP。
 */
import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";
import {
  CATALOG_VERSION,
  CATALOG_LOCATIONS,
  NAME_RE,
  RETRIEVER_VERSION,
  SCHEMA_VERSION,
  assessBilingual,
  governanceIssues,
  parseContractCards,
  readManualsFrom,
  readSkillVersion,
  toPosix,
} from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const DEFAULT_SKILL_DIR = path.resolve(here, "..");

/** 稳定 id：name 字段（手册的稳定标识）。 */
const stableId = (b) => String(b.name || "").trim();

/** 换行归一（CRLF/CR → LF），让内容哈希与快照跨操作系统一致。 */
const normNL = (s) => String(s ?? "").replace(/\r\n?/g, "\n");

/** 规范化正文字符串（换行归一、字段用 \0 分隔）；内容哈希与 size 都基于它，跨机稳定。 */
const canonical = (b) =>
  [
    normNL(b.name),
    normNL(b.description),
    normNL(Array.isArray(b.keywords) ? b.keywords.join(",") : b.keywords),
    normNL(b.when),
    normNL(b.category),
    normNL(b.domain),
    normNL(b.status),
    normNL(b.superseded_by),
    normNL(b.type),
    normNL(b.kind),
    normNL(b.parent),
    normNL(b.body),
  ].join("\u0000");

/** 内容哈希（跨机一致）：只取决于正文字段（换行归一），不含 mtime/文件字节大小。 */
export function contentHash(b) {
  return crypto.createHash("sha256").update(canonical(b)).digest("hex");
}

/** 内容「尺寸」（归一后字节数，跨机稳定），一致性用；不是磁盘文件字节数（那会随 CRLF/LF 变）。 */
export function canonicalSize(b) {
  return Buffer.byteLength(canonical(b), "utf8");
}

const isExp = (b) => String(b.kind || "").toLowerCase() === "experience";

/**
 * 读共享库并校验 frontmatter / 稳定 id / 双语 keywords（决策 C：共享库强制）。
 * 返回 { books:[...], problems:[...] }。
 */
export function loadShared(libDir) {
  const problems = [];
  if (!fs.existsSync(libDir)) return { books: [], problems: [`共享库目录不存在：${toPosix(libDir)}`] };
  const raw = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true });
  const books = raw.filter((b) => !b.error);
  for (const b of raw) if (b.error) problems.push(`${b.rel}：读不出来 → ${b.error}`);

  const seen = new Map();
  const seenWeapon = new Map();
  for (const b of books) {
    const id = stableId(b);
    if (!id) { problems.push(`${b.rel}：frontmatter 缺 name（稳定 id）`); continue; }
    if (!NAME_RE.test(id)) problems.push(`${b.rel}：name 只能是 小写字母/数字/连字符 → ${id}`);
    if (seen.has(id)) problems.push(`${b.rel}：name 与 ${seen.get(id)} 重复 → ${id}`);
    else seen.set(id, b.rel);
    if (!String(b.description || "").trim()) problems.push(`${b.rel}：缺 description（检索靠它）`);

    if (isExp(b)) {
      if (!b.parent) problems.push(`${b.rel}：武器库缺 parent（要写附属的作业手册 id）`);
      // 合同卡（带「武器 id」的卡）：id 合法、全库唯一
      for (const c of parseContractCards(b.body)) {
        if (!NAME_RE.test(c.id)) problems.push(`${b.rel}：合同卡「武器 id」只能是小写字母/数字/连字符 → ${c.id}`);
        const key = c.id.toLowerCase();
        if (seenWeapon.has(key)) problems.push(`${b.rel}：武器 id 与 ${seenWeapon.get(key)} 重复 → ${c.id}`);
        else seenWeapon.set(key, b.rel);
      }
    } else {
      const bi = assessBilingual(b);
      if (!bi.ok) for (const p of bi.problems) problems.push(`${b.rel}：${p}`);
    }
  }
  // 元数据治理（domain / category / status / superseded_by）：只拦 errors（status 不认识、deprecated 缺替代 id 等）
  const knownIds = new Set(books.map((b) => stableId(b).toLowerCase()).filter(Boolean));
  for (const b of books) {
    for (const e of governanceIssues(b, { knownIds }).errors) problems.push(`${b.rel}：${e}`);
  }
  return { books, problems };
}

/** 从共享武器库抽合同卡 → 快照 weapons 段（路径相对技能包根；顺序固定，跨机一致）。 */
export function collectWeapons(books, skillDir) {
  const out = [];
  for (const b of books) {
    if (!isExp(b)) continue;
    const relSkill = toPosix(path.relative(skillDir, b.file));
    for (const c of parseContractCards(b.body)) {
      out.push({
        id: c.id,
        name: c.name,
        aliases: c.aliases,
        tier: c.tier,
        locator: c.locator,
        ask_user: !!c.askUser,
        when: normNL(c.when),
        does: normNL(c.does),
        best: normNL(c.best || ""),
        skills: c.skills,
        line: (c.line || 0) + (b.bodyLineOffset || 0),
        matrix_cols: c.matrixCols || [],
        matrix_marks: c.matrixMarks || {},
        parent: b.parent || "",
        path: relSkill,
      });
    }
  }
  return out.sort((a, b) => (a.parent < b.parent ? -1 : a.parent > b.parent ? 1 : a.id < b.id ? -1 : a.id > b.id ? 1 : a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
}

// 快照里带一段正文摘录（有上限），让 BM25 的 body 字段对共享手册仍有信号；
// 正文全文仍只在「选中某本后按需读原文件」，不进模型上下文。
const BODY_EXCERPT = 8000;

/** 把一本共享手册压成快照里的一条文档记录（路径相对技能包根）。 */
function toDoc(b, skillDir) {
  const relSkill = toPosix(path.relative(skillDir, b.file));
  return {
    id: stableId(b),
    name: stableId(b),
    title: normNL(b.title),
    description: normNL(b.description),
    keywords: (Array.isArray(b.keywords) ? b.keywords : []).map(normNL),
    when: normNL(b.when),
    category: normNL(b.category),
    domain: normNL(b.domain),
    status: normNL(b.status || "active"),
    superseded_by: normNL(b.superseded_by),
    type: normNL(b.type || ""),
    kind: b.kind || "",
    parent: b.parent || "",
    body: normNL(b.body).slice(0, BODY_EXCERPT),
    path: relSkill,            // 相对技能包根，跨机可移植
    size: canonicalSize(b),    // 归一后字节数（跨机稳定）；非磁盘字节数
    metadata_hash: contentHash(b),
  };
}

/** 生成快照对象（不含 body——正文按需读，快照只放检索元数据；比方案示例更省体积且够 BM25 用）。 */
export function buildCatalog({ skillDir, libDir }) {
  const { books, problems } = loadShared(libDir);
  if (problems.length) return { catalog: null, problems, count: 0 };
  const docs = books
    .map((b) => toDoc(b, skillDir))
    .sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : a.path < b.path ? -1 : a.path > b.path ? 1 : 0));
  const catalog = {
    catalog_version: CATALOG_VERSION,
    retriever_version: RETRIEVER_VERSION,
    schema_version: SCHEMA_VERSION,
    skill_version: readSkillVersion(skillDir),
    source: "library",
    count: docs.length,
    documents: docs,
    weapons: collectWeapons(books, skillDir),
  };
  return { catalog, problems: [], count: docs.length };
}

/**
 * 校验一个已存在的快照对象 vs 共享手册内容（构建期/check 用；不在检索热路径重 hash）。
 * 返回 { state:'fresh'|'stale'|'invalid'|'absent', problems:[] }。
 */
export function validateCatalog(catalog, { skillDir, libDir }) {
  const problems = [];
  if (!catalog || typeof catalog !== "object") return { state: "invalid", problems: ["快照不是对象"] };
  if (catalog.catalog_version !== CATALOG_VERSION) problems.push(`catalog_version 不匹配（快照 ${catalog.catalog_version}，当前 ${CATALOG_VERSION}）`);
  if (catalog.retriever_version !== RETRIEVER_VERSION) problems.push(`retriever_version 不匹配（快照 ${catalog.retriever_version}，当前 ${RETRIEVER_VERSION}）`);
  if (catalog.schema_version !== SCHEMA_VERSION) problems.push(`schema_version 不匹配（快照 ${catalog.schema_version}，当前 ${SCHEMA_VERSION}）`);
  const ver = readSkillVersion(skillDir);
  if (ver && catalog.skill_version !== ver) problems.push(`skill_version 不匹配（快照 ${catalog.skill_version}，当前 ${ver}）`);
  if (!Array.isArray(catalog.documents)) return { state: "invalid", problems: [...problems, "documents 不是数组"] };
  const req = ["id", "name", "description", "keywords", "when", "category", "type", "path", "metadata_hash"];
  for (const d of catalog.documents) {
    if (!d || typeof d !== "object") { problems.push("documents 里有非对象条目"); continue; }
    for (const k of req) if (!(k in d)) problems.push(`文档 ${d.id || "?"} 缺字段 ${k}`);
  }
  if (problems.length) return { state: "invalid", problems };

  // 内容一致性：重算共享手册的哈希，与快照比对（增/删/改都算 stale）
  const { books } = loadShared(libDir);
  const byId = new Map(books.map((b) => [stableId(b), b]));
  const snapIds = new Set(catalog.documents.map((d) => d.id));
  for (const d of catalog.documents) {
    const b = byId.get(d.id);
    if (!b) { problems.push(`快照有、共享手册已没：${d.id}`); continue; }
    if (contentHash(b) !== d.metadata_hash) problems.push(`内容变了：${d.id}`);
    const relSkill = toPosix(path.relative(skillDir, b.file));
    if (relSkill !== d.path) problems.push(`路径变了：${d.id}（快照 ${d.path}，实际 ${relSkill}）`);
  }
  for (const id of byId.keys()) if (!snapIds.has(id)) problems.push(`共享手册有、快照没有：${id}`);
  // 武器卡（合同卡）一致性：合同卡增删改 / 解析结果变化 → 也要重建快照
  if (!Array.isArray(catalog.weapons)) problems.push("快照缺 weapons 段（合同卡）");
  else {
    const expected = collectWeapons(books, skillDir);
    if (JSON.stringify(catalog.weapons) !== JSON.stringify(expected)) problems.push("武器卡对不上（合同卡有增删改，或解析结果变了）");
  }
  if (problems.length) return { state: "stale", problems };
  return { state: "fresh", problems: [] };
}

/** 读一个快照文件并校验；文件不存在返回 absent。 */
export function checkSnapshotConsistency({ skillDir, libDir, catalogPath }) {
  if (!catalogPath || !fs.existsSync(catalogPath)) return { state: "absent", problems: ["没有共享目录快照"] };
  let catalog;
  try {
    catalog = JSON.parse(fs.readFileSync(catalogPath, "utf8"));
  } catch (err) {
    return { state: "invalid", problems: [`快照 JSON 解析失败：${String(err.message).split("\n")[0]}`] };
  }
  return validateCatalog(catalog, { skillDir, libDir });
}

function findCatalogOut(skillDir, outFlag) {
  if (outFlag) return path.resolve(outFlag);
  // 默认写第一个位置；若已存在的是备选位置，就跟着它走，避免两处并存
  for (const rel of CATALOG_LOCATIONS) {
    const p = path.join(skillDir, ...rel.split("/"));
    if (fs.existsSync(p)) return p;
  }
  return path.join(skillDir, ...CATALOG_LOCATIONS[0].split("/"));
}

function serialize(catalog) {
  return JSON.stringify(catalog, null, 2) + "\n";
}

/* ---------------- CLI ---------------- */
function main(argv) {
  const opts = { check: false, json: false, library: "", out: "", quiet: false };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--check") opts.check = true;
    else if (a === "--json") opts.json = true;
    else if (a === "--quiet") opts.quiet = true;
    else if (a === "--library") opts.library = argv[++i] || "";
    else if (/^--library=/.test(a)) opts.library = a.slice(10);
    else if (a === "--out") opts.out = argv[++i] || "";
    else if (/^--out=/.test(a)) opts.out = a.slice(6);
  }
  const skillDir = DEFAULT_SKILL_DIR;
  const libDir = opts.library ? path.resolve(opts.library) : path.join(skillDir, "library");
  const outPath = findCatalogOut(skillDir, opts.out);

  if (opts.check) {
    const res = checkSnapshotConsistency({ skillDir, libDir, catalogPath: outPath });
    if (opts.json) console.log(JSON.stringify({ ...res, catalog_path: toPosix(path.relative(skillDir, outPath)) }, null, 2));
    else {
      const label = { fresh: "新鲜一致（fresh）", stale: "已过期，需要重建（stale）", invalid: "损坏/版本不符（invalid）", absent: "缺快照（absent）" }[res.state];
      console.log(`共享目录快照：${label}`);
      for (const p of res.problems) console.log(`  [..] ${p}`);
    }
    process.exit(res.state === "fresh" ? 0 : 1);
  }

  const { catalog, problems, count } = buildCatalog({ skillDir, libDir });
  if (problems.length) {
    console.error("共享目录快照没有生成——共享手册有需要先处理的问题：");
    for (const p of problems) console.error(`  [!!] ${p}`);
    process.exit(1);
  }

  // 构建期一致性自检：刚建的对象必须 vs 共享手册一致
  const v = validateCatalog(catalog, { skillDir, libDir });
  if (v.state !== "fresh") {
    console.error("构建期一致性校验失败（快照 vs 共享手册对不上）：");
    for (const p of v.problems) console.error(`  [!!] ${p}`);
    process.exit(1);
  }

  const text = serialize(catalog);
  let changed = true;
  if (fs.existsSync(outPath)) {
    // 变更判定按「换行归一」比较：checkout 可能把 LF 变成 CRLF，直接比字节会把纯换行差异当成变化、
    // 造成无意义重写。归一后相等就跳过写入。
    try { changed = fs.readFileSync(outPath, "utf8").replace(/\r\n?/g, "\n") !== text; } catch { changed = true; }
  }
  if (changed) {
    try {
      fs.mkdirSync(path.dirname(outPath), { recursive: true });
      fs.writeFileSync(outPath, text, "utf8");
    } catch (err) {
      console.error(`写不了快照 ${toPosix(path.relative(skillDir, outPath))}：${String(err.message).split("\n")[0]}`);
      process.exit(1);
    }
  }
  const rel = toPosix(path.relative(skillDir, outPath));
  if (opts.json) {
    console.log(JSON.stringify({ ok: true, catalog_path: rel, count, changed }, null, 2));
  } else if (!opts.quiet) {
    console.log(`共享目录快照：${rel}（${count} 本${changed ? "，已更新" : "，无变化"}）`);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(path.resolve(process.argv[1])).href) {
  main(process.argv.slice(2));
}

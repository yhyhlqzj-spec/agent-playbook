import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

// 检索/快照版本号（构建期与查询期共用，防两边对不上）。改动检索或输出结构时 bump。
export const RETRIEVER_VERSION = "2.11.0";
export const SCHEMA_VERSION = "1.4.0";
export const CATALOG_VERSION = "1.3.0";

/** 元数据受控词表（第一版）：domain（一级大类）→ category（二级类目）。改词表 = 改这里 + references/手册规范.md。 */
export const TAXONOMY = Object.freeze({
  "内容创作": ["视频制作", "视觉设计", "写作", "AI生成", "语音", "提示词"],
  "运营增长": ["投放运营", "内容与抓取", "账号运营"],
  "通用方法": ["工作方法", "调研", "自动化"],
  "系统维护": ["项目维护"],
});
export const ALL_CATEGORIES = Object.freeze(Object.values(TAXONOMY).flat());
export const STATUS_VALUES = Object.freeze(["active", "experimental", "deprecated"]);

/**
 * 手册类型（两类分工，frontmatter `type`）：
 *   基础功能手册 = 一种能力，可单独用；被整包手册 / 别的流程当一步调用时只取做法与交付。
 *   整包手册     = 一条龙 · 阶段地图，阶段里调多本基础功能手册（或工具）。
 * 维护 / 参考手册（category 项目维护）不写 type。旧手册没写 type 时显示兜底「作业手册」。
 */
export const MANUAL_TYPES = Object.freeze(["基础功能手册", "整包手册"]);
export const manualTypeLabel = (t) => (MANUAL_TYPES.includes(String(t || "").trim()) ? String(t).trim() : "作业手册");

/** 武器库候选块 / list.mjs --weapons 末尾的「手搓前 · 先扫现成能力」：不点名具体工具（点名容易变成固定清单、漏检或负面引导），只提醒按全量自查。 */
export const CAPABILITY_HINT = [
  "【手搓前 · 先扫现成能力】",
  "手册 / 已装 skill 没命中 ≠ 没有现成能力：先按全量自查——本会话工具表与 Skill 列表（含 MCP / 延迟工具，先搜再载入）、宿主与环境自带能力；装了 magpie 用 `magpie tools` 看全量工具。",
  "确认都不对口再手搓，并说一句原因。",
].join("");

const HOME_DIR = os.homedir();
/** 所有「全局安装」共用一个数据目录，换分发器/换 agent 都不会丢手册。 */
export const CANONICAL_DATA_DIR = path.join(HOME_DIR, ".agents", "skills", "agent-playbook-data");
/** 这些位置下的 skill 都算「安装版」，数据统一落在 CANONICAL_DATA_DIR。 */
const INSTALL_ROOTS = [
  path.join(HOME_DIR, ".agents", "skills"),
  path.join(HOME_DIR, ".claude", "skills"),
  path.join(HOME_DIR, ".codex", "skills"),
  path.join(HOME_DIR, ".opencode", "skill"),
  path.join(HOME_DIR, ".cursor", "skills"),
  path.join(HOME_DIR, ".trae-cn", "skills"),
  path.join(HOME_DIR, ".config", "magpie"),
];

function isUnder(child, root) {
  const a = path.resolve(child);
  const b = path.resolve(root);
  return a === b || a.startsWith(b + path.sep);
}

/** 找项目根：优先环境变量，其次按"最像项目根"的顺序向上找。 */
const MARKERS = [".git", "package.json"];
const SKILL_MARKERS = [
  path.join(".claude", "skills", "agent-playbook"),
  path.join(".agents", "skills", "agent-playbook"),
  path.join(".opencode", "skill", "agent-playbook"),
];

export function resolveRoot(start = process.cwd()) {
  if (process.env.AGENT_PLAYBOOK_ROOT) return path.resolve(process.env.AGENT_PLAYBOOK_ROOT);

  const from = path.resolve(start);
  const chain = [];
  for (let dir = from; ; ) {
    chain.push(dir);
    const up = path.dirname(dir);
    if (up === dir) break;
    dir = up;
  }
  const has = (d, m) => fs.existsSync(path.join(d, m));

  // 1) 最近的有 manuals/ 的目录——老项目/开发者仓库沿用原来的项目内手册。
  //    但必须是"像项目"的目录（有 .git / package.json / skill 安装痕迹，或就是当前目录）。
  const looksLikeProject = (d) =>
    MARKERS.some((m) => has(d, m)) || path.resolve(d) === from;
  const withManuals = chain.find((d) => has(d, "manuals") && looksLikeProject(d));
  if (withManuals) return withManuals;

  // 2) 默认数据目录：全局安装统一放 CANONICAL_DATA_DIR（不跟安装路径走）；
  //    项目内安装放在项目的 skills 旁边。不用选工作目录，也不受更新影响。
  const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const dataDir = defaultDataDir(skillDir);
  if (dataDir) return dataDir;

  // 3) 兜底：git 仓库 / node 项目 优先于「全局装过 skill 的主目录」。
  const withMarker = chain.find((d) => MARKERS.some((m) => has(d, m)));
  if (withMarker) return withMarker;
  const withSkill = chain.find((d) => SKILL_MARKERS.some((m) => has(d, m)));
  if (withSkill) return withSkill;
  return from;
}

const stripQuotes = (v) => String(v).replace(/^["']|["']$/g, "");

/**
 * 解析 frontmatter。支持有限的 YAML 子集（够手册用即可）：
 *   key: value
 *   key: a, b, c            （逗号/顿号/分号/竖线分隔，用 asList 拆）
 *   key:
 *     - a
 *     - b                   （简单数组，`- ` 行）
 * 不支持更复杂的 YAML（嵌套对象、多行块标量等）——坏结构不报错，但下游拿不到就别用。
 */
export function parseFrontmatter(text) {
  const meta = {};
  const src = String(text).replace(/^\uFEFF/, "");
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(src);
  if (!m) return { meta, body: src, bodyLineOffset: 0 };
  let curKey = null;
  for (const raw of m[1].split(/\r?\n/)) {
    const line = raw.replace(/\s+$/, "");
    if (!line.trim() || line.trim().startsWith("#")) continue;
    const listItem = /^\s*-\s+(.*)$/.exec(line);
    if (listItem && curKey) {
      if (!Array.isArray(meta[curKey])) meta[curKey] = meta[curKey] ? [meta[curKey]] : [];
      meta[curKey].push(stripQuotes(listItem[1].trim()));
      continue;
    }
    const i = line.indexOf(":");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    const val = line.slice(i + 1).trim();
    curKey = key;
    meta[key] = val === "" ? "" : stripQuotes(val);
  }
  return { meta, body: src.slice(m[0].length), bodyLineOffset: (src.slice(0, m[0].length).match(/\n/g) || []).length };
}

/** 把 frontmatter 里可能是「数组 / 逗号串 / 空」的值统一成字符串数组。 */
export function asList(v) {
  if (Array.isArray(v)) return v.map((x) => String(x).trim()).filter(Boolean);
  if (v == null) return [];
  return String(v)
    .split(/[,，、;；|]/)
    .map((s) => s.trim())
    .filter(Boolean);
}

export function firstHeading(body) {
  for (const line of body.split(/\r?\n/)) {
    const s = line.trim();
    if (s.startsWith("# ")) return s.slice(2).trim();
  }
  return "";
}

export const MANUAL_FILE = "MANUAL.md";
export const LEGACY_MANUAL_FILE = "SKILL.md";

/**
 * 读某个目录下全部手册。只看这个目录，绝不扫全局 skills。relBase 决定 rel 相对谁。
 *
 * 一个手册目录里的「手册文件」认三种：
 *   - MANUAL.md   （原始命名，永远兼容）
 *   - SKILL.md    （更老格式 legacy，仅提示改名）
 *   - <name>.md   （新命名：文件名 = frontmatter 的 name/id）
 * 同目录同时存在多种时，按 <id>.md > MANUAL.md > SKILL.md 取一本，避免重复计数。
 * 其它 .md 只有当文件名恰等于自身 frontmatter name 时才算手册。
 */
export function readManualsFrom(dir, relBase = dir, { skipTopLevelFiles = false } = {}) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (d, depth) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) {
        walk(full, depth + 1);
        continue;
      }
      if (!/\.md$/i.test(entry.name)) continue;
      if (skipTopLevelFiles && depth === 0) continue;
      let text;
      try {
        text = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "");
      } catch (err) {
        if (entry.name === MANUAL_FILE) {
          const rel = path.relative(relBase, full).split(path.sep).join("/");
          out.push({ file: full, rel, name: "", description: "", title: entry.name, body: "", mtime: new Date(0), error: err.message, format: "manual", keywords: [], when: "", category: "", domain: "", status: "", superseded_by: "", type: "" });
        }
        continue;
      }
      const { meta, body, bodyLineOffset } = parseFrontmatter(text);
      const base = entry.name.replace(/\.md$/i, "");
      const isManualName = entry.name === MANUAL_FILE;
      const isLegacy = entry.name === LEGACY_MANUAL_FILE;
      const isIdNamed = !!meta.name && base === meta.name;
      if (!isManualName && !isLegacy && !isIdNamed) continue;
      const rel = path.relative(relBase, full).split(path.sep).join("/");
      out.push({
        file: full,
        rel,
        format: isLegacy ? "legacy" : "manual",
        name: meta.name || "",
        description: meta.description || "",
        updated: meta.updated || "",
        keywords: asList(meta.keywords),
        when: Array.isArray(meta.when) ? meta.when.join("；") : meta.when || "",
        category: meta.category || "",
        domain: meta.domain || "",
        status: meta.status || "",
        superseded_by: meta.superseded_by || "",
        type: meta.type || "",
        kind: meta.kind || "",
        parent: meta.parent || "",
        title: firstHeading(body) || path.basename(path.dirname(full)),
        body,
        bodyLineOffset: bodyLineOffset || 0,
        mtime: fs.statSync(full).mtime,
      });
    }
  };
  walk(dir, 0);
  // 同一目录多份手册文件时只留一本：<id>.md > MANUAL.md > SKILL.md
  // （武器库 kind: experience 是独立的一类，跟同目录的作业手册各留一本，不互相顶掉）
  const byDir = new Map();
  const rank = (b) => {
    const fname = path.basename(b.file);
    if (b.format === "legacy") return 3;
    if (fname === MANUAL_FILE) return 2;
    return 1;
  };
  for (const b of out) {
    const key = `${path.dirname(b.file)}\u0000${String(b.kind || "").toLowerCase() === "experience" ? "exp" : "doc"}`;
    const prev = byDir.get(key);
    if (!prev || rank(b) < rank(prev)) byDir.set(key, b);
  }
  return [...byDir.values()].sort((a, b) => a.rel.localeCompare(b.rel));
}

/** 读 manuals/ 下全部手册（私有手册）。 */
export function readManuals(root) {
  return readManualsFrom(path.join(root, "manuals"), root);
}

/**
 * 默认数据目录：
 * - 全局安装（magpie / .agents / .claude / .codex …）：统一用 CANONICAL_DATA_DIR，
 *   数据不跟安装路径走，换分发器也不会丢；
 * - 项目内安装（<项目>/.claude/skills/agent-playbook）：数据跟项目走；
 * - 其余（开发仓库等）：返回空串，交给 resolveRoot 的项目根判断。
 */
export function defaultDataDir(skillDir) {
  if (INSTALL_ROOTS.some((root) => isUnder(skillDir, root))) return CANONICAL_DATA_DIR;

  const skillsRoot = path.dirname(skillDir); // …/<agent>/skills （或 …/<agent>/skill）
  const agentHome = path.dirname(skillsRoot); // …/<agent>
  const owner = path.basename(agentHome);

  // 通用：任意「家目录下的 .<agent>/skills（或 skill）」都算全局安装 → 统一落 CANONICAL_DATA_DIR。
  if (path.dirname(agentHome) === HOME_DIR && owner.startsWith(".")) return CANONICAL_DATA_DIR;

  // 项目内安装（<项目>/.claude/skills/agent-playbook）：数据跟项目走（skillsRoot 旁）。
  const isAgentSkillsDir = /^(\.claude|\.agents|\.opencode|\.cursor|\.codex|opencode|claude)$/i.test(owner);
  return isAgentSkillsDir ? path.join(skillsRoot, "agent-playbook-data") : "";
}

/**
 * 共享书库目录：环境变量优先；否则用 skill 自己内部的 library/，
 * 但只在「这个 skill 真的属于当前这套手册」时才算数。
 * 两种「属于」：
 *   - root 自己就是一份 Agent Playbook 源（<root>/skills/agent-playbook/library）→ 用 root 自己的共享库
 *     （在源仓库目录里跑仓库脚本、还是跑安装位脚本，结果一样，不会「共享 0」）；
 *   - root 是数据目录，或 skill 就在 root 里面（源仓库 / 项目内安装）→ 用 skill 自己的 library/。
 */
export function resolveLibraryDir(skillDir, root) {
  if (process.env.AGENT_PLAYBOOK_LIBRARY) return path.resolve(process.env.AGENT_PLAYBOOK_LIBRARY);
  const cand = path.join(skillDir, "library");
  if (!fs.existsSync(cand)) return "";
  if (!root) return cand;
  const r = path.resolve(root);
  const rootLib = path.join(r, "skills", "agent-playbook", "library");
  if (fs.existsSync(rootLib)) return rootLib;
  const s = path.resolve(skillDir);
  const dataDir = defaultDataDir(skillDir);
  if (dataDir && r === path.resolve(dataDir)) return cand;
  if (s === r || s.startsWith(r + path.sep)) return cand;
  return "";
}

/**
 * 作业手册「通用规则」块 —— 单源在 SKILL.md（`> **通用规则` 开头的连续引用块）。
 * 手册 / 模板里的同名块由 sync-rules.mjs（finish.mjs 自动跑）从这里同步；
 * 块里的 `<本手册id>` 在每本手册替换成它的 name（模板里替换成 `{{name}}`）。
 */
export const RULES_PLACEHOLDER = "<本手册id>";
export function readRulesBlock(skillDir) {
  let text = "";
  try {
    text = fs.readFileSync(path.join(skillDir, "SKILL.md"), "utf8").replace(/\r\n/g, "\n");
  } catch {
    return "";
  }
  const lines = text.split("\n");
  const start = lines.findIndex((l) => /^>\s*\*\*通用规则/.test(l));
  if (start < 0) return "";
  const out = [];
  for (let i = start; i < lines.length && /^>/.test(lines[i]); i++) out.push(lines[i]);
  return out.join("\n");
}
export function fillRulesBlock(block, id) {
  return String(block || "").replaceAll(RULES_PLACEHOLDER, () => id);
}

/** 正文里写成 `xxx/yyy.md`、`../a/SKILL.md` 的相对路径引用（数据文件故意不查） */
export const REF_RE = /`([^`\n]*[/\\][^`\n]*\.(?:md|mjs|js|json|html|txt|ya?ml|sh|ps1|bat))`/g;

export function toPosix(p) {
  return p.split(path.sep).join("/");
}

/** skill 自己的版本号（skills/agent-playbook/version.json） */
export function skillVersion(skillDir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(skillDir, "..", "version.json"), "utf8")).version || "";
  } catch {
    return "";
  }
}

/**
 * 正确读技能包版本号：skillDir 指向技能包根、version.json 就在 skillDir 下。
 * （旧 skillVersion 参数实际是 scripts/ 目录，这里给 build-catalog / list / check 一个不歧义的版本）
 */
export function readSkillVersion(skillDir) {
  try {
    return JSON.parse(fs.readFileSync(path.join(skillDir, "version.json"), "utf8")).version || "";
  } catch {
    return "";
  }
}

/** 手册各检索字段的文本（构建期与查询期共用，保证字段定义一致）。 */
export function manualFieldText(b) {
  return {
    name: b.name || "",
    title: b.title || "",
    keywords: Array.isArray(b.keywords) ? b.keywords.join(" ") : b.keywords || "",
    when: b.when || "",
    description: b.description || "",
    category: b.category || "",
    body: b.body || "",
  };
}

const CJK_CHAR = /[㐀-䶿一-鿿豈-﫿]/;

/**
 * 双语 keywords + 任务情境 when 的启发式校验（决策 C）。
 * 只用现有字段：有中文检索表达 + 有合理英文表达 + 非无意义重复 + when 写清了任务情境。
 * 共享库 check 报错强制；私有库只警告。武器库不适用（默认不进检索，豁免）。
 * 返回 { ok, problems:[...] }。
 */
export function assessBilingual(book) {
  const problems = [];
  const kws = asList(book.keywords);
  const when = String(book.when || "").trim();
  if (!kws.length) problems.push("keywords 为空（要有中文表达 + 合理英文表达）");
  if (!when) problems.push("when 缺失（要写清什么任务情境用）");
  else if (when.replace(/\s/g, "").length < 6) problems.push("when 太短，没写清任务情境");

  const kwText = kws.join(" ");
  if (kws.length) {
    if (!CJK_CHAR.test(kwText)) problems.push("keywords 缺中文检索表达");
    const engWords = kwText.toLowerCase().match(/[a-z]{2,}/g) || [];
    if (engWords.length === 0) problems.push("keywords 缺英文检索表达（中英双语才搜得到英文问法）");
    else if (new Set(engWords).size < 2) problems.push("keywords 的英文表达太少（至少 2 个不同英文词，才搜得动英文任务）");
    const uniq = new Set(kws.map((s) => String(s).toLowerCase().trim()));
    if (kws.length >= 3 && uniq.size <= Math.floor(kws.length / 2)) problems.push("keywords 大量重复，像凑数");
    const meaningful = kws.filter((k) => String(k).replace(/\s/g, "").length >= 2);
    if (meaningful.length === 0) problems.push("keywords 太碎（都不到 2 个字）");
  }
  return { ok: problems.length === 0, problems };
}

/**
 * 元数据治理校验（主手册；武器库豁免）。返回 { errors, warns }：
 *   errors = 该拦（status 不认识 / deprecated 缺 superseded_by / 指向不存在或自己）
 *   warns  = 软提示（domain / category 不在受控词表、缺 domain / category、缺 / 不认识的 type、superseded_by 与 status 不一致）
 */
export function governanceIssues(book, { knownIds } = {}) {
  const errors = [];
  const warns = [];
  if (String(book.kind || "").toLowerCase() === "experience") return { errors, warns };
  const status = String(book.status || "").trim();
  const sup = String(book.superseded_by || "").trim();
  const name = String(book.name || "").trim();
  if (status && !STATUS_VALUES.includes(status)) errors.push(`status「${status}」不认识（可用：${STATUS_VALUES.join(" / ")}）`);
  if (status === "deprecated") {
    if (!sup) errors.push("status: deprecated 缺 superseded_by（写替代它的手册 id）");
    else if (sup.toLowerCase() === name.toLowerCase()) errors.push("superseded_by 不能指向自己");
    else if (knownIds && !knownIds.has(sup.toLowerCase())) errors.push(`superseded_by「${sup}」没找到对应的手册 id`);
  }
  if (sup && status !== "deprecated") warns.push("写了 superseded_by 但 status 不是 deprecated（改成 deprecated，或删掉这个字段）");
  const domain = String(book.domain || "").trim();
  const category = String(book.category || "").trim();
  const mtype = String(book.type || "").trim();
  if (mtype && !MANUAL_TYPES.includes(mtype)) warns.push(`type「${mtype}」不认识（可用：${MANUAL_TYPES.join(" / ")}）`);
  else if (!mtype && category !== "项目维护") warns.push(`缺 type（手册类型：${MANUAL_TYPES.join(" / ")}；维护 / 参考手册不写）`);
  if (!domain) warns.push(`缺 domain（一级大类：${Object.keys(TAXONOMY).join(" / ")}）`);
  else if (!Object.prototype.hasOwnProperty.call(TAXONOMY, domain)) warns.push(`domain「${domain}」不在受控词表（${Object.keys(TAXONOMY).join(" / ")}）`);
  if (!category) warns.push("缺 category（二级类目；受控词表见手册规范.md）");
  else if (!ALL_CATEGORIES.includes(category)) warns.push(`category「${category}」不在受控词表（${ALL_CATEGORIES.join(" / ")}）`);
  else if (domain && Object.prototype.hasOwnProperty.call(TAXONOMY, domain) && !TAXONOMY[domain].includes(category)) {
    warns.push(`category「${category}」不属于 domain「${domain}」（该大类：${TAXONOMY[domain].join(" / ")}）`);
  }
  return { errors, warns };
}

/** 目录快照的候选存放位置（相对技能包根），按优先级排列。第一个是默认写入位置。 */
export const CATALOG_LOCATIONS = ["generated/catalog.shared.json", "library/.catalog.json"];

/** 在技能包里找现存的共享目录快照；找不到返回 ""。 */
export function findCatalogPath(skillDir) {
  for (const rel of CATALOG_LOCATIONS) {
    const p = path.join(skillDir, ...rel.split("/"));
    if (fs.existsSync(p)) return p;
  }
  return "";
}

/**
 * 解析武器库里的「合同卡」（**工具名** ★ 标题 + `- 武器 id：…` 字段块）与「工具表」行
 * （表头含「工具」+「武器 id」列的 Markdown 表）。两者都变成同形状的武器记录；
 * 工具少用合同卡，工具多用工具表，互相兼容。
 * 只认带「武器 id」的卡 / 表；旧式 `**工具名** ○ —— 干什么：…` 块不算合同卡（返回空）。
 * 唯一一份解析器：build-catalog（快照 weapons 段）/ list.mjs（武器卡通道）/ weapon-gate / check 共用。
 * 返回 [{ id, name, aliases, locator, tier, askUser, when, does, skills, matrixCols, matrixMarks, line }]；
 * 字段都来自卡片 / 工具表本身，matrixCols 来自同文档整本一张「功能 × 工具矩阵」里该工具行非「—」的列名，
 * matrixMarks 是同一行格首的档位（★ / ○ / △，按列名映射）；不生成补写。
 */
export function parseContractCards(text, { keepDuplicates = false } = {}) {
  const lines = String(text ?? "").replace(/\r\n?/g, "\n").split("\n");
  const cards = [];
  const seen = new Set();
  const clean = (v) => String(v ?? "").replace(/\s+/g, " ").trim();
  const rawCells = (line) => line.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const stripMd = (s) => String(s ?? "").replace(/\*\*/g, "").replace(/`/g, "").trim();
  const isSepRow = (cells) => cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(stripMd(c)));
  const headKey = (s) => stripMd(s).replace(/\s+/g, "").toLowerCase();
  // 整本一张「功能 × 工具矩阵」（首列「工具」且没有「武器 id」列）：记下每个工具行里
  // 格子非「—」的功能列名（保留完整列名，不把「下载参考视频 / 字幕」拆出孤立的「字幕」）
  // 和格首档位（★ 首选 / ○ 同级可选 / △ 换线先问用户）。
  const GRID_SKIP = new Set(["工具", "工具简介", "区", "门槛", "成本", "门槛成本", "门槛/成本", "配套卡"]);
  const matrixByRow = new Map();
  const matrixMarksByRow = new Map();
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i])) continue;
    const header = rawCells(lines[i]);
    if (!isSepRow(rawCells(lines[i + 1]))) continue;
    const headN = header.map(headKey);
    if (headN[0] !== "工具" || headN.includes("武器id")) continue;
    const colLabels = header.map((h) => {
      const base = clean(stripMd(h));
      return base && !GRID_SKIP.has(headKey(base)) ? base : "";
    });
    let k = i + 2;
    for (; k < lines.length && /^\s*\|/.test(lines[k]); k++) {
      const cells = rawCells(lines[k]);
      if (isSepRow(cells)) continue;
      const rowName = clean(stripMd(cells[0] ?? ""));
      if (!rowName || /[【】<>{}…]/.test(rowName)) continue;
      const labels = [];
      const marks = {};
      const seenLabel = new Set();
      for (let j = 1; j < header.length && j < cells.length; j++) {
        const cell = stripMd(cells[j] ?? "");
        if (!cell || /^[—\-–－]+$/.test(cell)) continue;
        const label = colLabels[j];
        if (!label) continue;
        const lk = label.toLowerCase();
        if (!seenLabel.has(lk)) {
          seenLabel.add(lk);
          labels.push(label);
          const mm = /^([★○△])/.exec(cell);
          if (mm) marks[label] = mm[1];
        }
      }
      const rk = rowName.toLowerCase();
      const prev = matrixByRow.get(rk) || [];
      matrixByRow.set(rk, [...prev, ...labels.filter((x) => !prev.some((p) => p.toLowerCase() === x.toLowerCase()))]);
      matrixMarksByRow.set(rk, { ...(matrixMarksByRow.get(rk) || {}), ...marks });
    }
    i = k - 1;
  }
  const SKIP_SKILL_WORDS = new Set(["skill", "skills", "docs", "readme", "script", "scripts", "json", "yaml", "html", "video", "audio", "image", "text", "file", "files", "tools", "agent", "agents"]);
  const extractSkills = (skillText) => {
    const skills = [];
    const skillRe = /`([a-z0-9][a-z0-9-]{1,})`|(?<![A-Za-z0-9_./-])([a-z][a-z0-9]*(?:-[a-z0-9]+)+)(?![A-Za-z0-9_./-])/g;
    let sm;
    while ((sm = skillRe.exec(skillText))) {
      const s = sm[1] || sm[2];
      if (s && !SKIP_SKILL_WORDS.has(s) && !skills.includes(s)) skills.push(s);
    }
    // 行首 / 顿号后的裸 skill 名（如 `remotion-captions（已装；…）`）：小写单词直接开头也算
    for (const seg of skillText.split(/[、；;，,]/)) {
      const sm2 = /^([a-z][a-z0-9-]{3,})(?=[（(])/.exec(seg.trim().replace(/^[`"'(（]+/, ""))
      if (sm2 && !SKIP_SKILL_WORDS.has(sm2[1]) && !skills.includes(sm2[1])) skills.push(sm2[1]);
    }
    return skills;
  };
  for (let i = 0; i < lines.length; i++) {
    const hm = /^\*\*(.+?)\*\*(.*)$/.exec(lines[i]);
    if (!hm) continue;
    // 卡头下一非空行必须是「- 武器 id：…」：矩阵说明、分组标题（其它…）不算卡
    let j = i + 1;
    while (j < lines.length && !lines[j].trim()) j++;
    if (j >= lines.length || !/^-\s*武器\s*id\s*[:：]/.test(lines[j].trim())) continue;
    // 收本卡的 `- 字段：值` 行，直到下一个加粗块标题 / Markdown 标题
    const fields = {};
    for (let k = i + 1; k < lines.length; k++) {
      const l = lines[k];
      if (/^#{1,6}\s/.test(l) || /^\*\*/.test(l)) break;
      const fm = /^-\s*([^：:\n]{1,40}?)\s*[:：]\s*(.*)$/.exec(l.trim());
      if (fm) {
        // 字段名归一：带括注（`配套 skill（核心 5 个…）`）或组合名（`入口 / 配套 skill`）都归到短名
        const key = fm[1].trim().replace(/[（(].*$/, "").split("/").pop().trim();
        if (key && !(key in fields)) fields[key] = fm[2].trim();
      }
    }
    const id = clean(fields["武器 id"]).toLowerCase();
    if (!id) continue;
    if (!keepDuplicates && seen.has(id)) continue;
    // 模板骨架里的占位符（【…】/<…>/{…}）不算真卡：不抽取、不进检索（check 另给一句提示）
    if (/[【】<>{}…]/.test(id)) continue;
    seen.add(id);
    const name = clean(hm[1]);
    const tail = clean(hm[2]);
    const aliases = [];
    for (const raw of [name, id, ...asList(fields["aliases"] || "")]) {
      const a = clean(raw);
      if (a && !aliases.some((x) => x.toLowerCase() === a.toLowerCase())) aliases.push(a);
    }
    const locator = clean(fields["定位"] || tail);
    const tier = /核心/.test(locator) ? "core" : /已被覆盖/.test(locator) ? "covered" : "supplement";
    const askUser = /先问|用户明确要求|△/.test(`${tail} ${locator}`);
    const skills = extractSkills(fields["配套 skill"] || "");
    cards.push({
      id,
      name,
      aliases,
      locator,
      tier,
      askUser,
      when: clean(fields["何时选"] || ""),
      does: clean(fields["干什么"] || ""),
      best: clean(fields["最佳用法"] || ""),
      skills,
      matrixCols: matrixByRow.get(name.toLowerCase()) || [],
      matrixMarks: matrixMarksByRow.get(name.toLowerCase()) || {},
      line: i + 1,
    });
  }
  // 工具表：表头含「工具」+「武器 id」列的 Markdown 表；每行一条轻量武器记录
  for (let i = 0; i + 1 < lines.length; i++) {
    if (!/^\s*\|/.test(lines[i])) continue;
    const header = rawCells(lines[i]);
    if (!isSepRow(rawCells(lines[i + 1]))) continue;
    const headN = header.map(headKey);
    const iTool = headN.indexOf("工具");
    const iId = headN.indexOf("武器id");
    if (iTool < 0 || iId < 0) continue;
    const iDoes = headN.indexOf("干什么");
    const iWhen = headN.indexOf("何时选");
    const iSkill = headN.indexOf("配套skill");
    const iLoc = headN.indexOf("定位");
    let k = i + 2;
    for (; k < lines.length && /^\s*\|/.test(lines[k]); k++) {
      const rawLine = lines[k];
      const cells = rawCells(rawLine);
      if (isSepRow(cells)) continue;
      // 占位行（含【…】）不算真行
      if (/[【】]/.test(rawLine)) continue;
      const id = clean(stripMd(cells[iId] ?? "")).toLowerCase();
      const name = clean(stripMd(cells[iTool] ?? ""));
      if (!id || !name || /[【】<>{}…]/.test(id) || /[【】<>{}…]/.test(name)) continue;
      if (!keepDuplicates && seen.has(id)) continue;
      seen.add(id);
      const aliases = [];
      for (const raw of [name, id]) {
        const a = clean(raw);
        if (a && !aliases.some((x) => x.toLowerCase() === a.toLowerCase())) aliases.push(a);
      }
      const locator = clean(stripMd(cells[iLoc] ?? ""));
      const tier = /核心/.test(locator) ? "core" : /已被覆盖/.test(locator) ? "covered" : "supplement";
      const askUser = /先问|用户明确要求|△/.test(locator);
      const skills = extractSkills(iSkill >= 0 ? cells[iSkill] || "" : "");
      cards.push({
        id,
        name,
        aliases,
        locator,
        tier,
        askUser,
        when: clean(stripMd(iWhen >= 0 ? cells[iWhen] || "" : "")),
        does: clean(stripMd(iDoes >= 0 ? cells[iDoes] || "" : "")),
        best: "",
        skills,
        matrixCols: matrixByRow.get(name.toLowerCase()) || [],
        matrixMarks: matrixMarksByRow.get(name.toLowerCase()) || {},
        line: k + 1,
      });
    }
    i = k - 1;
  }
  return cards;
}

// 打开手册面板（open.mjs）的打开器：Windows 不要把 pathToFileURL 编码后的 file:// URL 交给 cmd start
// （路径含中文时 ShellExecute 会报「系统找不到指定的文件」）；改走 PowerShell Start-Process，
// 本机路径只经子进程环境变量传（避开空格 / 中文 / shell 元字符），并等退出码核实，失败不报成功。
export function openerCommands(platform, panelPath, url) {
  if (platform === "win32") {
    return [{
      name: "默认浏览器",
      cmd: "powershell.exe",
      args: ["-NoProfile", "-NonInteractive", "-Command", "$ErrorActionPreference='Stop'; Start-Process -FilePath $env:AP_OPEN_TARGET"],
      env: { AP_OPEN_TARGET: panelPath },
      verifyExit: true,
    }];
  }
  if (platform === "darwin") return [{ name: "默认浏览器", cmd: "open", args: [url] }];
  return [{ name: "默认浏览器", cmd: "xdg-open", args: [url] }];
}

/** 启动 opener：verifyExit 的（Windows）等子进程退出，退出码 0 才 true（非零 / 超时 / 命令不存在 → false）；其它平台保持后台启动（true）。 */
export function launchOpener(opener, timeoutMs = 15000) {
  return new Promise((resolve) => {
    let child;
    try {
      child = spawn(opener.cmd, opener.args, {
        detached: !opener.verifyExit,
        stdio: "ignore",
        windowsHide: true,
        env: { ...process.env, ...(opener.env || {}) },
      });
    } catch { resolve(false); return; }
    if (!opener.verifyExit) {
      child.on("error", () => {});
      child.unref();
      resolve(true);
      return;
    }
    let done = false;
    let timer = null;
    const finish = (ok) => { if (done) return; done = true; if (timer) clearTimeout(timer); resolve(ok); };
    child.once("error", () => finish(false));
    child.once("exit", (code) => finish(code === 0));
    timer = setTimeout(() => { try { child.kill(); } catch {} finish(false); }, timeoutMs);
  });
}

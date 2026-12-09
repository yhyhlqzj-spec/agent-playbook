import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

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
  if (!m) return { meta, body: src };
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
  return { meta, body: src.slice(m[0].length) };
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
          out.push({ file: full, rel, name: "", description: "", title: entry.name, body: "", mtime: new Date(0), error: err.message, format: "manual", keywords: [], when: "", category: "" });
        }
        continue;
      }
      const { meta, body } = parseFrontmatter(text);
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
        kind: meta.kind || "",
        parent: meta.parent || "",
        title: firstHeading(body) || path.basename(path.dirname(full)),
        body,
        mtime: fs.statSync(full).mtime,
      });
    }
  };
  walk(dir, 0);
  // 同一目录多份手册文件时只留一本：<id>.md > MANUAL.md > SKILL.md
  // （经验手册 kind: experience 是独立的一类，跟同目录的作业手册各留一本，不互相顶掉）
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
 */
export function resolveLibraryDir(skillDir, root) {
  if (process.env.AGENT_PLAYBOOK_LIBRARY) return path.resolve(process.env.AGENT_PLAYBOOK_LIBRARY);
  const cand = path.join(skillDir, "library");
  if (!fs.existsSync(cand)) return "";
  if (!root) return cand;
  const r = path.resolve(root);
  const s = path.resolve(skillDir);
  const dataDir = defaultDataDir(skillDir);
  if (dataDir && r === path.resolve(dataDir)) return cand;
  if (s === r || s.startsWith(r + path.sep)) return cand;
  return "";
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

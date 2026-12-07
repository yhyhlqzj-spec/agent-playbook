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
  //    否则全局安装后，主目录里一个残留的 manuals/ 会把默认数据目录抢走。
  const looksLikeProject = (d) =>
    MARKERS.some((m) => has(d, m)) || path.resolve(d) === from;
  const withManuals = chain.find((d) => has(d, "manuals") && looksLikeProject(d));
  if (withManuals) return withManuals;

  // 2) 默认数据目录：全局安装统一放 CANONICAL_DATA_DIR（不跟安装路径走）；
  //    项目内安装放在项目的 skills 旁边。不用选工作目录，也不受更新影响
  //    （更新只替换 skill 自己那个目录，不碰数据目录）。
  const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const dataDir = defaultDataDir(skillDir);
  if (dataDir) return dataDir;

  // 3) 兜底：git 仓库 / node 项目 优先于「全局装过 skill 的主目录」
  //    （原来先认 skill 安装目录，会把随便一个项目的手册写回主目录）
  const withMarker = chain.find((d) => MARKERS.some((m) => has(d, m)));
  if (withMarker) return withMarker;
  const withSkill = chain.find((d) => SKILL_MARKERS.some((m) => has(d, m)));
  if (withSkill) return withSkill;
  return from;
}

export function parseFrontmatter(text) {
  const meta = {};
  const src = String(text).replace(/^\uFEFF/, "");
  const m = /^---\r?\n([\s\S]*?)\r?\n---[ \t]*(?:\r?\n|$)/.exec(src);
  if (!m) return { meta, body: src };
  for (const raw of m[1].split(/\r?\n/)) {
    const line = raw.trim();
    if (!line || line.startsWith("#")) continue;
    const i = line.indexOf(":");
    if (i < 0) continue;
    const key = line.slice(0, i).trim();
    const val = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
    meta[key] = val;
  }
  return { meta, body: src.slice(m[0].length) };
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
export const SIGNALS_FILE = "agent-playbook-signals.jsonl";

/** 手册使用信号（一行一条 JSON）：缺什么、哪里错、有没有更好方法。 */
export function signalsPath(root) {
  return path.join(root, SIGNALS_FILE);
}

export function readSignals(root) {
  const file = signalsPath(root);
  if (!fs.existsSync(file)) return [];
  const out = [];
  for (const line of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
    const s = line.trim();
    if (!s) continue;
    try {
      const o = JSON.parse(s);
      if (o && o.manual && o.signal) out.push(o);
    } catch {
      // 坏行跳过，不让日志弄坏整个系统
    }
  }
  return out;
}

/** 每本手册当前累计多少条**未处理**信号（按条 resolve 后减少；不再按 mtime 自动失效）。 */
export function pendingSignals(signals, books) {
  const names = new Set(books.map((b) => b.name).filter(Boolean));
  const counts = new Map();
  for (const s of signals) {
    if (!names.has(s.manual)) continue;
    counts.set(s.manual, (counts.get(s.manual) || 0) + 1);
  }
  return counts;
}

/** 读某个目录下全部手册。只看这个目录，绝不扫全局 skills。relBase 决定 rel 相对谁。 */
export function readManualsFrom(dir, relBase = dir, { skipTopLevelFiles = false } = {}) {
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (d, depth) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full, depth + 1);
      else if (entry.name === MANUAL_FILE || entry.name === LEGACY_MANUAL_FILE) {
        if (skipTopLevelFiles && depth === 0) continue;
        const rel = path.relative(relBase, full).split(path.sep).join("/");
        let text;
        try {
          text = fs.readFileSync(full, "utf8").replace(/^\uFEFF/, "");
        } catch (err) {
          out.push({ file: full, rel, name: "", description: "", title: entry.name, body: "", mtime: new Date(0), error: err.message });
          continue;
        }
        const { meta, body } = parseFrontmatter(text);
        out.push({
          file: full,
          rel,
          format: entry.name === MANUAL_FILE ? "manual" : "legacy",
          name: meta.name || "",
          description: meta.description || "",
          updated: meta.updated || "",
          title: firstHeading(body) || path.basename(path.dirname(full)),
          body,
          mtime: fs.statSync(full).mtime,
        });
      }
    }
  };
  walk(dir, 0);
  return out.sort((a, b) => a.rel.localeCompare(b.rel));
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
  // 不再写死 agent 名单，装到 .windsurf/.qwen/.roo/.kiro/.trae 等新分发器也不会把手册写进随机项目。
  if (path.dirname(agentHome) === HOME_DIR && owner.startsWith(".")) return CANONICAL_DATA_DIR;

  // 项目内安装（<项目>/.claude/skills/agent-playbook）：数据跟项目走（skillsRoot 旁）。
  const isAgentSkillsDir = /^(\.claude|\.agents|\.opencode|\.cursor|\.codex|opencode|claude)$/i.test(owner);
  return isAgentSkillsDir ? path.join(skillsRoot, "agent-playbook-data") : "";
}

/**
 * 共享书库目录：环境变量优先；否则用 skill 自己内部的 library/，
 * 但只在「这个 skill 真的属于当前这套手册」时才算数——
 * 默认数据目录模式（全局安装），或 skill 就装在当前项目里（项目级安装）。
 * 别人的项目里跑本仓库的脚本时不会误挂。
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

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

export const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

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

  // 2) 默认数据目录：装在哪个 agent 的 skills 目录，手册就放在它旁边的
  //    agent-playbook-data/。不用选工作目录，也不受 npx skills update 影响
  //    （更新只清 skill 自己那个目录，不碰旁边的数据目录）。
  const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
  const skillsRoot = path.dirname(skillDir);
  const owner = path.basename(path.dirname(skillsRoot));
  const isAgentSkillsDir = /^(\.claude|\.agents|\.opencode|\.cursor|opencode|claude)$/i.test(owner);
  const dataDir = path.join(skillsRoot, "agent-playbook-data");
  if (isAgentSkillsDir) return dataDir;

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

/** 读 manuals/ 下全部手册。只看这个目录，绝不扫全局 skills。 */
export function readManuals(root) {
  const dir = path.join(root, "manuals");
  const out = [];
  if (!fs.existsSync(dir)) return out;
  const walk = (d) => {
    for (const entry of fs.readdirSync(d, { withFileTypes: true })) {
      if (entry.name === "node_modules" || entry.name.startsWith(".")) continue;
      const full = path.join(d, entry.name);
      if (entry.isDirectory()) walk(full);
      else if (entry.name === "SKILL.md") {
        const rel = path.relative(root, full).split(path.sep).join("/");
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
          name: meta.name || "",
          description: meta.description || "",
          title: firstHeading(body) || path.basename(path.dirname(full)),
          body,
          mtime: fs.statSync(full).mtime,
        });
      }
    }
  };
  walk(dir);
  return out.sort((a, b) => a.rel.localeCompare(b.rel));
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

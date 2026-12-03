import fs from "node:fs";
import path from "node:path";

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

  // 1) 最近的有 manuals/ 的目录——最强的"这就是手册项目"信号
  //    （子目录里嵌套了别的 .git 时，也不会抢走父项目的根）
  const withManuals = chain.find((d) => has(d, "manuals"));
  if (withManuals) return withManuals;

  // 2) 最近装了本 skill 的目录
  const withSkill = chain.find((d) => SKILL_MARKERS.some((m) => has(d, m)));
  if (withSkill) return withSkill;

  // 3) 最近的 git 仓库 / node 项目
  const withMarker = chain.find((d) => MARKERS.some((m) => has(d, m)));
  if (withMarker) return withMarker;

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

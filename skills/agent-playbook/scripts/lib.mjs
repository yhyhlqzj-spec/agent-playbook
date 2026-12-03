import fs from "node:fs";
import path from "node:path";

export const NAME_RE = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/** 找项目根：优先环境变量，其次向上找含 manuals/ 或 .git 的目录。 */
export function resolveRoot(start = process.cwd()) {
  if (process.env.AGENT_PLAYBOOK_ROOT) return path.resolve(process.env.AGENT_PLAYBOOK_ROOT);
  let dir = path.resolve(start);
  for (;;) {
    if (fs.existsSync(path.join(dir, "manuals")) || fs.existsSync(path.join(dir, ".git"))) return dir;
    const up = path.dirname(dir);
    if (up === dir) return path.resolve(start);
    dir = up;
  }
}

export function parseFrontmatter(text) {
  const meta = {};
  let body = text;
  if (text.startsWith("---")) {
    const parts = text.split("---");
    if (parts.length >= 3) {
      for (const raw of parts[1].split(/\r?\n/)) {
        const line = raw.trim();
        if (!line || line.startsWith("#")) continue;
        const i = line.indexOf(":");
        if (i < 0) continue;
        const key = line.slice(0, i).trim();
        const val = line.slice(i + 1).trim().replace(/^["']|["']$/g, "");
        meta[key] = val;
      }
      body = parts.slice(2).join("---");
    }
  }
  return { meta, body };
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
        const text = fs.readFileSync(full, "utf8");
        const { meta, body } = parseFrontmatter(text);
        out.push({
          file: full,
          rel: path.relative(root, full).split(path.sep).join("/"),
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

/** 正文里写成 `xxx/yyy.md`、`../a/SKILL.md` 的相对路径引用 */
export const REF_RE = /`([^`\n]*[/\\][^`\n]*\.(?:md|mjs|js|json|html|txt|ya?ml))`/g;

export function toPosix(p) {
  return p.split(path.sep).join("/");
}

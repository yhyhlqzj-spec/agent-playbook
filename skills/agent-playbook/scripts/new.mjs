#!/usr/bin/env node
/**
 * 建一本新手册：manuals/<场景名>/<id>.md（文件名 = frontmatter name）
 *
 *   node scripts/new.mjs 视频剪辑 --id jian-ji-chu-pian [--type 整包手册] [--exp]（--exp：主手册已在时单补武器库）
 *
 * --type 选手册类型（也就是选模板）：基础功能手册（默认；单项能力 → templates/MANUAL.basic.template.md）
 *   或 整包手册（一条龙 · 阶段地图 → templates/MANUAL.bundle.template.md）；可简写 基础功能 / 整包。
 * --id 是可选的英文标识（小写字母/数字/连字符）。不传就尽量从目录名猜；
 * 目录名是纯中文时，会生成一个占位 id 并提醒你改掉。
 * 建主手册时默认一起建武器库骨架 <id>-exp.md（kind: experience，parent: <id>），
 * 每本作业手册都带一本（没内容写「暂无」）。主手册已存在时加 --exp 可单补武器库。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { NAME_RE, resolveRoot, toPosix } from "./lib.mjs";

const args = process.argv.slice(2);
const idFlag = args.indexOf("--id");
const idArg = idFlag >= 0 ? args.splice(idFlag, 2)[1] : "";
const typeFlag = args.indexOf("--type");
const typeGiven = typeFlag >= 0;
const typeArg = typeGiven ? (args.splice(typeFlag, 2)[1] || "") : "";
const expFlag = args.indexOf("--exp");
const withExp = expFlag >= 0;
if (withExp) args.splice(expFlag, 1);
const title = args.join(" ").trim();

const TYPE_TEMPLATES = {
  "基础功能手册": "MANUAL.basic.template.md",
  "基础功能": "MANUAL.basic.template.md",
  "整包手册": "MANUAL.bundle.template.md",
  "整包": "MANUAL.bundle.template.md",
};
const typeKey = (typeArg || "基础功能手册").trim();
if (typeGiven && !typeArg.trim()) {
  console.error("--type 后面缺值（只能是 基础功能手册 / 整包手册，可简写 基础功能 / 整包）");
  process.exit(1);
}
if (!Object.prototype.hasOwnProperty.call(TYPE_TEMPLATES, typeKey)) {
  console.error(`--type 不认识：${typeArg}（只能是 基础功能手册 / 整包手册，可简写 基础功能 / 整包）`);
  process.exit(1);
}
const manualType = typeKey.startsWith("整包") ? "整包手册" : "基础功能手册";

if (!title) {
  console.error("用法：node scripts/new.mjs <场景名> [--id <英文id>] [--type 基础功能手册|整包手册] [--exp]（默认连同武器库一起建；--exp：主手册已在时单补武器库）");
  process.exit(1);
}

// 场景名只当目录名用：不许带路径分隔符，不许 . / .. 开头（防写到 manuals/ 外面）
if (/[\\/]/.test(title) || title === "." || title === ".." || /^\./.test(title)) {
  console.error(`场景名不能带路径分隔符或以点开头：${title}`);
  process.exit(1);
}

const root = resolveRoot();

// 先定 id、再定文件名：手册文件用 <id>.md（文件名 = frontmatter name，检索友好）
let id = (idArg || "").toLowerCase();
if (!id) {
  const guessed = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "");
  id = guessed || "";
}
if (!id) {
  id = `todo-${Date.now().toString(36).slice(-4)}`;
  console.warn(`[!] 目录名是中文，生成了占位 name：${id}。请把它改成有意义的英文 id（小写字母/数字/连字符）。`);
}
if (!NAME_RE.test(id)) {
  console.error(`id 不合法：${id}（只能小写字母/数字/连字符，如 jian-ji-chu-pian）`);
  process.exit(1);
}

const dir = path.join(root, "manuals", title);
const file = path.join(dir, `${id}.md`);
const legacyFile = path.join(dir, "MANUAL.md");

const mainExists = fs.existsSync(file) || fs.existsSync(legacyFile);
if (mainExists && !withExp) {
  const existing = fs.existsSync(file) ? file : legacyFile;
  console.error(`已经存在：${toPosix(path.relative(root, existing))}（要改就直接改它，不要覆盖）`);
  process.exit(1);
}

const tplDir = path.join(path.dirname(fileURLToPath(import.meta.url)), "..", "templates");
const tpl = fs.readFileSync(path.join(tplDir, TYPE_TEMPLATES[typeKey]), "utf8");
const content = tpl.replaceAll("{{name}}", id).replaceAll("{{title}}", title);

const expFile = path.join(dir, `${id}-exp.md`);
if (withExp && fs.existsSync(expFile)) {
  console.error(`已经存在：${toPosix(path.relative(root, expFile))}（要改就直接改它，不要覆盖）`);
  process.exit(1);
}

try {
  fs.mkdirSync(dir, { recursive: true });
  if (mainExists) {
    console.log(`主手册已存在，保留不动：${toPosix(path.relative(root, file))}`);
  } else {
    fs.writeFileSync(file, content, "utf8");
    console.log(`已建：${toPosix(path.relative(root, file))}（${manualType}）`);
  }
  if (!fs.existsSync(expFile)) {
    const expTpl = fs.readFileSync(path.join(tplDir, "EXPERIENCE.template.md"), "utf8");
    const expContent = expTpl.replaceAll("{{parent}}", id).replaceAll("{{title}}", title);
    fs.writeFileSync(expFile, expContent, "utf8");
    console.log(`已建武器库骨架：${toPosix(path.relative(root, expFile))}`);
  }
} catch (err) {
  console.error(`建不了 ${toPosix(path.relative(root, dir))}：${String(err.message).split("\n")[0]}`);
  console.error("常见原因：目录只读、文件被占用、没有写权限。");
  process.exit(1);
}

console.log("下一步：把 frontmatter 的 description 和正文各节填实（尤其是每一步交付什么），然后跑：");

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
let finishCmd = toPosix(path.relative(process.cwd(), path.join(scriptDir, "finish.mjs")));
if (!/^[\w./-]+$/.test(finishCmd)) finishCmd = `"${finishCmd}"`;
console.log(`  node ${finishCmd}`);

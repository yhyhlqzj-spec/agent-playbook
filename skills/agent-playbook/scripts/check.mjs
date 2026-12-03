#!/usr/bin/env node
/**
 * 自检：跑一遍就知道手册库是否健康。
 *
 *   node scripts/check.mjs          只检查
 *   node scripts/check.mjs --fix    顺手把能修的修掉（重建看板）
 *
 * 退出码 0 = 正常，1 = 有需要处理的问题。
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { NAME_RE, REF_RE, readManuals, resolveRoot, toPosix } from "./lib.mjs";

const root = resolveRoot();
const fix = process.argv.includes("--fix");
const problems = [];
const notes = [];

const manualsDir = path.join(root, "manuals");
const books = readManuals(root);

if (!fs.existsSync(manualsDir)) {
  notes.push("还没有 manuals/ 目录，用 `node scripts/new.mjs <场景名> --id <英文id>` 建第一本");
} else if (books.length === 0) {
  notes.push("manuals/ 里还没有手册");
}

const seen = new Map();
for (const book of books) {
  const { rel, name, description, body, mtime } = book;

  if (!name) problems.push(`${rel}：frontmatter 缺 name`);
  else if (!NAME_RE.test(name)) problems.push(`${rel}：name 只能用小写字母/数字/连字符 → ${name}`);
  else if (seen.has(name)) problems.push(`${rel}：name 与 ${seen.get(name)} 重复 → ${name}`);
  else seen.set(name, rel);

  if (!description) problems.push(`${rel}：frontmatter 缺 description（agent 靠它决定要不要用这本）`);
  else if (description.includes("【") || /TODO/.test(description))
    problems.push(`${rel}：description 还是模板占位文字，没写"什么时候该用我"`);
  else if (description.length < 10) notes.push(`${rel}：description 太短，agent 可能匹配不上`);

  const missing = ["何时用", "前置条件", "步骤", "常见坑"].filter((s) => !body.includes(s));
  if (missing.length >= 2) notes.push(`${rel}：正文少了 ${missing.map((s) => `「${s}」`).join("")}（若是工具类手册可忽略）`);

  REF_RE.lastIndex = 0;
  let m;
  while ((m = REF_RE.exec(body))) {
    const ref = m[1].trim();
    if (!ref || /^(https?:)?\/\//.test(ref) || ref.startsWith("mailto:")) continue;
    const target = path.resolve(path.dirname(book.file), ref);
    if (!fs.existsSync(target)) problems.push(`${rel}：引用的文件不存在 → ${ref}`);
  }
  void mtime;
}

// 看板是否过期
const panel = path.join(root, "看板.html");
if (books.length > 0) {
  const newest = Math.max(...books.map((b) => b.mtime.getTime()));
  const panelTime = fs.existsSync(panel) ? fs.statSync(panel).mtime.getTime() : 0;
  if (!panelTime) {
    problems.push("看板.html 不存在");
    if (fix) {
      run("build.mjs");
      notes.push("已生成看板");
    }
  } else if (panelTime < newest) {
    problems.push("看板.html 比手册旧（忘了收尾回流？）");
    if (fix) {
      run("build.mjs");
      notes.push("已自动重建看板");
    }
  }
}

function run(script) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  execFileSync(process.execPath, [path.join(here, script)], { cwd: root, stdio: "inherit" });
}

const stamp = new Date().toLocaleString("zh-CN", { hour12: false });
console.log(`Agent Playbook 自检  ${stamp}`);
console.log(`项目：${toPosix(root)}`);
console.log(`手册：${books.length} 本`);
for (const p of problems) console.log(`  [!!] ${p}`);
for (const n of notes) console.log(`  [..] ${n}`);
if (problems.length === 0) console.log("  [OK] 结构、frontmatter、引用、看板均正常");
console.log("-".repeat(48));
console.log(`结论：${problems.length === 0 ? "正常" : `有 ${problems.length} 处需要处理`}`);

process.exit(problems.length === 0 ? 0 : 1);

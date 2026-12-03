#!/usr/bin/env node
/**
 * 生成单文件看板 看板.html。
 *
 * 只扫本项目的 manuals/ —— 不会混进全局 skills 或任何外部目录。
 *
 *   node scripts/build.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { readManuals, resolveRoot, toPosix } from "./lib.mjs";

const root = resolveRoot();
const all = readManuals(root);
const broken = all.filter((b) => b.error);
const books = all.filter((b) => !b.error);
const out = path.join(root, "看板.html");

const esc = (s) =>
  String(s ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");

const fmtTime = (d) => {
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

const item = (b) => `<div class="item">
<div class="meta"><span class="tag">手册</span><span>${esc(b.name)}</span><span>${fmtTime(b.mtime)}</span><span><code>${esc(toPosix(path.relative(root, b.file)))}</code></span></div>
<div class="title">${esc(b.title)}</div>
<div class="desc">${esc(b.description)}</div>
<details><summary>展开原文</summary><pre>${esc(b.body.trim())}</pre></details>
</div>`;

const body = books.length
  ? books.map(item).join("\n")
  : '<div class="empty">还没有手册。用 <code>node scripts/new.mjs &lt;场景名&gt; --id &lt;英文id&gt;</code> 建一本，再跑 <code>node scripts/build.mjs</code>。</div>';

const htmlDoc = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agent Playbook · 看板</title>
<style>
:root{--bg:#0f1216;--card:#171b21;--line:#262c35;--ink:#e8eaed;--dim:#98a2ad;--acc:#4f9cf9}
*{box-sizing:border-box}
body{margin:0;background:var(--bg);color:var(--ink);font:15px/1.65 -apple-system,"Segoe UI","Microsoft YaHei",sans-serif}
.wrap{max-width:1000px;margin:0 auto;padding:32px 20px 80px}
h1{font-size:22px;margin:0 0 6px}
.sub{color:var(--dim);font-size:13px;margin-bottom:26px}
.item{background:var(--card);border:1px solid var(--line);border-left:3px solid var(--acc);border-radius:10px;padding:16px 18px;margin-bottom:12px}
.meta{color:var(--dim);font-size:12px;display:flex;gap:10px;flex-wrap:wrap;margin-bottom:6px}
.tag{background:#1e242c;border:1px solid var(--line);border-radius:99px;padding:1px 9px;font-size:11px}
.title{font-weight:600;font-size:16px;margin:0 0 4px}
.desc{color:#c8d0d8;font-size:14px}
details{margin-top:10px} summary{cursor:pointer;color:var(--acc);font-size:13px}
pre{white-space:pre-wrap;word-break:break-word;background:#0c0f13;border:1px solid var(--line);border-radius:8px;padding:14px;font:13px/1.6 ui-monospace,Consolas,monospace;margin:10px 0 0;max-height:520px;overflow:auto}
.empty{color:var(--dim);padding:40px;text-align:center}
code{background:#0c0f13;border-radius:4px;padding:1px 5px;font-family:ui-monospace,Consolas,monospace;font-size:12px}
</style></head><body><div class="wrap">
<h1>Agent Playbook · 看板</h1>
<div class="sub">只显示自建手册，共 ${books.length} 本 ｜ 生成于 ${fmtTime(new Date())} ｜ 改完手册跑 <code>finish.mjs</code> 即更新</div>
${body}
</div></body></html>
`;

try {
  fs.writeFileSync(out, htmlDoc, "utf8");
} catch (err) {
  console.error(`写不了 ${toPosix(path.relative(root, out))}：${String(err.message).split("\n")[0]}`);
  console.error("常见原因：文件被浏览器/编辑器占用，或目录只读。");
  process.exit(1);
}
console.log(`已生成看板：${toPosix(path.relative(root, out))}（${books.length} 本手册）`);
if (broken.length) console.log(`[!] ${broken.length} 本读不出来，未上板：${broken.map((b) => b.rel).join("、")}`);

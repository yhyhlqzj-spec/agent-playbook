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

const item = (b) => {
  const hay = esc([b.name, b.title, b.description, b.body.slice(0, 6000)].join(" "));
  const rel = esc(toPosix(path.relative(root, b.file)));
  return `<article class="sheet" data-hay="${hay}">
<div class="sheet-meta"><span class="mono">${rel}</span><time>${fmtTime(b.mtime)}</time></div>
<h2>${esc(b.title)}</h2>
<p class="desc">${esc(b.description)}</p>
<div class="sheet-foot"><span class="mono id">${esc(b.name)}</span><details><summary>展开原文</summary><pre>${esc(b.body.trim())}</pre></details></div>
</article>`;
};

const body = books.length
  ? books.map(item).join("\n")
  : '<div class="empty"><h2>手册架还是空的</h2><p>用 <code>node scripts/new.mjs &lt;场景名&gt; --id &lt;英文id&gt;</code> 建第一本，再跑 <code>node scripts/build.mjs</code>。</p></div>';

const htmlDoc = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agent Playbook · 手册架</title>
<style>
:root{--paper:#f3f5f4;--sheet:#fbfcfb;--ink:#14242f;--muted:#5b6e76;--line:#d3dcd9;--accent:#1d5b86;--seal:#a8612f}
*{box-sizing:border-box}
body{margin:0;color:var(--ink);font:15px/1.65 "Avenir Next","Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
background-color:var(--paper);background-image:linear-gradient(rgba(29,91,134,.045) 1px,transparent 1px),linear-gradient(90deg,rgba(29,91,134,.045) 1px,transparent 1px);background-size:28px 28px}
.wrap{max-width:940px;margin:0 auto;padding:0 22px 90px}
.masthead{padding:44px 0 22px;border-bottom:2px solid var(--ink)}
.crumb{font-size:12px;color:var(--muted)}
h1{font-size:46px;line-height:1.05;letter-spacing:-.035em;font-weight:680;margin:12px 0 16px}
h1:after{content:"";display:block;width:58px;height:5px;background:var(--seal);margin-top:14px}
.lede{color:var(--muted);font-size:13px;margin:0 0 18px}
.searchbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:6px}
.searchbar input{width:min(360px,100%);padding:9px 12px;border:1px solid var(--line);border-radius:3px;background:var(--sheet);color:var(--ink);font:inherit;font-size:14px}
.searchbar input:focus-visible,.sheet summary:focus-visible{outline:2px solid var(--accent);outline-offset:2px}
.count{font-size:12px;color:var(--muted)}
.mono{font-family:ui-monospace,"SFMono-Regular",Consolas,monospace;font-size:11px}
.sheet{position:relative;background:var(--sheet);border:1px solid var(--line);border-left:4px solid var(--accent);padding:18px 22px 16px;margin:14px 0}
.sheet[hidden]{display:none}
.sheet:hover{border-left-color:var(--seal)}
.sheet-meta{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;color:var(--muted)}
.sheet h2{font-size:19px;letter-spacing:-.01em;margin:9px 0 5px}
.desc{margin:0;color:#334750;font-size:14px;max-width:72ch}
.sheet-foot{display:flex;align-items:baseline;gap:16px;flex-wrap:wrap;border-top:1px dashed var(--line);margin-top:14px;padding-top:10px}
.id{color:var(--accent)}
details{flex:1 1 100%} summary{cursor:pointer;color:var(--accent);font-size:13px;font-weight:600}
pre{white-space:pre-wrap;word-break:break-word;background:#f7f9f8;border:1px solid var(--line);border-radius:3px;padding:14px;font:12.5px/1.65 ui-monospace,Consolas,monospace;margin:10px 0 2px;max-height:480px;overflow:auto}
code{font-family:ui-monospace,Consolas,monospace;font-size:12px;background:#e9eeec;border-radius:3px;padding:1px 5px}
.empty{border:1px dashed var(--line);padding:36px;text-align:center;color:var(--muted)}
.empty h2{margin:0 0 6px;color:var(--ink)}
@media(max-width:600px){.masthead{padding-top:28px}h1{font-size:36px}.sheet{padding:16px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head><body><div class="wrap">
<header class="masthead">
<div class="crumb">Agent Playbook / 本地手册库</div>
<h1>手册架</h1>
<p class="lede">只显示自建手册，共 ${books.length} 本 ｜ 生成于 ${fmtTime(new Date())} ｜ 改完手册跑 <code>finish.mjs</code> 即更新</p>
<div class="searchbar"><input id="q" type="search" placeholder="搜手册：名称、说明、正文（按 / 聚焦）" aria-label="搜索手册"><span class="count" id="count"></span></div>
</header>
<main>
${body}
</main>
</div>
<script>
(function(){var q=document.getElementById('q'),all=[].slice.call(document.querySelectorAll('.sheet')),out=document.getElementById('count');function f(){var v=q.value.trim().toLowerCase(),n=0;all.forEach(function(s){var hit=!v||s.getAttribute('data-hay').indexOf(v)>=0;s.hidden=!hit;if(hit)n++;});out.textContent=n+' / '+all.length+' 本';}q.addEventListener('input',f);document.addEventListener('keydown',function(e){if((e.key==='/'||e.key==='／')&&document.activeElement!==q){e.preventDefault();q.focus();}});f();})();
</script>
</body></html>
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

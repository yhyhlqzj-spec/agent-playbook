#!/usr/bin/env node
/**
 * 生成单文件看板 看板.html。
 *
 * 扫两处：本项目的 manuals/（私有手册）+ 共享手册库（默认数据目录模式下，
 * skill 旁边的 agent-playbook-library；或用 AGENT_PLAYBOOK_LIBRARY 指定）。
 *
 *   node scripts/build.mjs
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot, toPosix } from "./lib.mjs";

const root = resolveRoot();
const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libDir = resolveLibraryDir(skillDir, root);

const privAll = readManuals(root);
const sharedAll = libDir ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }) : [];
const broken = [...privAll, ...sharedAll].filter((b) => b.error);
const priv = privAll.filter((b) => !b.error);
const shared = sharedAll.filter((b) => !b.error);
const out = path.join(root, "看板.html");

const privNames = new Set(priv.map((b) => b.name).filter(Boolean));
const sharedNames = new Set(shared.map((b) => b.name).filter(Boolean));
const dupNames = new Set([...privNames].filter((n) => sharedNames.has(n)));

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

const item = (b, source) => {
  const hay = esc([b.name, b.title, b.description, b.body.slice(0, 6000)].join(" "));
  const rel = esc(toPosix(path.relative(root, b.file)));
  const dup = dupNames.has(b.name) ? `<span class="dup">有同名副本</span>` : "";
  const updated = source === "共享" && b.updated ? `<span class="mono">更新于 ${esc(b.updated)}</span>` : "";
  return `<article class="sheet" data-hay="${hay}">
<div class="sheet-meta"><span class="tag">${source}</span><span class="mono">${rel}</span>${updated}<time>${fmtTime(b.mtime)}</time></div>
<h2>${esc(b.title)}</h2>
<p class="desc">${esc(b.description)}</p>
<div class="sheet-foot"><span class="mono id">${esc(b.name)}</span>${dup}<details><summary>展开原文</summary><pre>${esc(b.body.trim())}</pre></details></div>
</article>`;
};

const group = (title, note, books, source) =>
  `<section class="group"><h2 class="group-title">${title}<span class="count">${books.length} 本</span></h2>
<p class="group-note">${note}</p>
${books.length ? books.map((b) => item(b, source)).join("\n") : `<p class="hint">这一层还没有手册。</p>`}
</section>`;

const total = priv.length + shared.length;
const body = total
  ? group("私有手册", "你自己的手册，本机保存，随便改。", priv, "私有") +
    "\n" +
    group("共享手册库", "审核过的公共手册，本地只读；想改就复制到私有手册再改。", shared, "共享")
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
.group{margin-top:26px}
.group-title{font-size:20px;letter-spacing:-.01em;margin:0 0 4px;display:flex;align-items:baseline;gap:10px}
.group-note{color:var(--muted);font-size:12.5px;margin:0 0 6px}
.hint{color:var(--muted);font-size:13px;border:1px dashed var(--line);padding:14px 16px;margin:10px 0}
.sheet{position:relative;background:var(--sheet);border:1px solid var(--line);border-left:4px solid var(--accent);padding:18px 22px 16px;margin:14px 0}
.sheet[hidden]{display:none}
.sheet:hover{border-left-color:var(--seal)}
.sheet-meta{display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;color:var(--muted);align-items:center}
.tag{background:#e9eeec;border:1px solid var(--line);border-radius:99px;padding:1px 9px;font-size:11px;color:var(--ink)}
.dup{background:#f6e7dc;border:1px solid #e2c3ad;color:#8a4a1f;border-radius:3px;padding:1px 7px;font-size:11px}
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
<div class="crumb">Agent Playbook / 手册架</div>
<h1>手册架</h1>
<p class="lede">私有 ${priv.length} 本 · 共享 ${shared.length} 本${libDir ? `（共享库：${esc(toPosix(libDir))}）` : "（未挂共享库）"} ｜ 生成于 ${fmtTime(new Date())} ｜ 改完手册跑 <code>finish.mjs</code> 即更新</p>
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
console.log(`已生成看板：${toPosix(path.relative(root, out))}（私有 ${priv.length} 本 · 共享 ${shared.length} 本）`);
if (dupNames.size) console.log(`[..] 私有与共享有同名手册：${[...dupNames].join("、")}（用私有那本，共享版作参考）`);
if (broken.length) console.log(`[!] ${broken.length} 本读不出来，未上板：${broken.map((b) => b.rel).join("、")}`);

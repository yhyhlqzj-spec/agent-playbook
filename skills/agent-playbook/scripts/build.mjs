#!/usr/bin/env node
/**
 * 生成单文件看板 看板.html。
 *
 * 扫两处：本项目的 manuals/（私有手册）+ 共享手册库（skill 旁边的
 * agent-playbook-library；或用 AGENT_PLAYBOOK_LIBRARY 指定）。
 *
 *   node scripts/build.mjs
 *
 * 视觉：iOS 26 「液态玻璃」风——半透明毛玻璃卡片、大圆角、细高光、浅/深色自适应。
 * 纯内联 CSS/JS，单文件离线可开，不依赖任何外链。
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
:root{
  --bg:#eceff5; --ink:#0b0f17; --muted:#5b6577; --hair:rgba(255,255,255,.6);
  --glass:rgba(255,255,255,.58); --glass-strong:rgba(255,255,255,.8); --field:rgba(255,255,255,.7);
  --accent:#0a84ff; --seal:#ff9f0a; --dup-bg:rgba(255,159,10,.16); --dup-ink:#8a4a00;
  --shadow:0 18px 40px rgba(18,28,48,.10),0 2px 6px rgba(18,28,48,.06);
  --radius:24px;
}
@media (prefers-color-scheme:dark){
  :root{
    --bg:#0a0c11; --ink:#f3f6fb; --muted:#98a2b3; --hair:rgba(255,255,255,.10);
    --glass:rgba(32,36,46,.58); --glass-strong:rgba(42,47,60,.8); --field:rgba(38,43,54,.7);
    --accent:#4aa3ff; --seal:#ffb340; --dup-bg:rgba(255,179,64,.18); --dup-ink:#ffd08a;
    --shadow:0 20px 44px rgba(0,0,0,.5),0 2px 6px rgba(0,0,0,.4);
  }
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;color:var(--ink);
  font:15px/1.6 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  background:
    radial-gradient(1100px 620px at 8% -12%, rgba(10,132,255,.16), transparent 62%),
    radial-gradient(900px 520px at 108% -4%, rgba(255,159,10,.14), transparent 58%),
    radial-gradient(900px 700px at 50% 120%, rgba(48,209,88,.08), transparent 60%),
    var(--bg);
  background-attachment:fixed}
.wrap{max-width:940px;margin:0 auto;padding:0 20px 96px}
.masthead{padding:52px 4px 20px}
.crumb{font-size:12px;letter-spacing:.04em;color:var(--muted)}
h1{font-size:40px;line-height:1.06;letter-spacing:-.03em;font-weight:700;margin:8px 0 12px}
.lede{color:var(--muted);font-size:13px;margin:0 0 18px}
.searchbar{display:flex;align-items:center;gap:12px;flex-wrap:wrap;margin-bottom:4px}
.searchbar input{width:min(380px,100%);padding:11px 16px;border:1px solid var(--hair);border-radius:999px;
  background:var(--field);color:var(--ink);font:inherit;font-size:14px;
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  box-shadow:0 6px 18px rgba(18,28,48,.08)}
.searchbar input::placeholder{color:var(--muted)}
.searchbar input:focus-visible,.sheet summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.count{font-size:12px;color:var(--muted)}
.mono{font-family:ui-monospace,"SF Mono",SFMono-Regular,Consolas,monospace;font-size:11px}
.group{margin-top:30px}
.group-title{font-size:13px;font-weight:600;letter-spacing:.06em;text-transform:uppercase;color:var(--muted);
  margin:0 0 4px;display:flex;align-items:baseline;gap:10px}
.group-title .count{text-transform:none;letter-spacing:0}
.group-note{color:var(--muted);font-size:12.5px;margin:0 0 8px}
.hint{color:var(--muted);font-size:13px;border:1px solid var(--hair);border-radius:var(--radius);
  background:var(--glass);padding:16px 18px;margin:10px 0}
.sheet{position:relative;overflow:hidden;margin:14px 0;padding:20px 22px 18px;border-radius:var(--radius);
  background:var(--glass);border:1px solid var(--hair);box-shadow:var(--shadow);
  backdrop-filter:saturate(180%) blur(26px);-webkit-backdrop-filter:saturate(180%) blur(26px);
  transition:transform .18s ease,box-shadow .18s ease}
.sheet::before{content:"";position:absolute;inset:0;border-radius:inherit;pointer-events:none;
  background:linear-gradient(180deg,rgba(255,255,255,.34),rgba(255,255,255,0) 38%)}
.sheet[hidden]{display:none}
.sheet:hover{transform:translateY(-1px)}
.sheet-meta{position:relative;display:flex;justify-content:space-between;gap:12px;flex-wrap:wrap;
  color:var(--muted);align-items:center}
.tag{background:var(--glass-strong);border:1px solid var(--hair);border-radius:999px;padding:2px 10px;
  font-size:11px;color:var(--ink)}
.dup{background:var(--dup-bg);color:var(--dup-ink);border-radius:999px;padding:2px 9px;font-size:11px}
.sheet h2{position:relative;font-size:20px;letter-spacing:-.015em;font-weight:650;margin:10px 0 6px}
.desc{position:relative;margin:0;color:var(--ink);opacity:.82;font-size:14px;max-width:74ch}
.sheet-foot{position:relative;display:flex;align-items:baseline;gap:14px;flex-wrap:wrap;
  border-top:1px solid var(--hair);margin-top:16px;padding-top:12px}
.id{color:var(--accent)}
details{flex:1 1 100%}
summary{cursor:pointer;color:var(--accent);font-size:13px;font-weight:600}
pre{white-space:pre-wrap;word-break:break-word;background:var(--glass-strong);border:1px solid var(--hair);
  border-radius:16px;padding:14px;font:12.5px/1.65 ui-monospace,"SF Mono",Consolas,monospace;
  margin:10px 0 2px;max-height:460px;overflow:auto}
code{font-family:ui-monospace,"SF Mono",Consolas,monospace;font-size:12px;background:var(--glass-strong);
  border-radius:6px;padding:1px 6px}
.empty{border:1px solid var(--hair);border-radius:var(--radius);background:var(--glass);
  padding:40px;text-align:center;color:var(--muted);box-shadow:var(--shadow)}
.empty h2{margin:0 0 6px;color:var(--ink);font-size:19px}
@media(max-width:600px){.masthead{padding-top:34px}h1{font-size:32px}.sheet{padding:17px 18px;border-radius:20px}}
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

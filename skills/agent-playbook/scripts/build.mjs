#!/usr/bin/env node
/**
 * 生成单文件看板 看板.html。
 *
 * 扫两处：本项目的 manuals/（私有手册）+ 技能内部 library/（共享书库；
 * 或用 AGENT_PLAYBOOK_LIBRARY 指定）。
 *
 *   node scripts/build.mjs
 *
 * 版式：文档目录式（不用卡片）——顶部一条「运行逻辑」说明，下面左右两栏
 * （左共享书库 / 右私有手册）；iOS 26 浅色玻璃质感（白底），纯内联 CSS/JS，
 * 单文件离线可开，不依赖任何外链。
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
const isExp = (b) => String(b.kind || "").toLowerCase() === "experience";
const priv = privAll.filter((b) => !b.error && !isExp(b));
const shared = sharedAll.filter((b) => !b.error && !isExp(b));
// 经验手册：作业手册的附属资源，并入主手册卡片内展示（不再单独一栏），也不混进上面两层的手册数
const exps = [
  ...privAll.filter((b) => !b.error && isExp(b)).map((b) => ({ ...b, source: "私有" })),
  ...sharedAll.filter((b) => !b.error && isExp(b)).map((b) => ({ ...b, source: "共享" })),
];
// 按 parent（主手册 id）归组，供主手册卡片内展示其附属经验目录
const expByParent = new Map();
for (const e of exps) {
  const k = String(e.parent || "").toLowerCase();
  if (!k) continue;
  if (!expByParent.has(k)) expByParent.set(k, []);
  expByParent.get(k).push(e);
}
// 从经验手册正文取章节标题（### 三级标题＝各「类型/通用」节），用于展示「目录」
const expHeadings = (e) => String(e.body || "").split("\n").filter((l) => /^###\s+/.test(l)).map((l) => l.replace(/^###\s+/, "").trim());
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

const row = (b, source) => {
  const hay = esc([b.name, b.title, b.description, b.body.slice(0, 6000)].join(" ")).toLowerCase();
  const rel = esc(source === "共享" && libDir ? b.rel : toPosix(path.relative(root, b.file)));
  const dup = dupNames.has(b.name) ? `<span class="dup">有同名副本</span>` : "";
  const legacy = b.format === "legacy" ? `<span class="legacy">旧格式 SKILL.md</span>` : "";
  const attached = expByParent.get(String(b.name || "").toLowerCase()) || [];
  const expBlock = attached.length
    ? `<div class="exp-attach"><details><summary>附属经验手册：${attached.map((e) => esc(e.title)).join("、")}（${attached.reduce((n, e) => n + expHeadings(e).length, 0)} 个类型节）</summary>${attached
        .map((e) => {
          const heads = expHeadings(e);
          const toc = heads.length ? heads.map((h) => `<span class="toc">${esc(h)}</span>`).join("") : '<span class="toc">（无二级标题）</span>';
          return `<div class="exp-item"><div class="exp-name">${esc(e.title)} <span class="mono">${esc(e.name)} · ${esc(e.source)}</span></div>
<div class="exp-toc">${toc}</div>
<pre>${esc((e.body || "").trim())}</pre></div>`;
        })
        .join("")}</details></div>`
    : "";
  const meta = [b.name, source === "共享" && b.updated ? `更新于 ${esc(b.updated)}` : ""].filter(Boolean).join(" · ");
  return `<article class="sheet" data-hay="${hay}">
<div class="row-top"><h3 class="row-title">${esc(b.title)}</h3><span class="row-meta mono">${esc(meta)}</span></div>
<p class="desc">${esc(b.description)}</p>
<div class="row-foot"><span class="mono path">${rel}</span>${legacy}${dup}<details><summary>展开原文</summary><pre>${esc(b.body.trim())}</pre></details></div>${expBlock}
</article>`;
};

const pane = (title, note, books, source, side) =>
  `<section class="pane pane-${side}">
<header class="pane-head"><h2>${title}</h2><span class="count">${books.length} 本</span></header>
<p class="pane-note">${note}</p>
${books.length ? `<div class="list">${books.map((b) => row(b, source)).join("\n")}</div>` : `<p class="hint">这一层还没有手册。</p>`}
</section>`;

const total = priv.length + shared.length;
// 未挂靠到任何主手册的经验手册（parent 缺失、或主手册不在板上）——兜底列出，别让它们从看板消失
const shownNames = new Set([...priv, ...shared].map((b) => String(b.name || "").toLowerCase()).filter(Boolean));
const orphanExps = exps.filter((e) => !shownNames.has(String(e.parent || "").toLowerCase()));
const orphanPane = orphanExps.length
  ? `<section class="runtime">
<h2>未挂靠的经验手册</h2>
<p class="runtime-note">这些经验手册的 parent 指向的作业手册不在板上（可能还没建、或名字对不上）。正常情况下它们会显示在各自作业手册卡片内，这里只是兜底提醒。</p>
<div class="list">${orphanExps.map((b) => row(b, b.source)).join("\n")}</div>
</section>`
  : "";
const body = total
  ? `<div class="panes">
${pane("共享书库", "随技能一起装，本地只读；想改就复制到私有手册再改。", shared, "共享", "shared")}
${pane("私有手册", "你自己的手册，本机保存，随便改。", priv, "私有", "private")}
</div>${orphanPane}`
  : '<div class="empty"><h2>手册架还是空的</h2><p>用 <code>node scripts/new.mjs &lt;场景名&gt; --id &lt;英文id&gt;</code> 建第一本，再跑 <code>node scripts/build.mjs</code>。</p></div>';

const htmlDoc = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agent Playbook · 手册架</title>
<style>
:root{
  --bg:#f5f5f7; --ink:#1d1d1f; --muted:#6e6e73; --hair:rgba(0,0,0,.08);
  --pane:rgba(255,255,255,.86); --field:rgba(255,255,255,.9); --tint:rgba(0,0,0,.035);
  --accent:#0071e3; --dup-bg:rgba(255,149,0,.14); --dup-ink:#8a4a00;
  --shadow:0 1px 2px rgba(0,0,0,.04),0 8px 24px rgba(0,0,0,.06);
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;color:var(--ink);
  font:14px/1.55 -apple-system,BlinkMacSystemFont,"SF Pro Text","Segoe UI","PingFang SC","Microsoft YaHei",sans-serif;
  background:
    radial-gradient(1000px 560px at 6% -10%, rgba(0,113,227,.07), transparent 62%),
    radial-gradient(860px 480px at 106% -6%, rgba(255,149,0,.06), transparent 58%),
    var(--bg);
  background-attachment:fixed}
.wrap{max-width:1120px;margin:0 auto;padding:0 20px 88px}
.masthead{padding:44px 4px 16px}
.crumb{font-size:11.5px;letter-spacing:.04em;color:var(--muted)}
h1{font-size:34px;line-height:1.06;letter-spacing:-.03em;font-weight:700;margin:6px 0 10px}
.lede{color:var(--muted);font-size:12.5px;margin:0 0 14px}
.searchbar{display:flex;align-items:center;gap:10px;flex-wrap:wrap;margin-bottom:2px}
.searchbar input{width:min(340px,100%);padding:9px 14px;border:1px solid var(--hair);border-radius:999px;
  background:var(--field);color:var(--ink);font:inherit;font-size:13px;box-shadow:0 1px 2px rgba(0,0,0,.04)}
.searchbar input::placeholder{color:var(--muted)}
.searchbar input:focus-visible,.sheet summary:focus-visible{outline:2px solid var(--accent);outline-offset:3px}
.count{font-size:11.5px;color:var(--muted)}
.mono{font-family:ui-monospace,"SF Mono",SFMono-Regular,Consolas,monospace;font-size:11px}
.panes{display:grid;grid-template-columns:1fr 1fr;gap:20px;align-items:start;margin-top:22px}
.pane{background:var(--pane);border:1px solid var(--hair);border-radius:20px;box-shadow:var(--shadow);
  backdrop-filter:saturate(180%) blur(20px);-webkit-backdrop-filter:saturate(180%) blur(20px);
  padding:6px 0 4px;overflow:hidden}
.pane-head{display:flex;align-items:baseline;gap:10px;padding:14px 20px 2px}
.pane-head h2{font-size:17px;font-weight:650;letter-spacing:-.01em;margin:0}
.pane-note{color:var(--muted);font-size:12px;margin:0;padding:0 20px 10px}
.list{border-top:1px solid var(--hair)}
.sheet{padding:13px 20px 12px;border-bottom:1px solid var(--hair)}
.sheet:last-child{border-bottom:0}
.sheet:hover{background:var(--tint)}
.sheet[hidden]{display:none}
.row-top{display:flex;align-items:baseline;justify-content:space-between;gap:12px;flex-wrap:wrap}
.row-title{font-size:15px;font-weight:620;letter-spacing:-.01em;margin:0}
.row-meta{color:var(--muted);white-space:nowrap}
.desc{margin:3px 0 0;color:var(--ink);opacity:.78;font-size:12.5px;
  display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.row-foot{display:flex;align-items:baseline;gap:10px;flex-wrap:wrap;margin-top:7px}
.path{color:var(--muted)}
.dup{background:var(--dup-bg);color:var(--dup-ink);border-radius:999px;padding:1px 8px;font-size:10.5px}
.legacy{background:rgba(0,0,0,.06);color:var(--muted);border-radius:999px;padding:1px 8px;font-size:10.5px}
.exp-attach{flex:1 1 100%;margin-top:8px;border-top:1px dashed var(--hair);padding-top:8px}
.exp-attach>details>summary{color:#0b57b7;font-weight:600;font-size:12px}
.exp-item{margin-top:10px}
.exp-name{font-size:12.5px;font-weight:600;margin:0 0 5px}
.exp-toc{display:flex;flex-wrap:wrap;gap:6px;margin:0 0 6px}
.exp-toc .toc{background:rgba(0,113,227,.08);color:#0b57b7;border-radius:999px;padding:1px 8px;font-size:10.5px}
.runtime{margin-top:22px;padding:16px 18px 14px;background:var(--pane);border:1px solid var(--hair);
  border-radius:20px;box-shadow:var(--shadow);backdrop-filter:saturate(180%) blur(20px);
  -webkit-backdrop-filter:saturate(180%) blur(20px)}
.runtime h2{font-size:16px;font-weight:650;letter-spacing:-.01em;margin:0 0 10px}
.runtime-flow{display:flex;gap:10px;flex-wrap:wrap;margin:0;padding:0;list-style:none}
.runtime-flow li{flex:1 1 190px;min-width:0;display:flex;gap:9px;align-items:flex-start;
  background:var(--field);border:1px solid var(--hair);border-radius:12px;padding:10px 12px}
.runtime-flow .n{flex:0 0 22px;height:22px;border-radius:50%;display:flex;align-items:center;justify-content:center;
  font-size:11.5px;font-weight:700;background:#eaf2fe;color:#0b57b7}
.runtime-flow b{display:block;font-size:12.5px;font-weight:650;margin:0 0 2px}
.runtime-flow em{font-style:normal;display:block;font-size:11.5px;line-height:1.5;color:var(--muted)}
.runtime-note{margin:10px 0 0;font-size:11.5px;line-height:1.55;color:var(--muted)}
details{flex:1 1 100%}
summary{cursor:pointer;color:var(--accent);font-size:12px;font-weight:600}
pre{white-space:pre-wrap;word-break:break-word;background:#f5f5f7;border:1px solid var(--hair);
  border-radius:12px;padding:12px;font:11.5px/1.6 ui-monospace,"SF Mono",Consolas,monospace;
  margin:8px 0 2px;max-height:320px;overflow:auto}
code{font-family:ui-monospace,"SF Mono",Consolas,monospace;font-size:11.5px;background:#f5f5f7;
  border-radius:6px;padding:1px 5px}
.hint{color:var(--muted);font-size:12.5px;padding:14px 20px 16px;margin:0}
.empty{border:1px solid var(--hair);border-radius:20px;background:var(--pane);box-shadow:var(--shadow);
  padding:34px;text-align:center;color:var(--muted);margin-top:22px}
.empty h2{margin:0 0 6px;color:var(--ink);font-size:17px}
@media(max-width:860px){.panes{grid-template-columns:1fr}}
@media(max-width:600px){.masthead{padding-top:30px}h1{font-size:28px}.sheet{padding:12px 16px}}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head><body><div class="wrap">
<header class="masthead">
<div class="crumb">Agent Playbook / 手册架</div>
<h1>手册架</h1>
<p class="lede">共享 ${shared.length} 本 · 私有 ${priv.length} 本${exps.length ? ` · 经验手册 ${exps.length} 本（已并入主手册卡片）` : ""}${libDir ? `（共享库：${esc(toPosix(libDir))}）` : "（未挂共享库）"} ｜ 生成于 ${fmtTime(new Date())} ｜ 改完手册跑 <code>finish.mjs</code> 即更新</p>
<div class="searchbar"><input id="q" type="search" placeholder="搜手册：名称、说明、正文（按 / 聚焦）" aria-label="搜索手册"><span class="count" id="count"></span></div>
</header>
<main>
<section class="runtime">
<h2>怎么用（对 AI 说这几句就行）</h2>
<ol class="runtime-flow">
<li><span class="n">1</span><div><b>照现成手册干活</b><em>「用 agent-playbook SKILL，按〈某某〉手册做。」</em></div></li>
<li><span class="n">2</span><div><b>用共享书库</b><em>「用 agent-playbook SKILL 共享书库里的〈某某〉。」</em></div></li>
<li><span class="n">3</span><div><b>改成自己的 + 整理进来</b><em>「把共享书库的〈某某〉复制到私有手册，再把最近工作回流整理进去。」</em></div></li>
<li><span class="n">4</span><div><b>把这次的活记成手册</b><em>「用 agent-playbook SKILL，把这阵子做的事记成手册（场景：___）。」</em></div></li>
<li><span class="n">5</span><div><b>不要某本了</b><em>「帮我删掉〈某某〉私有手册。」</em></div></li>
<li><span class="n">6</span><div><b>活干完、有新方法/经验</b><em>说「固化」或「收尾」——AI 整理回流、自检、更新看板。</em></div></li>
</ol>
<p class="runtime-note">它不替你干活、也不装工具：只把「这类活怎么做、怎么算做完」写成手册，让 AI 下次照着做、按验收判。共享只读，想改就复制到私有（同名用私有）；私有手册本机保存、不上传。</p>
</section>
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
console.log(`已生成看板：${toPosix(path.relative(root, out))}（共享 ${shared.length} 本 · 私有 ${priv.length} 本${exps.length ? ` · 经验手册 ${exps.length} 本（已并入主手册卡片）` : ""}）`);
if (dupNames.size) console.log(`[..] 私有与共享有同名手册：${[...dupNames].join("、")}（用私有那本，共享版作参考）`);
if (broken.length) console.log(`[!] ${broken.length} 本读不出来，未上板：${broken.map((b) => b.rel).join("、")}`);

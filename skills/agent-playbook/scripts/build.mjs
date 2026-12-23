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
// 武器库（kind: experience）：作业手册的附属资源，并入主手册卡片内展示（不再单独一栏），也不混进上面两层的手册数
// 按 name 去重：私有覆盖共享（与运行时 list.mjs 合并口径一致），别让同一本出现两次
const privExps = privAll.filter((b) => !b.error && isExp(b)).map((b) => ({ ...b, source: "私有" }));
const privExpNames = new Set(privExps.map((b) => String(b.name || "").toLowerCase()).filter(Boolean));
const sharedExps = sharedAll
  .filter((b) => !b.error && isExp(b))
  .filter((b) => !privExpNames.has(String(b.name || "").toLowerCase()))
  .map((b) => ({ ...b, source: "共享" }));
const exps = [...privExps, ...sharedExps];
// 按 parent（主手册 id）归组，供主手册卡片内展示其附属经验目录
const expByParent = new Map();
for (const e of exps) {
  const k = String(e.parent || "").toLowerCase();
  if (!k) continue;
  if (!expByParent.has(k)) expByParent.set(k, []);
  expByParent.get(k).push(e);
}
// 武器库正文按「### 类型节 / #### 预设」两层解析（渐进披露用），见下方 parseExpTree / renderExpBook。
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

// ── 武器库渐进披露：解析三层（手册 → ### 类型节 → #### 预设）+ 极简 markdown 渲染 ──

// 行内：转义后转 **粗体**、`代码`、[文字](链接)
const inlineMd = (s) =>
  esc(s)
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

// 把一段 markdown 文本渲染成安全 HTML（标题 / 段落 / 列表 / 表格 / 引用 / 粗体行 / 分隔线）。只够手册用。
const mdMini = (text) => {
  const lines = String(text || "").split("\n");
  const out = [];
  let list = null;
  let para = [];
  const flushPara = () => { if (para.length) { out.push(`<p>${inlineMd(para.join(" "))}</p>`); para = []; } };
  const flushList = () => { if (list) { out.push(`</${list}>`); list = null; } };
  const tableCells = (r) => r.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const isSep = (r) => {
    const cs = tableCells(r);
    return cs.length > 0 && cs.every((c) => /^:?-{2,}:?$/.test(c));
  };
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i].replace(/\s+$/, "");
    if (!line.trim()) { flushPara(); flushList(); continue; }
    let m;
    if (/^#{1,6}\s+/.test(line)) {
      flushPara(); flushList();
      const lv = line.match(/^#+/)[0].length;
      const tag = lv <= 2 ? "h3" : "h4";
      out.push(`<${tag} class="doc-h">${inlineMd(line.replace(/^#{1,6}\s+/, ""))}</${tag}>`);
      continue;
    }
    if (/^\|.*\|\s*$/.test(line)) {
      flushPara(); flushList();
      const rows = [];
      while (i < lines.length && /^\|.*\|\s*$/.test(lines[i].replace(/\s+$/, ""))) {
        rows.push(lines[i].replace(/\s+$/, ""));
        i++;
      }
      i--;
      const sepAt = rows.findIndex(isSep);
      let head = null;
      let body = rows;
      if (sepAt === 1) { head = tableCells(rows[0]); body = rows.slice(2); }
      else if (sepAt > 1) { body = rows.filter((_, k) => k !== sepAt); }
      const th = head ? `<thead><tr>${head.map((c) => `<th>${inlineMd(c)}</th>`).join("")}</tr></thead>` : "";
      const tb = body.length ? `<tbody>${body.map((r) => `<tr>${tableCells(r).map((c) => `<td>${inlineMd(c)}</td>`).join("")}</tr>`).join("")}</tbody>` : "";
      if (th || tb) out.push(`<div class="doc-table"><table>${th}${tb}</table></div>`);
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) { flushPara(); flushList(); out.push("<hr>"); continue; }
    if ((m = /^[-*+]\s+(.*)$/.exec(line))) {
      flushPara();
      if (list !== "ul") { flushList(); out.push("<ul>"); list = "ul"; }
      out.push(`<li>${inlineMd(m[1])}</li>`);
      continue;
    }
    if ((m = /^\d+[.)]\s+(.*)$/.exec(line))) {
      flushPara();
      if (list !== "ol") { flushList(); out.push("<ol>"); list = "ol"; }
      out.push(`<li>${inlineMd(m[1])}</li>`);
      continue;
    }
    if ((m = /^>\s?(.*)$/.exec(line))) {
      flushPara(); flushList();
      out.push(`<blockquote>${inlineMd(m[1])}</blockquote>`);
      continue;
    }
    if (/^\*\*[^*]+\*\*\s*$/.test(line.trim())) {
      flushPara(); flushList();
      out.push(`<p class="exp-sub">${inlineMd(line.trim())}</p>`);
      continue;
    }
    flushList();
    para.push(line.trim());
  }
  flushPara(); flushList();
  return out.join("");
};

// 把武器库正文拆成 { introLines, groups:[{label, sections:[{title, introLines, presets:[{title, bodyLines}]}]}] }
const parseExpTree = (body) => {
  const root = { introLines: [], groups: [] };
  let group = null;
  let sec = null;
  let pre = null;
  const ensureGroup = () => {
    if (!group) { group = { label: "", introLines: [], sections: [] }; root.groups.push(group); }
    return group;
  };
  for (const line of String(body || "").split(/\r?\n/)) {
    let m;
    if (/^##(?!#)\s+/.test(line)) {
      m = /^##\s+(.*)$/.exec(line);
      pre = null; sec = null;
      group = { label: m[1].trim(), introLines: [], sections: [] };
      root.groups.push(group);
      continue;
    }
    if (/^###(?!#)\s+/.test(line)) {
      m = /^###\s+(.*)$/.exec(line);
      pre = null;
      ensureGroup();
      sec = { title: m[1].trim(), introLines: [], presets: [] };
      group.sections.push(sec);
      continue;
    }
    if (/^####(?!#)\s+/.test(line)) {
      m = /^####\s+(.*)$/.exec(line);
      ensureGroup();
      if (!sec) { sec = { title: "", introLines: [], presets: [] }; group.sections.push(sec); }
      pre = { title: m[1].trim(), bodyLines: [] };
      sec.presets.push(pre);
      continue;
    }
    if (pre) pre.bodyLines.push(line);
    else if (sec) sec.introLines.push(line);
    else if (group) group.introLines.push(line);
    else root.introLines.push(line);
  }
  return root;
};

// 从一行里剥出「一句话摘要」：去列表/引用符、去「**适用条件**：」「摘要：」这类前缀
const cleanSummary = (line) =>
  String(line || "")
    .replace(/^[-*>]\s*/, "")
    .replace(/^摘要[：:]\s*/, "")
    .replace(/^\*\*[^*]+\*\*[：:]\s*/, "")
    .replace(/\*\*/g, "")
    .trim();
const clip = (s, n = 96) => (s.length > n ? `${s.slice(0, n)}…` : s);
const firstLineSummary = (lines) => clip(cleanSummary((lines || []).find((l) => l.trim()) || ""));
// 节摘要优先取「非列表」的第一行（即约定的节首段摘要），避免和内联要点骨架重复。
const firstParaSummary = (lines) =>
  clip(cleanSummary((lines || []).find((l) => l.trim() && !/^[-*+]\s+/.test(l.trim()) && !/^\d+[.)]\s+/.test(l.trim())) || ""));

// 内联「要点骨架」：只取前 N 条列表项的标题/首句（去 markdown 标记、截断），用来让人「扫一眼就知道这节要不要点详情」。
const stripMdInline = (s) =>
  String(s || "").replace(/\*\*/g, "").replace(/`/g, "").replace(/<\/?[a-zA-Z][^>]*>/g, "");
const renderSkeleton = (lines, max = 3) => {
  const items = [];
  for (const raw of lines || []) {
    const line = raw.trim();
    if (!/^[-*+]\s+/.test(line) && !/^\d+[.)]\s+/.test(line)) continue;
    const t = stripMdInline(line.replace(/^[-*+]\s+/, "").replace(/^\d+[.)]\s+/, "")).trim();
    if (t) items.push(`<li>${esc(clip(t, 60))}</li>`);
    if (items.length >= max) break;
  }
  return items.length ? `<ul class="exp-skel">${items.join("")}</ul>` : "";
};

let __expNode = 0;
const renderExpSection = (base, sec) => {
  const sId = `${base}-s${__expNode++}`;
  const introHtml = mdMini(sec.introLines.join("\n"));
  const introHasText = (sec.introLines || []).some((l) => l.trim());
  const skeleton = renderSkeleton(sec.introLines);
  // 预设层：折叠只显示「名字 + 一句用途」，全文进隐藏的详情源（抽屉读它）。
  const presetRows = sec.presets
    .map((pre) => {
      const pId = `${base}-p${__expNode++}`;
      const purpose = firstLineSummary(pre.bodyLines);
      const full = mdMini(pre.bodyLines.join("\n"));
      return `<div class="exp-pre-row"><span class="exp-title">${esc(pre.title)}</span><span class="exp-preview">${esc(purpose)}</span><button type="button" class="exp-detail" data-title="${esc(pre.title)}" data-target="${pId}-src">详情</button></div>
  <div class="exp-detail-src" id="${pId}-src" hidden="until-found">${full}</div>`;
    })
    .join("");
  const secDetail = introHasText
    ? `<button type="button" class="exp-detail" data-title="${esc(sec.title)}" data-target="${sId}-src">详情</button>`
    : "";
  const secSrc = introHasText ? `<div class="exp-detail-src" id="${sId}-src" hidden="until-found">${introHtml}</div>` : "";
  return `<details class="exp-node exp-sec" data-key="${sId}">
  <summary class="exp-summary"><span class="exp-title">${esc(sec.title)}</span><span class="exp-preview">${esc(firstParaSummary(sec.introLines))}</span>${secDetail}</summary>
  <div class="exp-node-body" id="${sId}-body">${skeleton}${presetRows}</div>
  ${secSrc}
</details>`;
};
const renderExpBook = (e) => {
  const tree = parseExpTree(e.body);
  const base = `exp-${String(e.name || "exp").replace(/[^a-z0-9]+/gi, "-").toLowerCase()}`;
  const sectionHtml = [];
  let count = 0;
  for (const g of tree.groups) {
    const gIntro = (g.introLines || []).some((l) => l.trim()) ? g.introLines : [];
    if (!g.sections.length && !gIntro.length) continue;
    // 没有 ### 子节的 ## 组也要渲染：整组当作一个以组标题为名的小节，不能静默丢段。
    const sections = g.sections.length ? g.sections : [{ title: g.label || "（未命名）", introLines: gIntro, presets: [] }];
    count += sections.length;
    const secs = sections.map((sec) => renderExpSection(base, sec)).join("");
    // 合成节的标题就是组标题，不再重复出 group label；有 ### 的组保留 label + 组前引言。
    const label = g.sections.length && g.label ? `<div class="exp-group-label">${esc(g.label)}</div>` : "";
    const gIntroHtml = g.sections.length && gIntro.length ? `<div class="exp-group-intro">${mdMini(gIntro.join("\n"))}</div>` : "";
    sectionHtml.push(`<div class="exp-group">${label}${gIntroHtml}${secs}</div>`);
  }
  // H1 后、第一个 ## 前的整本导语（分档说明等）同样要出现在看板里；H1 本身已在上面的标题里，不再重复渲染。
  const rootIntro = (tree.introLines || []).filter((l) => !/^#\s+/.test(l.trim()));
  const rootIntroHtml = rootIntro.some((l) => l.trim()) ? `<div class="exp-book-intro">${mdMini(rootIntro.join("\n"))}</div>` : "";
  return `<div class="exp-attach">
<details class="exp-book" open>
  <summary class="exp-book-summary">武器库：${esc(e.title)} <span class="mono">${esc(e.name)} · ${esc(e.source)} · ${count} 个类型节</span></summary>
  <div class="exp-book-body">
    ${e.description ? `<p class="exp-book-lede">${esc(e.description)}</p>` : ""}
    ${rootIntroHtml}
    ${sectionHtml.join("")}
  </div>
</details>
</div>`;
};

// 大致步骤骨架：先找「做法 / 步骤 / 怎么」那一节，取里面的编号步骤名；没有就退回该节的小标题；
// 再没有才退回全篇小节名（跳过何时用 / 前置 / 交付这类通用节）。
const stepSkeleton = (body) => {
  const lines = String(body || "").split(/\r?\n/);
  const clean = (s) => clip(stripMdInline(s.replace(/[〔（(].*$/, "").replace(/[：:，,。;；]$/, "")).trim(), 24);
  let start = -1;
  let end = lines.length;
  for (let i = 0; i < lines.length; i++) {
    const t = lines[i].trim();
    if (/^##\s+/.test(t) && /(做法|步骤|怎么)/.test(t)) { start = i; break; }
  }
  if (start >= 0) {
    for (let j = start + 1; j < lines.length; j++) { if (/^##\s+/.test(lines[j].trim())) { end = j; break; } }
  }
  const scope = start >= 0 ? lines.slice(start + 1, end) : lines;
  const push = (list, s) => { const c = clean(s); if (c) list.push(c); };
  let steps = [];
  for (const raw of scope) {
    const t = raw.trim();
    let m = /^\*\*\d+[.)]?\s*([^*]{1,40})\*\*/.exec(t);
    if (m) { push(steps, m[1]); if (steps.length >= 6) break; continue; }
    m = /^\d+[.)]\s+\*\*([^*]{1,40})\*\*/.exec(t);
    if (m) { push(steps, m[1]); if (steps.length >= 6) break; continue; }
  }
  if (steps.length < 2) {
    steps = [];
    for (const raw of scope) {
      const m = /^###\s+(.+)$/.exec(raw.trim());
      if (m) push(steps, m[1].replace(/^[①②③④⑤⑥⑦⑧⑨⑩]\s*/, ""));
      if (steps.length >= 6) break;
    }
  }
  if (steps.length < 2) {
    steps = [];
    const skip = /何时用|何时不用|前置|交付|贯穿|尾|关联|适合|不适合|定位/;
    for (const raw of lines) {
      const m = /^##\s+(.+)$/.exec(raw.trim());
      if (m) { const name = m[1].replace(/^[一二三四五六七八九十]+、\s*/, ""); if (!skip.test(name)) push(steps, name); }
      if (steps.length >= 6) break;
    }
  }
  return steps;
};

let __docNode = 0;
const row = (b, source) => {
  const hay = esc([b.name, b.title, b.description, b.body.slice(0, 6000)].join(" ").replace(/ +\n/g, "\n")).toLowerCase();
  const rel = esc(source === "共享" && libDir ? b.rel : toPosix(path.relative(root, b.file)));
  const dup = dupNames.has(b.name) ? `<span class="dup">有同名副本</span>` : "";
  const legacy = b.format === "legacy" ? `<span class="legacy">旧格式 SKILL.md</span>` : "";
  const attached = expByParent.get(String(b.name || "").toLowerCase()) || [];
  const expBlock = attached.length ? attached.map((e) => renderExpBook(e)).join("") : "";
  const meta = [b.name, source === "共享" && b.updated ? `更新于 ${esc(b.updated)}` : ""].filter(Boolean).join(" · ");
  // 卡片上只留大概：一句话定位（description）+ 何时用 + 大致步骤骨架；细节 / 边界 / 交付 / 命令全进详情抽屉。
  const when = b.when ? clip(cleanSummary(b.when), 130) : "";
  const steps = stepSkeleton(b.body);
  const srcId = `doc-${__docNode++}-src`;
  return `<article class="sheet" data-hay="${hay}">
<div class="row-top"><h3 class="row-title">${esc(b.title)}</h3><span class="row-meta mono">${esc(meta)}</span></div>
<p class="desc">${esc(b.description)}</p>
${when ? `<p class="row-when"><span class="lbl">何时用</span>${esc(when)}</p>` : ""}
${steps.length ? `<p class="row-steps"><span class="lbl">大致步骤</span>${steps.map((s) => esc(s)).join('<span class="arrow">→</span>')}</p>` : ""}
<div class="row-foot"><span class="mono path">${rel}</span>${legacy}${dup}<button type="button" class="exp-detail doc-detail" data-title="${esc(b.title)}" data-target="${srcId}">详情</button></div><div class="doc-src" id="${srcId}" hidden="until-found">${mdMini(b.body)}</div>${expBlock}
</article>`;
};

const pane = (title, note, books, source, side) =>
  `<section class="pane pane-${side}">
<header class="pane-head"><h2>${title}</h2><span class="count">${books.length} 本</span></header>
<p class="pane-note">${note}</p>
${books.length ? `<div class="list">${books.map((b) => row(b, source)).join("\n")}</div>` : `<p class="hint">这一层还没有手册。</p>`}
</section>`;

const total = priv.length + shared.length;
// 未挂靠到任何主手册的武器库（parent 缺失、或主手册不在板上）——兜底列出，别让它们从看板消失
const shownNames = new Set([...priv, ...shared].map((b) => String(b.name || "").toLowerCase()).filter(Boolean));
const orphanExps = exps.filter((e) => !shownNames.has(String(e.parent || "").toLowerCase()));
const orphanPane = orphanExps.length
  ? `<section class="runtime">
<h2>未挂靠的武器库</h2>
<p class="runtime-note">这些武器库的 parent 指向的作业手册不在板上（可能还没建、或名字对不上）。正常情况下它们会显示在各自作业手册卡片内，这里只是兜底提醒。</p>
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
.exp-book{border:1px solid var(--hair);border-radius:12px;background:var(--field);margin-top:4px;overflow:hidden}
.exp-book>summary{list-style:none;cursor:pointer;padding:9px 12px;font-size:12.5px;font-weight:650;color:#0b57b7;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.exp-book>summary::-webkit-details-marker{display:none}
.exp-book>summary::before{content:"\\25B8";font-size:10px;transition:transform .15s}
.exp-book[open]>summary::before{transform:rotate(90deg)}
.exp-book-body{padding:4px 12px 12px}
.exp-book-lede{margin:0 0 10px;font-size:12px;color:var(--muted);line-height:1.6}
.exp-book-intro,.exp-group-intro{font-size:12px;color:var(--muted);line-height:1.6}
.exp-book-intro blockquote,.exp-group-intro blockquote{margin:4px 0 8px;padding:2px 10px;border-left:3px solid var(--hair)}
.exp-group{margin:10px 0 0}
.exp-group-label{font-size:11px;letter-spacing:.04em;color:var(--muted);margin:10px 0 4px;padding-bottom:3px;border-bottom:1px solid var(--hair)}
.exp-node{border:1px solid var(--hair);border-radius:10px;background:var(--pane);margin:6px 0}
.exp-node>summary{list-style:none;cursor:pointer;padding:8px 11px;display:flex;gap:8px;align-items:baseline;flex-wrap:wrap}
.exp-node>summary::-webkit-details-marker{display:none}
.exp-node>summary::before{content:"\\25B8";font-size:9px;color:var(--muted);transition:transform .15s}
.exp-node[open]>summary::before{transform:rotate(90deg)}
.exp-title{font-size:12.5px;font-weight:600}
.exp-preview{flex:1 1 150px;min-width:0;color:var(--muted);font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.exp-detail{flex:0 0 auto;border:1px solid var(--hair);background:var(--tint);color:#0b57b7;border-radius:999px;font:inherit;font-size:10.5px;font-weight:600;padding:1px 9px;cursor:pointer}
.exp-detail:hover{background:rgba(0,113,227,.1)}
.exp-node-body{padding:2px 12px 10px;font-size:12.5px;line-height:1.62;color:var(--ink)}
.exp-node-body ul,.exp-node-body ol{margin:4px 0;padding-left:18px}
.exp-node-body li{margin:2px 0}
.exp-node-body p{margin:4px 0}
.exp-node-body blockquote{margin:6px 0;padding:2px 10px;border-left:3px solid var(--hair);color:var(--muted);font-size:12px}
.exp-node-body strong{font-weight:650}
.exp-node-body .exp-sub{margin:8px 0 2px;font-weight:650;font-size:12.5px}
.exp-detail-src,.doc-src{position:relative}
.doc-src:not([hidden]),.exp-detail-src:not([hidden]){padding:2px 12px 10px;font-size:12.5px;line-height:1.62;color:var(--ink)}
.row-when,.row-steps{margin:4px 0 0;font-size:12.5px;line-height:1.55;color:var(--ink);opacity:.8}
.row-when{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.row-steps{display:-webkit-box;-webkit-box-orient:vertical;-webkit-line-clamp:2;overflow:hidden}
.lbl{display:inline-block;margin-right:7px;font-size:10.5px;letter-spacing:.02em;color:var(--muted);opacity:.95}
.row-steps .arrow{margin:0 5px;color:var(--muted)}
.doc-h{margin:12px 0 4px;font-size:13px;font-weight:650;letter-spacing:-.01em}
.drawer-body h3.doc-h:first-child{margin-top:0}
.doc-table{overflow-x:auto;margin:8px 0}
.doc-table table{border-collapse:collapse;width:100%;font-size:12px}
.doc-table th,.doc-table td{border:1px solid var(--hair);padding:5px 8px;text-align:left;vertical-align:top}
.doc-table th{background:var(--tint);font-weight:650;white-space:nowrap}
.drawer-body hr{border:0;border-top:1px solid var(--hair);margin:14px 0}
.drawer-body code{font-family:ui-monospace,"SF Mono",SFMono-Regular,Consolas,monospace;font-size:11.5px;background:var(--tint);border-radius:4px;padding:1px 4px}
.drawer-body a{color:var(--accent)}
.exp-skel{margin:6px 0 2px;padding-left:18px}
.exp-skel li{margin:1px 0;font-size:12px;color:var(--ink);opacity:.82}
.exp-pre-row{display:flex;gap:8px;align-items:baseline;flex-wrap:wrap;padding:6px 0;border-top:1px dashed var(--hair)}
.exp-pre-row:first-child{border-top:0}
.exp-pre-row .exp-title{font-weight:600}
.tb{display:flex;gap:6px;margin-left:auto}
#expandAll,#collapseAll{border:1px solid var(--hair);background:var(--field);color:var(--accent);border-radius:999px;padding:5px 12px;font:inherit;font-size:11.5px;font-weight:600;cursor:pointer}
#expandAll:hover,#collapseAll:hover{background:rgba(0,113,227,.08)}
.drawer{position:fixed;inset:0;z-index:90;pointer-events:none}
.drawer-scrim{position:absolute;inset:0;background:rgba(0,0,0,.28);opacity:0;transition:opacity .2s;pointer-events:none}
.drawer-panel{position:absolute;top:0;right:0;height:100%;width:min(470px,92vw);background:var(--bg);box-shadow:-8px 0 30px rgba(0,0,0,.16);transform:translateX(100%);transition:transform .24s ease;display:flex;flex-direction:column;pointer-events:auto}
.drawer.open{pointer-events:auto}
.drawer.open .drawer-scrim{opacity:1;pointer-events:auto}
.drawer.open .drawer-panel{transform:translateX(0)}
.drawer-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;border-bottom:1px solid var(--hair)}
.drawer-head h2{font-size:15px;font-weight:650;margin:0}
.drawer-close{border:0;background:var(--tint);color:var(--ink);width:30px;height:30px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer;flex:0 0 auto}
.drawer-body{overflow:auto;padding:16px 18px 40px;font-size:13px;line-height:1.65}
.drawer-body ul,.drawer-body ol{padding-left:20px}
.drawer-body p{margin:6px 0}
.drawer-body blockquote{border-left:3px solid var(--hair);padding:2px 10px;color:var(--muted);margin:8px 0}
.drawer-body .exp-sub,.drawer-body strong{font-weight:650}
.drawer-body ul,.drawer-body ol{padding-left:20px}
body.drawer-lock{overflow:hidden}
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
<p class="lede">共享 ${shared.length} 本 · 私有 ${priv.length} 本${exps.length ? ` · 武器库 ${exps.length} 本（已并入主手册卡片）` : ""}${libDir ? `（共享库：${esc(toPosix(libDir))}）` : "（未挂共享库）"} ｜ 生成于 ${fmtTime(new Date())} ｜ 改完手册跑 <code>finish.mjs</code> 即更新</p>
<div class="searchbar"><input id="q" type="search" placeholder="搜手册：名称、说明、正文（按 / 聚焦）" aria-label="搜索手册"><span class="count" id="count"></span><span class="tb"><button id="expandAll" type="button">全部展开</button><button id="collapseAll" type="button">全部收起</button></span></div>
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
<p class="runtime-note">它不替你干活、也不装工具：只把「这类活怎么做、做完交什么」写成手册，让 AI 下次照着做、做完直接交付。共享只读，想改就复制到私有（同名用私有）；私有手册本机保存、不上传。</p>
</section>
${body}
</main>
</div>
<div id="drawer" class="drawer" aria-hidden="true">
<div class="drawer-scrim"></div>
<aside class="drawer-panel" role="dialog" aria-modal="true" aria-labelledby="drawer-title">
<header class="drawer-head"><h2 id="drawer-title"></h2><button type="button" class="drawer-close" aria-label="关闭">×</button></header>
<div class="drawer-body" id="drawer-body"></div>
</aside>
</div>
<script>
(function(){var q=document.getElementById('q'),all=[].slice.call(document.querySelectorAll('.sheet')),out=document.getElementById('count');function f(){var v=q.value.trim().toLowerCase(),n=0;all.forEach(function(s){var hit=!v||s.getAttribute('data-hay').indexOf(v)>=0;s.hidden=!hit;if(hit)n++;});out.textContent=n+' / '+all.length+' 本';}q.addEventListener('input',f);document.addEventListener('keydown',function(e){if((e.key==='/'||e.key==='／')&&document.activeElement!==q){e.preventDefault();q.focus();}});f();})();
(function(){
  var store=null;try{localStorage.setItem('__pb','1');localStorage.removeItem('__pb');store=localStorage;}catch(e){store=null;}
  var nodes=[].slice.call(document.querySelectorAll('.exp-node'));
  nodes.forEach(function(d){
    var k='pb:'+d.getAttribute('data-key');
    if(store){var v=store.getItem(k);if(v==='1')d.open=true;else if(v==='0')d.open=false;}
    d.addEventListener('toggle',function(){try{if(store)store.setItem(k,d.open?'1':'0');}catch(e){}});
  });
  function setAll(open){nodes.forEach(function(d){d.open=open;});[].slice.call(document.querySelectorAll('.exp-book')).forEach(function(d){d.open=open;});}
  var ea=document.getElementById('expandAll'),ca=document.getElementById('collapseAll');
  if(ea)ea.addEventListener('click',function(){setAll(true);});
  if(ca)ca.addEventListener('click',function(){setAll(false);});
  var drawer=document.getElementById('drawer'),dbody=document.getElementById('drawer-body'),dtitle=document.getElementById('drawer-title');
  function openDrawer(title,targetId){var src=document.getElementById(targetId);if(!src||!drawer)return;dtitle.textContent=title||'';dbody.innerHTML=src.innerHTML;drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');document.body.classList.add('drawer-lock');dbody.scrollTop=0;var c=drawer.querySelector('.drawer-close');if(c)c.focus();}
  function closeDrawer(){if(!drawer)return;drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');document.body.classList.remove('drawer-lock');}
  document.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.exp-detail'):null;
    if(b){e.preventDefault();e.stopPropagation();openDrawer(b.getAttribute('data-title'),b.getAttribute('data-target'));return;}
    if(e.target.closest&&(e.target.closest('.drawer-close')||e.target.closest('.drawer-scrim'))){closeDrawer();}
  });
  // Ctrl+F 命中折叠/抽屉里的文字时（hidden="until-found" → beforematch）：直接打开详情抽屉，
  // 再把源节点恢复成「仅搜索可见」，保证页内查找不失效、又不会把正文摊在卡片上。
  document.addEventListener('beforematch', function(e){
    var el=e.target;
    if(!el||!el.id)return;
    var b=document.querySelector('.exp-detail[data-target="'+el.id+'"]');
    if(b)openDrawer(b.getAttribute('data-title'),el.id);
    requestAnimationFrame(function(){el.hidden=false;el.setAttribute('hidden','until-found');});
  },true);
  document.addEventListener('keydown',function(e){if(e.key==='Escape')closeDrawer();});
})();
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
console.log(`已生成看板：${toPosix(path.relative(root, out))}（共享 ${shared.length} 本 · 私有 ${priv.length} 本${exps.length ? ` · 武器库 ${exps.length} 本（已并入主手册卡片）` : ""}）`);
if (dupNames.size) console.log(`[..] 私有与共享有同名手册：${[...dupNames].join("、")}（用私有那本，共享版作参考）`);
if (broken.length) console.log(`[!] ${broken.length} 本读不出来，未上板：${broken.map((b) => b.rel).join("、")}`);

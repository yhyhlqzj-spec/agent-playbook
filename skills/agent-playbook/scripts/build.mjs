#!/usr/bin/env node
/**
 * 生成单文件看板 看板.html。
 *
 * 扫两处：本项目的 manuals/（私有手册）+ 技能内部 library/（共享书库；
 * 或用 AGENT_PLAYBOOK_LIBRARY 指定）。
 *
 *   node scripts/build.mjs
 *
 * 版式：工作台式（左栏手册列表 + 右侧详情）——左栏列共享书库 / 私有手册，
 * 右侧每本手册分标签页：主手册 SOP / 武器库（功能 × 工具矩阵 + 各工具配套）/
 * 预设；右栏挂本手册信息与预设快览。纯内联 CSS/JS，单文件离线可开，不依赖任何外链。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseContractCards, readManuals, readManualsFrom, resolveLibraryDir, resolveRoot, toPosix, manualTypeLabel, MANUAL_TYPES } from "./lib.mjs";

const root = resolveRoot();
const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libDir = resolveLibraryDir(skillDir, root);

let privAll = readManuals(root);
const sharedAll = libDir ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }) : [];
// 同名共享优先：私有同名不再覆盖共享（与运行时 list.mjs 合并口径一致），直接忽略
const sharedNameSet = new Set(sharedAll.filter((b) => !b.error).map((b) => String(b.name || "").toLowerCase()).filter(Boolean));
privAll = privAll.filter((b) => b.error || !sharedNameSet.has(String(b.name || "").toLowerCase()));
const broken = [...privAll, ...sharedAll].filter((b) => b.error);
const isExp = (b) => String(b.kind || "").toLowerCase() === "experience";
const priv = privAll.filter((b) => !b.error && !isExp(b));
const shared = sharedAll.filter((b) => !b.error && !isExp(b));
// 武器库（kind: experience）：作业手册的附属资源，并入主手册的「武器库 / 预设」标签页，也不混进手册数
// 按 name 去重：同名共享优先，私有同名已在上面忽略，别让同一本出现两次
const privExps = privAll.filter((b) => !b.error && isExp(b)).map((b) => ({ ...b, source: "私有" }));
const privExpNames = new Set(privExps.map((b) => String(b.name || "").toLowerCase()).filter(Boolean));
const sharedExps = sharedAll
  .filter((b) => !b.error && isExp(b))
  .filter((b) => !privExpNames.has(String(b.name || "").toLowerCase()))
  .map((b) => ({ ...b, source: "共享" }));
const exps = [...privExps, ...sharedExps];
// 按 parent（主手册 id）归组
const expByParent = new Map();
for (const e of exps) {
  const k = String(e.parent || "").toLowerCase();
  if (!k) continue;
  if (!expByParent.has(k)) expByParent.set(k, []);
  expByParent.get(k).push(e);
}
const out = path.join(root, "看板.html");

const privNames = new Set(priv.map((b) => b.name).filter(Boolean));
const sharedNames = new Set(shared.map((b) => b.name).filter(Boolean));
const dupNames = new Set([...privNames].filter((n) => sharedNames.has(n)));
// 同名副本（历史兼容）：同名共享优先，私有同名已忽略；这里的 dupNames 正常为空
const bookKey = (b, source) => (source === "共享" && dupNames.has(b.name) ? `shared:${b.name}` : b.name);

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

// ── 极简 markdown 渲染（只够手册用）──

// 行内：转义后转 **粗体**、`代码`、[文字](链接)
const inlineMd = (s) =>
  esc(s)
    .replace(/\[([^\]\n]+)\]\((https?:\/\/[^\s)]+)\)/g, '<a href="$2" target="_blank" rel="noopener noreferrer">$1</a>')
    .replace(/\*\*(.+?)\*\*/g, "<strong>$1</strong>")
    .replace(/`([^`]+)`/g, "<code>$1</code>");

// 表格单元格：转义 + 档位符号（★ ○ △）上色、干不了的「—」变淡
const cellHtml = (c) =>
  inlineMd(c)
    .replace(/★/g, '<span class="mk mk-star">★</span>')
    .replace(/○/g, '<span class="mk mk-opt">○</span>')
    .replace(/△/g, '<span class="mk mk-warn">△</span>');

// 把一段 markdown 文本渲染成安全 HTML（标题 / 段落 / 列表 / 表格 / 引用 / 粗体行 / 分隔线）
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
      const tb = body.length ? `<tbody>${body.map((r) => `<tr>${tableCells(r).map((c) => `<td>${cellHtml(c)}</td>`).join("")}</tr>`).join("")}</tbody>` : "";
      if (th || tb) out.push(`<div class="doc-table"><table>${th}${tb}</table></div>`);
      continue;
    }
    if (/^(-{3,}|\*{3,}|_{3,})$/.test(line.trim())) { flushPara(); flushList(); out.push("<hr>"); continue; }
    if ((m = /^\s*[-*+]\s+(.*)$/.exec(line))) {
      flushPara();
      if (list !== "ul") { flushList(); out.push("<ul>"); list = "ul"; }
      out.push(`<li>${inlineMd(m[1])}</li>`);
      continue;
    }
    if ((m = /^\s*\d+[.)]\s+(.*)$/.exec(line))) {
      flushPara();
      if (list !== "ol") { flushList(); out.push("<ol>"); list = "ol"; }
      out.push(`<li>${inlineMd(m[1])}</li>`);
      continue;
    }
    if ((m = /^>\s?(.*)$/.exec(line.trim()))) {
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

// 把武器库正文拆成 { introLines, groups:[{label, introLines, sections:[{title, introLines, presets:[{title, bodyLines}]}]}] }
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
const firstParagraph = (lines) =>
  clip(cleanSummary((lines || []).find((l) => l.trim() && !/^[-*+]\s+/.test(l.trim()) && !/^\d+[.)]\s+/.test(l.trim())) || ""));
const stripMdInline = (s) =>
  String(s || "").replace(/\*\*/g, "").replace(/`/g, "").replace(/<\/?[a-zA-Z][^>]*>/g, "");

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

// ── 武器库现行骨架渲染：功能 × 工具矩阵 + 各工具配套 / 预设 ──

const isMatrixTitle = (t) => /^\*\*(?:能力|功能)\s*×\s*(?:工具|武器)矩阵[^*]*\*\*/.test(t);
// 看板是给用户看的：武器库里的「选型（…）」路由句只留在手册文件里（给 AI / 维护者读），看板不展示
const isPickerLine = (l) => /^\s*(?:[-*+]\s+)?\*{0,2}选型[（(：:]/.test(String(l || ""));
const isToolTableTitle = (t) => /^\*\*工具表[^*]*\*\*/.test(t);
// 转置矩阵（整本一张：行 = 工具、列 = 功能）：矩阵标题后第一张表的表头首列是「工具」且没有「武器 id」列
const hasGridMatrix = (lines) => {
  const arr = lines || [];
  for (let i = 0; i < arr.length; i++) {
    if (!isMatrixTitle(String(arr[i]).trim())) continue;
    let j = i + 1;
    while (j < arr.length && !String(arr[j]).trim()) j++;
    if (j >= arr.length || !/^\s*\|/.test(String(arr[j]))) continue;
    const head = String(arr[j]).trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim().replace(/\*\*/g, "").replace(/`/g, "").replace(/\s+/g, "").toLowerCase());
    if (head[0] === "工具" && !head.includes("武器id")) return true;
  }
  return false;
};

// 把「一、工具与配套」拆成 { before, matrix, note, blocks }
const splitToolGroup = (lines) => {
  const res = { before: [], matrix: [], note: [], blocks: [] };
  let mode = "";
  let cur = null;
  for (const raw of lines || []) {
    const line = String(raw).replace(/\s+$/, "");
    const t = line.trim();
    if (isMatrixTitle(t)) { mode = "matrix"; continue; }
    if (/^\*\*各工具配套[^*]*\*\*/.test(t)) { mode = "blocks"; cur = null; continue; }
    if (mode === "blocks") {
      const m = /^\*\*([^*]+)\*\*(.*)$/.exec(t);
      // 顶格的粗体行 = 下一个工具块的开头；列表里的粗体不算
      if (m && !/^\s*[-*+]\s/.test(line)) { cur = { head: t, body: [] }; res.blocks.push(cur); continue; }
      if (cur) cur.body.push(line);
      continue;
    }
    if (mode === "matrix") {
      if (/^\s*\|/.test(line)) { res.matrix.push(line); continue; }
      if (t) { res.note.push(line); mode = "note"; }
      continue;
    }
    if (mode === "note") { if (t) res.note.push(line); continue; }
    if (t) res.before.push(line);
  }
  return res;
};

const renderToolBlock = (b) => {
  const m = /^\*\*([^*]+)\*\*\s*(.*)$/.exec(b.head);
  if (!m) return mdMini([b.head, ...b.body].join("\n"));
  const name = m[1].trim();
  const rest = m[2].trim();
  const lv = /★/.test(rest)
    ? ["★", "首选", "star"]
    : /○/.test(rest)
      ? ["○", "同级可选", "opt"]
      : /△/.test(rest)
        ? ["△", "换线先问", "warn"]
        : null;
  let desc = rest;
  const di = desc.indexOf("干什么：");
  if (di >= 0) desc = desc.slice(di + "干什么：".length);
  else {
    const em = desc.indexOf("——");
    if (em >= 0) desc = desc.slice(em + 2);
  }
  desc = desc.replace(/^[—\-\s]+/, "").trim();
  const bodyHtml = b.body.some((l) => l.trim()) ? mdMini(b.body.join("\n")) : "";
  return `<details class="tool-block">
<summary><h4><span class="tool-name">${esc(name)}</span>${lv ? `<span class="lv lv-${lv[2]}">${lv[0]} ${lv[1]}</span>` : ""}${desc ? `<span class="tool-desc">${inlineMd(desc)}</span>` : ""}</h4></summary>
<div class="tool-body">${bodyHtml}</div>
</details>`;
};

// 旧骨架：## 一 下按 ### 能力区拆小矩阵 + 工具表 + 各工具配套合同卡。
// 逐行切段：矩阵（**能力 × 工具矩阵…** + 表 + 选型）、工具表（**工具表…** + 表）、合同卡块、普通文字。
const segmentSectionLines = (lines) => {
  const segs = [];
  let text = [];
  const flushText = () => {
    if (text.some((l) => String(l).trim())) segs.push({ type: "text", lines: text });
    text = [];
  };
  const isCardHead = (i) => {
    let j = i + 1;
    while (j < lines.length && !String(lines[j]).trim()) j++;
    return j < lines.length && /^-\s*武器\s*id\s*[:：]/.test(String(lines[j]).trim());
  };
  for (let i = 0; i < lines.length; i++) {
    const raw = String(lines[i]).replace(/\s+$/, "");
    const t = raw.trim();
    if (isMatrixTitle(t) || isToolTableTitle(t)) {
      flushText();
      const type = isMatrixTitle(t) ? "matrix" : "table";
      const table = [];
      let j = i + 1;
      while (j < lines.length && !String(lines[j]).trim()) j++;
      while (j < lines.length && /^\s*\|/.test(lines[j])) { table.push(String(lines[j]).replace(/\s+$/, "")); j++; }
      const note = [];
      while (j < lines.length) {
        const lt = String(lines[j]).trim();
        if (isMatrixTitle(lt) || isToolTableTitle(lt) || /^#{1,6}\s/.test(lt)) break;
        if (/^\*\*[^*]+\*\*/.test(lt) && !/^\s*[-*+]\s/.test(String(lines[j]))) break;
        note.push(String(lines[j]).replace(/\s+$/, ""));
        j++;
      }
      segs.push({ type, title: t, table, note });
      i = j - 1;
      continue;
    }
    if (/^\*\*[^*]+\*\*/.test(t) && !/^\s*[-*+]\s/.test(raw) && isCardHead(i)) {
      flushText();
      const body = [];
      let k = i + 1;
      while (k < lines.length) {
        const lt = String(lines[k]).trim();
        if (/^#{1,6}\s/.test(lt)) break;
        if (/^\*\*[^*]+\*\*/.test(lt) && !/^\s*[-*+]\s/.test(String(lines[k])) && isCardHead(k)) break;
        body.push(String(lines[k]).replace(/\s+$/, ""));
        k++;
      }
      segs.push({ type: "card", head: t, body });
      i = k - 1;
      continue;
    }
    text.push(raw);
  }
  flushText();
  return segs;
};

const renderSectionBody = (lines) => {
  const segs = segmentSectionLines(lines || []);
  const out = [];
  let cards = [];
  const flushCards = () => {
    if (!cards.length) return;
    out.push(`<div class="card"><div class="card-pad tool-stack">${cards.map(renderToolBlock).join("\n")}</div></div>`);
    cards = [];
  };
  for (const seg of segs) {
    if (seg.type === "card") { cards.push({ head: seg.head, body: seg.body }); continue; }
    flushCards();
    if (seg.type === "matrix" || seg.type === "table") {
      const tableHtml = seg.table.length ? mdMini(seg.table.join("\n")) : "";
      const headCells = seg.table.length
        ? seg.table[0].trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim().replace(/\*\*/g, "").replace(/`/g, ""))
        : [];
      const isTable = seg.type === "table";
      const grid = isTable || (headCells[0] === "工具" && !headCells.some((c) => /^武器\s*id$/i.test(c)));
      // 看板给用户看：武器矩阵上方那串说明（什么是武器 / 不设上限 / 选型句）不显示；旧骨架的长说明保留
      const noteLines = grid ? [] : (seg.note || []).filter((l) => !isPickerLine(l));
      const noteHtml = noteLines.some((l) => l.trim()) ? `<div class="matrix-note">${mdMini(noteLines.join("\n"))}</div>` : "";
      const wide = !isTable && grid && headCells.length > 12;
      const wrapCls = `matrix-wrap${isTable ? " tool-table-wrap" : ""}${grid ? " matrix-grid" : ""}${wide ? " matrix-wide" : ""}`;
      const body = tableHtml
        ? `<div class="card"><div class="card-pad"><div class="${wrapCls}">${tableHtml}</div>${noteHtml}</div></div>`
        : noteLines.some((l) => l.trim())
          ? `<div class="card"><div class="card-pad">${mdMini(noteLines.join("\n"))}</div></div>`
          : "";
      out.push(`<div class="matrix-block"><div class="exp-sub">${inlineMd(seg.title)}</div>${body}</div>`);
      continue;
    }
    // 看板给用户看：武器表上方那几行说明（武器表 / 什么是武器 / 不设上限）不显示
    const isBoardNoteLine = (l) => /^>\s*\*\*(?:武器表|什么是武器|不设上限)\*\*/.test(String(l).trim());
    const keptLines = (seg.lines || []).filter((l) => !isBoardNoteLine(l));
    if (!keptLines.some((l) => String(l).trim())) continue;
    const raw = keptLines.join("\n").trim();
    const segLines = keptLines.map((l) => String(l).trim()).filter(Boolean);
    const quoteOnly = segLines.length > 0 && segLines.every((l) => /^>/.test(l));
    if (raw) out.push(`<div class="card"><div class="card-pad${quoteOnly ? " exp-quote" : ""}">${mdMini(raw)}</div></div>`);
  }
  flushCards();
  return out.join("\n");
};

const renderToolGroupSections = (g) => {
  const introHtml = renderSectionBody(g.introLines);
  const secsHtml = g.sections
    .map((sec) => `<div class="exp-section"><div class="sec-title">${inlineMd(sec.title)} <span class="line"></span></div>${renderSectionBody(sec.introLines)}</div>`)
    .join("\n");
  return `<div class="tool-group">${introHtml}${secsHtml}</div>`;
};

const renderToolGroup = (g) => {
  if (g.sections && g.sections.length) return renderToolGroupSections(g);
  const lines = g.introLines || [];
  const hasTable = lines.some((l) => isToolTableTitle(String(l).trim()));
  // 转置矩阵 / 工具表（整本一张的新骨架，有没有 ### 小节都走统一分段渲染）
  if (hasTable || hasGridMatrix(lines)) return `<div class="tool-group">${renderSectionBody(lines)}</div>`;
  const parts = splitToolGroup(lines);
  const custom = parts.matrix.length || parts.blocks.length;
  if (!custom) {
    const raw = lines.join("\n").trim();
    return raw ? `<div class="card"><div class="card-pad">${mdMini(raw)}</div></div>` : "";
  }
  const before = parts.before.some((l) => l.trim()) ? `<div class="card"><div class="card-pad exp-quote">${mdMini(parts.before.join("\n"))}</div></div>` : "";
  const matrixHtml = parts.matrix.length
    ? `<div class="sec-title">能力 × 工具矩阵 <span class="line"></span><span class="sec-hint">行 = 能力 · 列 = 主工具或独立大 SKILL · 格 = 档位 + 分工</span></div>
<div class="card"><div class="card-pad"><div class="matrix-wrap">${mdMini(parts.matrix.join("\n"))}</div>${parts.note.filter((l) => !isPickerLine(l)).some((l) => l.trim()) ? `<div class="matrix-note">${mdMini(parts.note.filter((l) => !isPickerLine(l)).join("\n"))}</div>` : ""}</div></div>`
    : "";
  const blocksHtml = parts.blocks.length
    ? `<div class="sec-title">各工具配套 <span class="line"></span></div>
<div class="card"><div class="card-pad tool-stack">${parts.blocks.map(renderToolBlock).join("\n")}</div></div>`
    : "";
  return `<div class="tool-group">${before}${matrixHtml}${blocksHtml}</div>`;
};

// 预设 / 通用结构：每个 ### 一节（可折叠），里面 #### 作为小节平铺展开
const renderPresetSection = (sec, id) => {
  const sum = firstParagraph(sec.introLines) || (sec.presets.length ? firstParagraph(sec.presets[0].bodyLines) : "");
  const intro = sec.introLines.some((l) => l.trim()) ? `<div class="preset-intro">${mdMini(sec.introLines.join("\n"))}</div>` : "";
  const pre = sec.presets
    .map((p) => `<div class="preset-sub"><div class="preset-sub-title">${inlineMd(p.title)}</div>${mdMini(p.bodyLines.join("\n"))}</div>`)
    .join("\n");
  return `<details class="exp-node preset-sec" id="${esc(id)}" data-key="${esc(id)}">
<summary><span class="exp-title">${esc(sec.title || "（未命名）")}</span><span class="exp-preview">${esc(sum)}</span></summary>
<div class="exp-node-body">${intro}${pre}</div>
</details>`;
};

const isPresetGroup = (g) => /预设|通用结构/.test(String(g.label || ""));
const isSectionToolGroup = (g) =>
  (g.sections || []).some((sec) =>
    (sec.introLines || []).some((l) => {
      const t = String(l).trim();
      return isMatrixTitle(t) || isToolTableTitle(t);
    })
  );

// 解析一本武器库：返回工具节 / 预设节 / 预设快览列表
// 旧骨架（## 组下面直接挂 ### 小节、没有矩阵/配套块）整组当预设节走折叠渲染，避免小节内容被丢掉
const analyzeExp = (e) => {
  const tree = parseExpTree(e.body);
  const toolGroups = [];
  const presetGroups = [];
  for (const g of tree.groups) {
    if (isPresetGroup(g)) { presetGroups.push(g); continue; }
    const parts = splitToolGroup(g.introLines);
    if (g.sections.length && !parts.matrix.length && !parts.blocks.length && !isSectionToolGroup(g)) presetGroups.push(g);
    else toolGroups.push(g);
  }
  const rootIntro = (tree.introLines || []).filter((l) => !/^#\s+/.test(l.trim()) && l.trim());
  return { tree, toolGroups, presetGroups, rootIntro };
};

const presetItemsOf = (presetGroups) => {
  const items = [];
  for (const g of presetGroups) {
    for (const sec of g.sections) {
      if (sec.presets.length) {
        for (const p of sec.presets) items.push({ title: p.title, secTitle: sec.title });
      } else {
        items.push({ title: sec.title, secTitle: g.label });
      }
    }
  }
  return items;
};

const presetShort = (t) => {
  const m = /^([A-Z]?\d+)\s*(.*)$/.exec(String(t || "").trim());
  return m ? { code: m[1], name: m[2] || t } : { code: "", name: String(t || "") };
};

let __node = 0;

// 一本手册的某个武器库：武器库面板 + 预设面板 + 右栏预设快览
const renderExpParts = (e, vIdx) => {
  const { toolGroups, presetGroups } = analyzeExp(e);
  const base = `e${vIdx}`;
  // 武器库面板：看板只给用户一句简介；文件里的长说明（rootIntro 引用块、矩阵说明、技术性 description）不上看板
  const tools = toolGroups.length ? toolGroups.map((g) => renderToolGroup(g)).join("\n") : '<p class="hint">这本武器库没有「武器表」一节。</p>';
  const libName = e.title.replace(/\s*·\s*武器库\s*$/, "");
  const simpleIntro = `这本武器库收着《${esc(libName)}》能用的工具：上面一张表看「哪类活能用哪些工具」，下面按工具列出卡片，点开看怎么用、要装什么、门槛在哪。★ 首选 · ○ 同级可选 · △ 换线先问用户。`;
  const expHtml = `<div class="exp-attach">
<div class="sec-title">武器库：${esc(e.title)} <span class="line"></span><span class="mono">${esc(e.name)} · ${esc(e.source)}</span></div>
<p class="exp-lede">${simpleIntro}</p>
${tools}
</div>`;
  // 预设面板
  const items = [];
  const groupsHtml = presetGroups
    .map((g) => {
      const intro = g.introLines.some((l) => l.trim()) ? `<div class="card"><div class="card-pad exp-quote">${mdMini(g.introLines.join("\n"))}</div></div>` : "";
      const secs = g.sections
        .map((sec) => {
          const id = `p-${base}-${__node++}`;
          // ### 本身就是编号预设（P01 / G01 / R01…）就按它列一条；分组小标题（如「人像（H）」）则列里面每个 #### 预设
          if (/^[A-Z]?\d+\b/.test(sec.title) || !sec.presets.length) items.push({ id, title: sec.title });
          else for (const p of sec.presets) items.push({ id, title: p.title });
          return renderPresetSection(sec, id);
        })
        .join("\n");
      return `<div class="preset-group"><div class="sec-title">${esc(g.label || "预设")} <span class="line"></span></div>${intro}${secs}</div>`;
    })
    .join("\n");
  const presetsHtml = presetGroups.length
    ? `${groupsHtml}`
    : '<p class="hint">这本武器库没有预设。</p>';
  // 右栏快览（去重：同一 details id 只列一次）
  const seen = new Set();
  const quick = items
    .filter((it) => (seen.has(it.id) ? false : (seen.add(it.id), true)))
    .map((it) => {
      const s = presetShort(it.title);
      return `<button type="button" class="preset-jump" data-preset="${esc(it.id)}"><span class="pj-code">${esc(s.code || "·")}</span><span class="pj-name">${esc(s.name)}</span></button>`;
    })
    .join("");
  const quickHtml = quick
    ? `<div class="card side-card"><div class="card-pad"><div class="sec-title">预设（只作候选） <span class="line"></span></div><div class="preset-list">${quick}</div></div></div>`
    : "";
  return { expHtml, presetsHtml, quickHtml, toolCount: parseContractCards(e.body).length, presetCount: items.length };
};

const COLOR = ["#ff6b4a", "#2b59ff", "#188a52", "#a855f7", "#d97706", "#0ea5e9", "#64748b", "#e11d48", "#ca8a04", "#475569", "#7c3aed", "#0d9488"];
const colorOf = (i) => COLOR[i % COLOR.length];

const tabsHtml = (tabs) =>
  `<div class="tabs" role="tablist">${tabs
    .map(
      (t, i) =>
        `<button type="button" class="tab${i === 0 ? " active" : ""}" role="tab" aria-selected="${i === 0 ? "true" : "false"}" data-tab="${t.key}">${esc(t.label)}${t.count ? ` <em>${esc(t.count)}</em>` : ""}</button>`
    )
    .join("")}</div>`;

const panelHtml = (key, active, inner) =>
  `<div class="tab-panel${active ? " active" : ""}" data-panel="${key}" role="tabpanel">${inner}</div>`;

const sideCard = (rows, title = "本手册") =>
  `<div class="card side-card"><div class="card-pad"><div class="sec-title">${title} <span class="line"></span></div>${rows
    .map(([k, v]) => `<div class="meta-row"><span>${esc(k)}</span><b>${v}</b></div>`)
    .join("")}</div></div>`;

let __docNode = 0;
const viewOfBook = (b, source, idx) => {
  const attached = expByParent.get(String(b.name || "").toLowerCase()) || [];
  const rel = esc(source === "共享" && libDir ? b.rel : toPosix(path.relative(root, b.file)));
  const dup = dupNames.has(b.name) ? '<span class="mini-flag flag-warn">有同名副本</span>' : "";
  const legacy = b.format === "legacy" ? '<span class="mini-flag">旧格式 SKILL.md</span>' : "";
  const steps = stepSkeleton(b.body);
  const when = b.when ? clip(cleanSummary(b.when), 220) : "";
  const srcId = `doc-${__docNode++}-src`;
  const exp = attached[0] || null;
  const expParts = attached.map((e, k) => renderExpParts(e, `${idx}-${k}`));
  const tabs = [{ key: "sop", label: "主手册 SOP", count: steps.length ? `${steps.length} 步` : "" }];
  if (exp) {
    tabs.push({ key: "exp", label: "武器库", count: exp.name });
    tabs.push({ key: "presets", label: "预设", count: expParts[0].presetCount ? `${expParts[0].presetCount} 节` : "" });
  }
  const sopInner = `<div class="sec-title">定位 <span class="line"></span></div>
<div class="card"><div class="card-pad"><p class="desc-line">${esc(b.description || "（没写一句话定位）")}</p><p class="row-when"><span class="lbl">何时用</span>${esc(when || b.description || "")}</p></div></div>
${
    steps.length
      ? `<div class="sec-title" style="margin-top:20px">大致步骤 <span class="line"></span><span class="sec-hint">做到哪步看哪步；细节点「打开全文」</span></div>
<div class="steps-grid">${steps.map((s, i) => `<div class="step-card"><span class="step-n">${i + 1}</span><b>${esc(s)}</b></div>`).join("")}</div>
<p class="row-steps"><span class="lbl">流程</span>${steps.map((s) => esc(s)).join('<span class="arrow">→</span>')}</p>`
      : ""
  }
<div class="sec-title" style="margin-top:20px">主手册全文 <span class="line"></span></div>
<div class="card"><div class="card-pad fulltext-row"><span>正文不摊在架子上（太长）。要读全文、复制步骤或查边界 → 点右上角「打开全文」。</span></div></div>`;

  const tabNames = tabs.map((t) => t.key);
  const panels = [panelHtml("sop", tabNames[0] === "sop", sopInner)];
  if (exp) {
    panels.push(panelHtml("exp", false, expParts.map((p) => p.expHtml).join("\n")));
    panels.push(panelHtml("presets", false, expParts.map((p) => p.presetsHtml).join("\n")));
  }

  const typeLabel = manualTypeLabel(b.type);
  const sideRows = [
    ["类型", esc(typeLabel)],
    ["来源", source === "共享" ? "共享 · 只读" : "私有 · 可编辑"],
    ["关键词", `${(b.keywords || []).length} 个`],
    ["步骤", steps.length ? `${steps.length} 步` : "—"],
  ];
  if (exp) sideRows.push(["武器库", `<span class="mono">${esc(exp.name)}</span>`]);
  sideRows.push(["文件", `<span class="mono">${rel}</span>`]);
  const side = `${sideCard(sideRows)}${expParts.map((p) => p.quickHtml).join("")}`;

  const head = `<div class="crumbs">${source === "共享" ? "共享书库" : "私有手册"} <span>/</span> <b>${esc(b.title)}</b></div>
<div class="head"><div><h1>${esc(b.title)}</h1>
<div class="sub"><span class="pill blue">${esc(typeLabel)}</span><span class="mono sub-id">${esc(b.name)}</span><span class="pill">${source === "共享" ? "共享 · 只读" : "私有 · 可编辑"}</span>${legacy}${dup}${b.updated ? `<span class="sub-up">更新 ${esc(b.updated)}</span>` : ""}</div></div>
<div class="actions"><button type="button" class="btn primary doc-detail exp-detail" data-title="${esc(b.title)}" data-target="${srcId}">打开全文</button></div></div>`;
  return `<article class="book" data-book="${esc(bookKey(b, source))}" data-source="${source}" data-hay>
${head}
${tabsHtml(tabs)}
<div class="grid"><div class="grid-main">${panels.join("\n")}</div><aside class="side">${side}</aside></div>
<div class="doc-src" id="${srcId}" hidden="until-found">${mdMini(String(b.body || "").split(/\r?\n/).filter((l) => !isPickerLine(l)).join("\n"))}</div>
</article>`;
};

// 未挂靠的武器库（parent 缺失 / 主手册不在板上）：兜底成单独一项，别让它们从看板消失
const viewOfOrphanExp = (e, idx) => {
  const expParts = renderExpParts(e, `orphan-${idx}`);
  const tabs = [{ key: "exp", label: "武器库", count: e.name }];
  if (expParts.presetCount) tabs.push({ key: "presets", label: "预设", count: `${expParts.presetCount} 节` });
  const panels = [panelHtml("exp", true, expParts.expHtml)];
  if (expParts.presetCount) panels.push(panelHtml("presets", false, expParts.presetsHtml));
  const side = `${sideCard(
    [
      ["类型", "武器库（兜底）"],
      ["来源", e.source],
      ["parent", `<span class="mono">${esc(e.parent || "（缺）")}</span>`],
      ["文件", `<span class="mono">${esc(toPosix(path.relative(root, e.file)))}</span>`],
    ],
    "这本武器库"
  )}${expParts.quickHtml}`;
  const head = `<div class="crumbs">未挂靠的武器库 <span>/</span> <b>${esc(e.title)}</b></div>
<div class="head"><div><h1>${esc(e.title)}</h1>
<div class="sub"><span class="pill">武器库</span><span class="mono sub-id">${esc(e.name)}</span><span class="pill">${esc(e.source)}</span></div></div></div>
<p class="hint orphan-hint">parent 指向的作业手册不在板上（可能还没建、或名字对不上）；正常情况它会挂在主手册的「武器库 / 预设」标签页里。</p>`;
  return `<article class="book" data-book="${esc(e.name)}" data-source="武器库">
${head}
${tabsHtml(tabs)}
<div class="grid"><div class="grid-main">${panels.join("\n")}</div><aside class="side">${side}</aside></div>
</article>`;
};

const total = priv.length + shared.length;
const shownNames = new Set([...priv, ...shared].map((b) => String(b.name || "").toLowerCase()).filter(Boolean));
const orphanExps = exps.filter((e) => !shownNames.has(String(e.parent || "").toLowerCase()));

const navBtn = (id, title, idText, color, hay) =>
  `<button type="button" class="sheet nav-item" data-book="${esc(id)}" data-hay="${hay}" title="${esc(title)}"><span class="dot" style="background:${color}"></span><span class="nav-title">${esc(title)}</span><span class="nav-id mono">${esc(idText)}</span></button>`;

const hayOfBook = (b) => {
  const attached = expByParent.get(String(b.name || "").toLowerCase()) || [];
  return esc([b.name, b.title, b.description, b.when || "", b.body.slice(0, 6000), ...attached.map((e) => e.body.slice(0, 6000))].join(" ").replace(/ +\n/g, "\n")).toLowerCase();
};
const hayOfExp = (e) => esc([e.name, e.title, e.description, e.body.slice(0, 6000)].join(" ").toLowerCase());

let colorIdx = 0;
// 左栏标题去掉「· 作业手册 / · 武器库」尾巴，免得被截断；右侧详情页仍显示完整标题
const navTitle = (t) => String(t || "").replace(/\s*·\s*(作业手册|武器库)\s*$/, "");
// 共享书库按手册类型分组（整包手册 / 基础功能手册；没标类型的归「未标类型」，全是未标时退回一组「共享书库」）
const bookType = (b) => String(b.type || "").trim();
const sharedBundle = shared.filter((b) => bookType(b) === "整包手册");
const sharedBasic = shared.filter((b) => bookType(b) === "基础功能手册");
const sharedOther = shared.filter((b) => !MANUAL_TYPES.includes(bookType(b)));
const navShared = (list) => list.map((b) => navBtn(bookKey(b, "共享"), navTitle(b.title), b.name, colorOf(colorIdx++), hayOfBook(b))).join("\n");
const sharedNavBundle = navShared(sharedBundle);
const sharedNavBasic = navShared(sharedBasic);
const sharedNavOther = navShared(sharedOther);
const sharedTyped = sharedBundle.length + sharedBasic.length > 0;
const privNav = priv.map((b, i) => navBtn(b.name, navTitle(b.title), b.name, colorOf(colorIdx++), hayOfBook(b))).join("\n");
const orphanNav = orphanExps.map((e) => navBtn(e.name, navTitle(e.title), e.name, "#9a9aa0", hayOfExp(e))).join("\n");

const sharedViews = shared.map((b, i) => viewOfBook(b, "共享", `s${i}`)).join("\n");
const privViews = priv.map((b, i) => viewOfBook(b, "私有", `p${i}`)).join("\n");
const orphanViews = orphanExps.map((e, i) => viewOfOrphanExp(e, i)).join("\n");

const railGroup = (label, count, nav, cls) =>
  nav
    ? `<div class="rail-group"><div class="nav-label">${label} <span>${count} 本</span></div><div class="nav ${cls || ""}">${nav}</div></div>`
    : "";

const sharedRail = sharedTyped
  ? [
      railGroup("共享书库 · 整包手册", sharedBundle.length, sharedNavBundle),
      railGroup("共享书库 · 基础功能手册", sharedBasic.length, sharedNavBasic),
      railGroup("共享书库 · 未标类型", sharedOther.length, sharedNavOther),
    ].filter(Boolean).join("\n")
  : railGroup("共享书库", shared.length, sharedNavOther);

const views = total
  ? `<div class="books">${sharedViews}${privViews}${orphanViews}</div>`
  : `<div class="empty"><h2>手册架还是空的</h2><p>用 <code>node scripts/new.mjs &lt;场景名&gt; --id &lt;英文id&gt;</code> 建第一本，再跑 <code>node scripts/build.mjs</code>。</p></div>`;

const runtimeGuide = `<details class="rail-guide">
<summary>怎么用（对 AI 说这几句就行）</summary>
<ol class="runtime-flow">
<li><span class="n">1</span><div><b>照现成手册干活</b><em>「用 agent-playbook SKILL，按〈某某〉手册做。」</em></div></li>
<li><span class="n">2</span><div><b>用共享书库</b><em>「用 agent-playbook SKILL 共享书库里的〈某某〉。」</em></div></li>
<li><span class="n">3</span><div><b>把这次的活记成手册</b><em>「用 agent-playbook SKILL，把这阵子做的事记成手册（场景：___）。」</em></div></li>
<li><span class="n">4</span><div><b>不要某本了</b><em>「帮我删掉〈某某〉私有手册。」</em></div></li>
<li><span class="n">5</span><div><b>手册有缺漏 / 想改共享手册</b><em>反馈维护者（现阶段不提供复制到私有再改 / 回流）。</em></div></li>
<li><span class="n">6</span><div><b>查新版</b><em>命中时会顺手只读查一次，有新版会提示你。</em></div></li>
</ol>
<p class="runtime-note">它不替你干活、也不装工具：只把「这类活怎么做、做完交什么」写成手册，让 AI 下次照着做、做完直接交付。共享只读，同名时共享优先（私有同名不生效）；用户端复制共享到私有 / 回流已关闭；私有手册本机保存、不上传。</p>
</details>`;

const htmlDoc = `<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="color-scheme" content="light">
<title>Agent Playbook · 手册架</title>
<style>
:root{
  color-scheme:light;
  --bg:#f7f7f5; --surface:#ffffff; --ink:#1c1c1e; --muted:#6b6b70; --faint:#74747a;
  --hair:rgba(0,0,0,.08); --hair2:rgba(0,0,0,.05); --tint:#fafaf8;
  --accent:#2b59ff; --accent-soft:#eef2ff; --star:#c2410c; --star-bg:#fff1e8; --opt:#186a43; --opt-bg:#eaf4ee; --warn:#a16207; --warn-bg:#fdf5df;
  --radius:14px; --shadow:0 1px 2px rgba(0,0,0,.03);
}
*{box-sizing:border-box}
html{-webkit-text-size-adjust:100%}
body{margin:0;background:var(--bg);color:var(--ink);font:14px/1.55 "Segoe UI","PingFang SC","Microsoft YaHei",-apple-system,sans-serif;-webkit-font-smoothing:antialiased}
.mono{font-family:"Cascadia Code","SF Mono",Consolas,ui-monospace,monospace;font-size:11px}
code{font-family:"Cascadia Code","SF Mono",Consolas,ui-monospace,monospace;font-size:11.5px;background:#f1f1ee;border-radius:4px;padding:1px 4px}
a{color:var(--accent)}
button{font:inherit}
.app{display:grid;grid-template-columns:268px 1fr;min-height:100vh}
/* ── 左栏 ── */
.rail{background:#fbfbfa;border-right:1px solid var(--hair);padding:18px 14px;display:flex;flex-direction:column;gap:14px;position:sticky;top:0;height:100vh;overflow-y:auto}
.brand{display:flex;align-items:center;gap:10px;padding:2px 6px 4px}
.brand .logo{width:30px;height:30px;border-radius:9px;background:linear-gradient(135deg,#2b59ff,#7c9bff);color:#fff;display:flex;align-items:center;justify-content:center;font-weight:800;font-size:14px;letter-spacing:-.02em;flex:0 0 auto}
.brand b{font-size:14.5px;letter-spacing:-.01em;display:block;line-height:1.1}
.brand em{font-style:normal;font-size:11px;color:var(--faint)}
.search{display:flex;align-items:center;gap:8px;background:#fff;border:1px solid var(--hair);border-radius:10px;padding:0 10px;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.search input{flex:1;min-width:0;border:0;outline:0;background:transparent;padding:8px 0;color:var(--ink);font:inherit;font-size:12.5px}
.search input::placeholder{color:var(--faint)}
.search kbd{font:600 10.5px/1 "Segoe UI",sans-serif;color:var(--faint);border:1px solid var(--hair);border-radius:5px;padding:2px 5px;background:#fafafa}
.search-count{font-size:11px;color:var(--faint);padding:0 6px;min-height:15px}
.nav-label{font-size:10.5px;letter-spacing:.06em;color:var(--faint);padding:2px 8px;display:flex;justify-content:space-between}
.nav-label span{letter-spacing:0}
.nav{display:flex;flex-direction:column;gap:1px}
.nav-item{display:flex;align-items:center;gap:9px;padding:7px 9px;border:0;background:none;border-radius:9px;font-size:12.8px;color:#333;cursor:pointer;text-align:left;width:100%}
.nav-item:hover{background:rgba(0,0,0,.035)}
.nav-item.active{background:var(--accent-soft);color:#1b3fb8;font-weight:650}
.nav-item[hidden]{display:none}
.nav-item .dot{width:7px;height:7px;border-radius:50%;flex:0 0 auto}
.nav-title{flex:1;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nav-id{color:var(--faint);font-size:10px;max-width:96px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.nav-item.active .nav-id{color:#5a77d8}
.rail-guide{border-top:1px solid var(--hair);padding-top:10px;margin-top:2px;font-size:11.5px}
.rail-guide>summary{list-style:none;cursor:pointer;color:var(--muted);font-weight:600;font-size:11.5px;padding:2px 6px;display:flex;gap:6px;align-items:center}
.rail-guide>summary::-webkit-details-marker{display:none}
.rail-guide>summary::before{content:"\\25B8";font-size:9px;transition:transform .15s}
.rail-guide[open]>summary::before{transform:rotate(90deg)}
.runtime-flow{list-style:none;margin:8px 0 0;padding:0;display:flex;flex-direction:column;gap:6px}
.runtime-flow li{display:flex;gap:8px;align-items:flex-start;background:#fff;border:1px solid var(--hair2);border-radius:9px;padding:6px 8px}
.runtime-flow .n{flex:0 0 18px;height:18px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:10px;font-weight:700;background:var(--accent-soft);color:#1b3fb8}
.runtime-flow b{display:block;font-size:11.5px;font-weight:650}
.runtime-flow em{font-style:normal;display:block;font-size:10.8px;color:var(--muted);line-height:1.45}
.runtime-note{margin:8px 4px 0;font-size:10.8px;line-height:1.55;color:var(--muted)}
.rail-foot{margin-top:auto;border-top:1px solid var(--hair);padding-top:12px;font-size:11px;color:var(--faint);line-height:1.6}
/* ── 主区 ── */
.main{min-width:0;padding:26px 34px 46px;max-width:1180px;width:100%}
.book[hidden]{display:none}
.crumbs{font-size:11.5px;color:var(--faint);margin-bottom:12px;display:flex;gap:6px;align-items:center}
.crumbs b{color:var(--muted);font-weight:500}
.head{display:flex;align-items:flex-start;gap:16px;justify-content:space-between}
.head h1{margin:0;font-size:28px;letter-spacing:-.025em;line-height:1.15}
.sub{margin:7px 0 0;color:var(--muted);font-size:13px;display:flex;gap:8px;align-items:center;flex-wrap:wrap}
.sub-id{color:var(--faint);font-size:11px}
.sub-up{color:var(--faint);font-size:11.5px}
.pill{display:inline-flex;align-items:center;gap:4px;font-size:11px;padding:2px 8px;border-radius:999px;background:#efefec;color:#555;font-weight:600}
.pill.blue{background:var(--accent-soft);color:#1b3fb8}
.mini-flag{font-size:10px;font-weight:600;padding:1px 7px;border-radius:999px;background:#efefec;color:var(--muted)}
.mini-flag.flag-warn{background:rgba(255,149,0,.14);color:#8a4a00}
.actions{display:flex;gap:8px;flex:0 0 auto}
.btn{border:1px solid var(--hair);background:#fff;border-radius:9px;padding:7px 13px;font-size:12.5px;font-weight:600;color:var(--ink);cursor:pointer;box-shadow:0 1px 2px rgba(0,0,0,.03)}
.btn:hover{background:var(--tint)}
.btn.primary{background:#1c1c1e;color:#fff;border-color:#1c1c1e}
.btn.primary:hover{background:#333}
.tabs{display:flex;gap:4px;margin:22px 0 0;border-bottom:1px solid var(--hair);overflow-x:auto;scrollbar-width:none}
.tabs::-webkit-scrollbar{display:none}
.tab{padding:9px 14px 10px;font-size:13px;color:var(--muted);font-weight:600;border:0;border-bottom:2px solid transparent;margin-bottom:-1px;background:none;cursor:pointer;white-space:nowrap}
.tab:hover{color:var(--ink)}
.tab.active{color:var(--ink);border-bottom-color:var(--ink)}
.tab em{font-style:normal;font-size:10.5px;color:var(--faint);margin-left:5px;font-family:"Cascadia Code",Consolas,monospace;font-weight:400}
.tab-panel{display:none;margin-top:20px}
.tab-panel.active{display:block}
.grid{display:grid;grid-template-columns:minmax(0,1fr) 288px;gap:22px;align-items:start}
.grid-main{min-width:0}
.sec-title{font-size:12px;letter-spacing:.05em;color:var(--muted);font-weight:700;display:flex;align-items:center;gap:8px;margin:0 0 10px}
.sec-title .line{flex:1;height:1px;background:var(--hair)}
.sec-hint{font-weight:500;letter-spacing:0;color:var(--faint);font-size:11px}
.card{background:var(--surface);border:1px solid var(--hair);border-radius:var(--radius);box-shadow:var(--shadow)}
.card-pad{padding:16px 18px}
.desc-line{margin:0;color:var(--ink);font-size:13px;line-height:1.6}
.row-when{margin:8px 0 0;font-size:12.5px;line-height:1.55;color:var(--ink);opacity:.8}
.lbl{display:inline-block;margin-right:7px;font-size:10.5px;letter-spacing:.02em;color:var(--muted);opacity:.95}
.steps-grid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:10px}
.step-card{background:#fafaf8;border:1px solid var(--hair2);border-radius:11px;padding:11px 12px}
.step-card .step-n{width:20px;height:20px;border-radius:50%;background:#1c1c1e;color:#fff;font-size:11px;font-weight:700;display:flex;align-items:center;justify-content:center;margin-bottom:7px}
.step-card b{display:block;font-size:12.5px;line-height:1.45}
.row-steps{margin:10px 2px 0;font-size:11.5px;line-height:1.55;color:var(--muted)}
.row-steps .arrow{margin:0 5px;color:var(--faint)}
.fulltext-row{display:flex;align-items:center;gap:12px;justify-content:space-between;font-size:12.5px;color:var(--muted);flex-wrap:wrap}
/* 武器库 */
.exp-lede{margin:0 0 10px;font-size:12px;color:var(--muted);line-height:1.6}
.exp-quote p,.exp-quote blockquote{margin:4px 0;font-size:12px;color:var(--muted);line-height:1.6}
.exp-quote blockquote{border-left:3px solid var(--hair);padding:1px 10px}
.tool-group{display:flex;flex-direction:column;gap:14px}
.exp-section{display:flex;flex-direction:column;gap:10px}
.matrix-block{display:flex;flex-direction:column;gap:8px}
.exp-sub{margin:0;font-size:12px;letter-spacing:.02em;color:var(--muted);font-weight:700}
.tool-table-wrap table{min-width:1100px}
.tool-table-wrap td:first-child{white-space:nowrap}
.tool-table-wrap td:nth-child(2),.tool-table-wrap td:nth-child(5),.tool-table-wrap td:nth-child(8),.tool-table-wrap th:nth-child(2),.tool-table-wrap th:nth-child(5),.tool-table-wrap th:nth-child(8){white-space:nowrap}
.tool-table-wrap td:nth-child(3){min-width:160px}
.tool-table-wrap td:nth-child(4){min-width:230px}
.tool-table-wrap td:nth-child(6){min-width:170px}
.tool-table-wrap td:nth-child(7){min-width:120px}
.matrix-wrap{overflow-x:auto;margin:0}
.doc-table{margin:0}
.matrix-wrap table{border-collapse:collapse;width:100%;min-width:760px;font-size:11.6px}
.matrix-wrap th,.matrix-wrap td{padding:8px 9px;border-bottom:1px solid var(--hair2);text-align:left;vertical-align:top}
.matrix-wrap thead th{font-size:11px;color:var(--muted);font-weight:700;border-bottom:1px solid var(--hair);background:#fbfbfa;position:sticky;top:0;white-space:nowrap}
.matrix-wrap td:first-child{font-weight:600;font-size:11.8px;color:#222;width:150px}
.matrix-wrap tbody tr:last-child td{border-bottom:0}
/* 转置矩阵（整本一张：行 = 工具、列 = 功能）与工具表：表头 + 首列吸顶；旧小矩阵不进 matrix-grid */
.matrix-wrap.matrix-grid{max-height:78vh;overflow:auto}
.matrix-wrap.matrix-grid thead th{z-index:3}
.matrix-wrap.matrix-grid th:first-child,.matrix-wrap.matrix-grid td:first-child{position:sticky;left:0;z-index:4;background:var(--surface);box-shadow:1px 0 0 var(--hair2)}
.matrix-wrap.matrix-grid thead th:first-child{z-index:5;background:#fbfbfa}
/* 宽矩阵（>12 列）：列宽收窄、格内换行，首列定宽 */
.matrix-wrap.matrix-wide table{width:max-content;min-width:100%}
.matrix-wrap.matrix-wide thead th{white-space:normal;vertical-align:bottom;min-width:112px;max-width:220px}
.matrix-wrap.matrix-wide td{min-width:112px;max-width:220px}
.matrix-wrap.matrix-wide th:first-child,.matrix-wrap.matrix-wide td:first-child{width:140px;min-width:140px;max-width:140px;white-space:normal;overflow-wrap:anywhere}
.mk{font-weight:800;margin-right:3px}
.mk-star{color:var(--star)}
.mk-opt{color:var(--opt)}
.mk-warn{color:var(--warn)}
.matrix-note{margin-top:10px;border-top:1px solid var(--hair2);padding-top:9px;font-size:11.4px;color:var(--muted);line-height:1.6}
.matrix-note p{margin:2px 0}
.matrix-note ul{margin:2px 0;padding-left:16px}
.tool-stack{padding-top:8px;padding-bottom:8px}
.tool-block{border:1px solid var(--hair);border-radius:11px;margin:6px 0;background:#fdfdfc;overflow:hidden}
.tool-block>summary{list-style:none;cursor:pointer;padding:11px 13px;position:relative}
.tool-block>summary::-webkit-details-marker{display:none}
.tool-block>summary:hover{background:#f7f7f4}
.tool-block h4{margin:0;padding-right:24px;font-size:12.5px;display:flex;gap:7px;align-items:center;flex-wrap:wrap;font-weight:650}
.tool-block>summary h4::after{content:"\\25B8";position:absolute;right:13px;top:13px;color:var(--muted);font-size:10px;transition:transform .15s}
.tool-block[open]>summary h4::after{transform:rotate(90deg)}
.tool-block[open]>summary{border-bottom:1px solid var(--hair)}
.tool-body{padding:8px 13px 11px}
.tool-name{font-weight:700}
.tool-desc{font-weight:400;color:var(--muted);font-size:11.8px;line-height:1.5}
.lv{font-size:10px;font-weight:800;border-radius:5px;padding:1px 5px;white-space:nowrap}
.lv-star{background:var(--star-bg);color:var(--star)}
.lv-opt{background:var(--opt-bg);color:var(--opt)}
.lv-warn{background:var(--warn-bg);color:var(--warn)}
.tool-block p{margin:3px 0 0;font-size:11.6px;color:var(--muted);line-height:1.55}
.tool-block ul,.tool-block ol{margin:4px 0 0;padding-left:17px;font-size:11.6px;color:var(--muted);line-height:1.6}
.tool-block li{margin:2px 0}
.tool-block code{font-size:10.6px;background:#f1f1ee}
/* 预设 */
.preset-group{margin-bottom:20px}
.preset-group:last-child{margin-bottom:0}
.exp-node{border:1px solid var(--hair);border-radius:11px;background:#fff;margin:8px 0;box-shadow:var(--shadow)}
.exp-node>summary{list-style:none;cursor:pointer;padding:10px 13px;display:flex;gap:9px;align-items:baseline;flex-wrap:wrap}
.exp-node>summary::-webkit-details-marker{display:none}
.exp-node>summary::before{content:"\\25B8";font-size:10px;color:var(--muted);transition:transform .15s}
.exp-node[open]>summary::before{transform:rotate(90deg)}
.exp-title{font-size:12.8px;font-weight:650}
.exp-preview{flex:1 1 160px;min-width:0;color:var(--muted);font-size:11.5px;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
.exp-node-body{padding:2px 14px 12px;font-size:12px;line-height:1.62;color:var(--ink)}
.exp-node-body p{margin:4px 0}
.exp-node-body ul,.exp-node-body ol{margin:4px 0;padding-left:18px}
.exp-node-body li{margin:2px 0}
.exp-node-body strong{font-weight:650}
.exp-node-body blockquote{margin:6px 0;padding:2px 10px;border-left:3px solid var(--hair);color:var(--muted);font-size:11.8px}
.exp-node-body .doc-h{margin:10px 0 4px;font-size:12.5px}
.preset-intro{border-bottom:1px dashed var(--hair);padding-bottom:6px;margin-bottom:6px}
.preset-sub{border-top:1px dashed var(--hair);padding-top:8px;margin-top:8px}
.preset-sub:first-child{border-top:0;padding-top:0;margin-top:0}
.preset-sub-title{font-size:12.5px;font-weight:650;margin-bottom:2px}
.hint{color:var(--muted);font-size:12.5px;margin:6px 2px}
/* 右栏 */
.side{display:flex;flex-direction:column;gap:14px}
.side-card{margin:0}
.meta-row{display:flex;justify-content:space-between;gap:10px;font-size:11.6px;padding:6px 0;border-bottom:1px solid var(--hair2);color:var(--muted)}
.meta-row:last-child{border-bottom:0}
.meta-row b{color:var(--ink);font-weight:600;text-align:right;overflow-wrap:anywhere}
.preset-list{display:flex;flex-direction:column;gap:2px}
.preset-jump{display:flex;gap:8px;align-items:baseline;border:0;background:none;border-radius:8px;padding:5px 4px;text-align:left;cursor:pointer;font-size:12px;color:var(--ink);width:100%}
.preset-jump:hover{background:var(--tint)}
.pj-code{font-family:"Cascadia Code",Consolas,monospace;font-size:10px;font-weight:700;color:var(--accent);background:var(--accent-soft);border-radius:5px;padding:1px 5px;flex:0 0 auto}
.pj-name{flex:1;min-width:0}
/* 抽屉 */
.drawer{position:fixed;inset:0;z-index:90;pointer-events:none}
.drawer-scrim{position:absolute;inset:0;background:rgba(0,0,0,.28);opacity:0;transition:opacity .2s;pointer-events:none}
.drawer-panel{position:absolute;top:0;right:0;height:100%;width:min(560px,94vw);background:var(--bg);box-shadow:-8px 0 30px rgba(0,0,0,.16);transform:translateX(100%);transition:transform .24s ease;display:flex;flex-direction:column;pointer-events:auto}
.drawer.open{pointer-events:auto}
.drawer.open .drawer-scrim{opacity:1;pointer-events:auto}
.drawer.open .drawer-panel{transform:translateX(0)}
.drawer-head{display:flex;align-items:center;justify-content:space-between;gap:10px;padding:16px 18px;border-bottom:1px solid var(--hair);background:#fff}
.drawer-head h2{font-size:15px;font-weight:650;margin:0}
.drawer-close{border:0;background:#efefec;color:var(--ink);width:30px;height:30px;border-radius:50%;font-size:18px;line-height:1;cursor:pointer;flex:0 0 auto}
.drawer-body{overflow:auto;padding:16px 20px 40px;font-size:13px;line-height:1.65;background:#fff}
.drawer-body ul,.drawer-body ol{padding-left:20px}
.drawer-body p{margin:6px 0}
.drawer-body blockquote{border-left:3px solid var(--hair);padding:2px 10px;color:var(--muted);margin:8px 0}
.drawer-body .exp-sub,.drawer-body strong{font-weight:650}
.drawer-body .doc-h{margin:14px 0 4px;font-size:13px;font-weight:650}
.drawer-body .doc-h:first-child{margin-top:0}
.drawer-body .doc-table{overflow-x:auto;margin:8px 0}
.drawer-body .doc-table table{border-collapse:collapse;width:100%;font-size:12px}
.drawer-body .doc-table th,.drawer-body .doc-table td{border:1px solid var(--hair);padding:5px 8px;text-align:left;vertical-align:top}
.drawer-body .doc-table th{background:var(--tint);font-weight:650;white-space:nowrap}
.drawer-body hr{border:0;border-top:1px solid var(--hair);margin:14px 0}
body.drawer-lock{overflow:hidden}
.empty{border:1px solid var(--hair);border-radius:20px;background:var(--surface);box-shadow:var(--shadow);padding:34px;text-align:center;color:var(--muted);margin-top:22px}
.empty h2{margin:0 0 6px;color:var(--ink);font-size:17px}
.orphan-hint{margin:-2px 0 0}
.doc-src,.exp-detail-src{position:relative}
@media(max-width:1040px){.grid{grid-template-columns:1fr}.side{display:grid;grid-template-columns:1fr 1fr;align-items:start}.steps-grid{grid-template-columns:repeat(2,minmax(0,1fr))}}
@media(max-width:860px){.app{grid-template-columns:1fr}.rail{position:static;height:auto;border-right:0;border-bottom:1px solid var(--hair);padding:14px}.nav{flex-direction:row;flex-wrap:wrap}.nav-item{width:auto}.main{padding:20px 16px 40px}}
:focus-visible{outline:2px solid var(--accent);outline-offset:2px;border-radius:6px}
.search:focus-within{border-color:var(--accent);box-shadow:0 0 0 3px var(--accent-soft)}
.search input:focus-visible{outline:0}
::selection{background:var(--accent-soft);color:var(--ink)}
@media(prefers-reduced-motion:reduce){*{transition:none!important}}
</style></head><body>
<div class="app">
<aside class="rail">
<div class="brand"><div class="logo">AP</div><div><b>Agent Playbook</b><em>手册架 · 工作台</em></div></div>
<div class="search"><input id="q" type="search" placeholder="搜手册 / 武器 / 预设…" aria-label="搜索手册"><kbd>/</kbd></div>
<div class="search-count" id="count"></div>
${sharedRail}
${railGroup("私有手册", priv.length, privNav)}
${orphanNav ? railGroup("未挂靠的武器库", orphanExps.length, orphanNav) : ""}
${runtimeGuide}
<div class="rail-foot">共享 ${shared.length} · 私有 ${priv.length}${exps.length ? ` · 武器库 ${exps.length}` : ""}<br>生成于 ${fmtTime(new Date())}<br>改完手册跑 <code>finish.mjs</code> 即更新${libDir ? `<br>共享库：${esc(toPosix(libDir))}` : "<br>（未挂共享库）"}</div>
</aside>
<main class="main" id="main">
${views}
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
(function(){
  var store=null;try{localStorage.setItem('__pb','1');localStorage.removeItem('__pb');store=localStorage;}catch(e){store=null;}
  var books=[].slice.call(document.querySelectorAll('.book'));
  var navs=[].slice.call(document.querySelectorAll('.rail .sheet'));
  var q=document.getElementById('q'),count=document.getElementById('count');
  function visibleBooks(){return navs.filter(function(n){return !n.hidden;});}
  function select(id,keepHash){
    var found=false;
    books.forEach(function(b){var on=b.getAttribute('data-book')===id;b.hidden=!on;if(on)found=true;});
    navs.forEach(function(n){n.classList.toggle('active',n.getAttribute('data-book')===id);});
    if(!found&&books[0]){books[0].hidden=false;navs.forEach(function(n){n.classList.toggle('active',n.getAttribute('data-book')===books[0].getAttribute('data-book'));});}
    if(!keepHash){try{history.replaceState(null,'','#'+encodeURIComponent(id));}catch(e){location.hash=encodeURIComponent(id);}}
    var m=document.getElementById('main');if(m)m.scrollTop=0;window.scrollTo(0,0);
  }
  function filter(){
    var v=(q&&q.value||'').trim().toLowerCase(),n=0;
    navs.forEach(function(el){var hit=!v||(el.getAttribute('data-hay')||'').indexOf(v)>=0;el.hidden=!hit;if(hit)n++;});
    if(count)count.textContent=(v?n+' / '+navs.length+' 本':'');
    if(v){
      var act=navs.filter(function(el){return el.classList.contains('active');})[0];
      if(!act||act.hidden){var first=visibleBooks()[0];if(first)select(first.getAttribute('data-book'),true);}
    }
  }
  navs.forEach(function(el){el.addEventListener('click',function(){select(el.getAttribute('data-book'));});});
  if(q)q.addEventListener('input',filter);
  document.addEventListener('keydown',function(e){if((e.key==='/'||e.key==='／')&&document.activeElement!==q&&!/^(INPUT|TEXTAREA)$/.test(document.activeElement.tagName)){e.preventDefault();if(q)q.focus();}});
  // 标签页
  document.addEventListener('click',function(e){
    var t=e.target.closest?e.target.closest('.tab'):null;
    if(t){
      var book=t.closest('.book');if(!book)return;
      var key=t.getAttribute('data-tab');
      [].slice.call(book.querySelectorAll('.tab')).forEach(function(x){var on=x===t;x.classList.toggle('active',on);x.setAttribute('aria-selected',on?'true':'false');});
      [].slice.call(book.querySelectorAll('.tab-panel')).forEach(function(p){p.classList.toggle('active',p.getAttribute('data-panel')===key);});
      return;
    }
    var j=e.target.closest?e.target.closest('.preset-jump'):null;
    if(j){
      var bk=j.closest('.book');if(!bk)return;
      var tab=bk.querySelector('.tab[data-tab="presets"]');
      if(tab)tab.click();
      var d=document.getElementById(j.getAttribute('data-preset'));
      if(d){d.open=true;if(d.scrollIntoView)d.scrollIntoView({block:'center'});}
      return;
    }
  });
  // 预设折叠记忆
  [].slice.call(document.querySelectorAll('details.preset-sec')).forEach(function(d){
    var k='pb:'+d.getAttribute('data-key');
    if(store){var v=store.getItem(k);if(v==='1')d.open=true;else if(v==='0')d.open=false;}
    d.addEventListener('toggle',function(){try{if(store)store.setItem(k,d.open?'1':'0');}catch(e){}});
  });
  // 抽屉（全文）
  var drawer=document.getElementById('drawer'),dbody=document.getElementById('drawer-body'),dtitle=document.getElementById('drawer-title');
  var drawerLast=null;
  function openDrawer(title,targetId){var src=document.getElementById(targetId);if(!src||!drawer)return;drawerLast=document.activeElement;dtitle.textContent=title||'';dbody.innerHTML=src.innerHTML;drawer.classList.add('open');drawer.setAttribute('aria-hidden','false');document.body.classList.add('drawer-lock');dbody.scrollTop=0;var c=drawer.querySelector('.drawer-close');if(c)c.focus();}
  function closeDrawer(){if(!drawer||!drawer.classList.contains('open'))return;drawer.classList.remove('open');drawer.setAttribute('aria-hidden','true');document.body.classList.remove('drawer-lock');if(drawerLast&&drawerLast.focus){try{drawerLast.focus();}catch(e){}drawerLast=null;}}
  document.addEventListener('click',function(e){
    var b=e.target.closest?e.target.closest('.doc-detail'):null;
    if(b){e.preventDefault();e.stopPropagation();openDrawer(b.getAttribute('data-title'),b.getAttribute('data-target'));return;}
    if(e.target.closest&&(e.target.closest('.drawer-close')||e.target.closest('.drawer-scrim'))){closeDrawer();}
  });
  // Ctrl+F 命中折叠/抽屉里的文字时（hidden="until-found" → beforematch）：直接打开详情抽屉，
  // 再把源节点恢复成「仅搜索可见」，保证页内查找不失效、又不会把正文摊在页面上。
  document.addEventListener('beforematch', function(e){
    var el=e.target;
    if(!el||!el.id)return;
    var b=document.querySelector('.doc-detail[data-target="'+el.id+'"]');
    if(b)openDrawer(b.getAttribute('data-title'),el.id);
    requestAnimationFrame(function(){el.hidden=false;el.setAttribute('hidden','until-found');});
  },true);
  document.addEventListener('keydown',function(e){
    if(e.key==='Escape'){closeDrawer();return;}
    if(e.key==='Tab'&&drawer&&drawer.classList.contains('open')){
      var p=drawer.querySelector('.drawer-panel'),f=[].slice.call(p.querySelectorAll('a[href],button:not([disabled]),input,summary,[tabindex]:not([tabindex="-1"])')).filter(function(x){return x.offsetParent!==null;});
      if(!f.length)return;var first=f[0],last=f[f.length-1];
      if(e.shiftKey&&document.activeElement===first){e.preventDefault();last.focus();}
      else if(!e.shiftKey&&document.activeElement===last){e.preventDefault();first.focus();}
    }
  });
  // 初始选中：hash → 否则最后一个可见项上一本 → 否则第一本
  var initial='';try{initial=decodeURIComponent((location.hash||'').replace(/^#/,''));}catch(e){initial='';}
  var has=navs.some(function(n){return n.getAttribute('data-book')===initial;});
  if(has)select(initial,true);else if(navs[0])select(navs[0].getAttribute('data-book'),true);
  filter();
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
console.log(`已生成看板：${toPosix(path.relative(root, out))}（共享 ${shared.length} 本 · 私有 ${priv.length} 本${exps.length ? ` · 武器库 ${exps.length} 本（已并入主手册标签页）` : ""}）`);
if (dupNames.size) console.log(`[..] 私有与共享有同名手册：${[...dupNames].join("、")}（同名时共享那本生效，私有同名不生效）`);
if (broken.length) console.log(`[!] ${broken.length} 本读不出来，未上板：${broken.map((b) => b.rel).join("、")}`);

#!/usr/bin/env node
/**
 * 通用规则同步：SKILL.md 里的「通用规则」块是单源 → 同步到每本作业手册的 §二 与两份手册模板。
 *
 *   node scripts/sync-rules.mjs           同步（有改动的写回）
 *   node scripts/sync-rules.mjs --check   只比对不改；有不一致 exit 1（smoke / CI 用）
 *
 * 同步谁：templates/MANUAL.basic|bundle.template.md、library/ 下的共享主手册、仓库 manuals/ 下的私有主手册
 *   —— 只替换文件里已有的「> **通用规则」块（连续的 `>` 行）；没有这块的手册不动（维护手册 / 旧格式手册）。
 *   —— 块里的 `<本手册id>` 按各自的 frontmatter name 替换（模板里替换成 `{{name}}`）。
 * finish.mjs 收尾时自动跑（先同步 → 再重建快照 / 看板 / check）；所以改规则只改 SKILL.md 一处。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { fillRulesBlock, readManuals, readManualsFrom, readRulesBlock, resolveRoot, toPosix } from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const skillDir = path.resolve(here, "..");
const root = resolveRoot();
const checkOnly = process.argv.includes("--check");

const block = readRulesBlock(skillDir);
if (!block) {
  console.error(`[sync-rules] 找不到 SKILL.md 的「> **通用规则」块（${toPosix(path.join(skillDir, "SKILL.md"))}）`);
  process.exit(1);
}

/** 把 text 里现有的通用规则块（从 `> **通用规则` 起的连续 `>` 行）换成 expected。没有这块 → found=false 原样返回。 */
function replaceBlock(text, expected) {
  const eol = text.includes("\r\n") ? "\r\n" : "\n";
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const start = lines.findIndex((l) => /^>\s*\*\*通用规则/.test(l));
  if (start < 0) return { text, found: false };
  let end = start;
  while (end < lines.length && /^>/.test(lines[end])) end++;
  const next = [...lines.slice(0, start), ...expected.split("\n"), ...lines.slice(end)];
  return { text: next.join(eol), found: true };
}

// —— 目标清单：模板 → 共享主手册 → 仓库私有主手册 ——
const targets = [];
const tplDir = path.join(skillDir, "templates");
for (const name of ["MANUAL.basic.template.md", "MANUAL.bundle.template.md"]) {
  const file = path.join(tplDir, name);
  if (fs.existsSync(file)) targets.push({ file, id: "{{name}}", kind: "模板" });
}
const library = path.join(skillDir, "library");
if (fs.existsSync(library)) {
  for (const b of readManualsFrom(library, library, { skipTopLevelFiles: true })) {
    if (b.error || String(b.kind || "").toLowerCase() === "experience") continue;
    targets.push({ file: b.file, id: String(b.name || ""), kind: "共享手册" });
  }
}
for (const b of readManuals(root)) {
  if (b.error || String(b.kind || "").toLowerCase() === "experience") continue;
  targets.push({ file: b.file, id: String(b.name || ""), kind: "私有手册" });
}

const changed = [];
let synced = 0;
let skipped = 0;
for (const t of targets) {
  if (!t.id) continue;
  const raw = fs.readFileSync(t.file, "utf8");
  const { text, found } = replaceBlock(raw, fillRulesBlock(block, t.id));
  if (!found) {
    skipped++;
    continue;
  }
  synced++;
  if (text !== raw) {
    changed.push(t);
    if (!checkOnly) fs.writeFileSync(t.file, text, "utf8");
  }
}

const rel = (f) => toPosix(path.relative(root, f));
const countByKind = (kind) => changed.filter((t) => t.kind === kind).length;

if (checkOnly) {
  if (changed.length) {
    console.log(`通用规则与 SKILL.md 不一致：${changed.length} 处（跑 node scripts/sync-rules.mjs 或 finish.mjs 同步）`);
    for (const t of changed) console.log(`  - [${t.kind}] ${rel(t.file)}`);
    process.exit(1);
  }
  console.log(`通用规则一致：${synced} 处（共享 / 私有 / 模板）`);
  process.exit(0);
}

if (changed.length) {
  const parts = [];
  if (countByKind("共享手册")) parts.push(`共享手册 ${countByKind("共享手册")}`);
  if (countByKind("模板")) parts.push(`模板 ${countByKind("模板")}`);
  if (countByKind("私有手册")) parts.push(`私有手册 ${countByKind("私有手册")}`);
  console.log(`通用规则已从 SKILL.md 同步：${changed.length} 处（${parts.join(" · ")}）`);
  for (const t of changed) console.log(`  - [${t.kind}] ${rel(t.file)}`);
} else {
  console.log(`通用规则已是最新（${synced} 处与 SKILL.md 一致${skipped ? `；${skipped} 本没有这块、跳过` : ""}）`);
}

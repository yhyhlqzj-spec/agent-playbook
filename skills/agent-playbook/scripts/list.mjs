#!/usr/bin/env node
/**
 * 列出手册，方便 agent 挑对的用。
 *
 *   node scripts/list.mjs            全部
 *   node scripts/list.mjs 字幕       只看描述里含"字幕"的
 */
import { readManuals, resolveRoot } from "./lib.mjs";

const kw = process.argv.slice(2).join(" ").trim();
const all = readManuals(resolveRoot());
const broken = all.filter((b) => b.error);
const books = all.filter((b) => !b.error);
const hit = kw
  ? books.filter((b) => `${b.name} ${b.title} ${b.description}`.toLowerCase().includes(kw.toLowerCase()))
  : books;

if (hit.length === 0) {
  console.log(kw ? `没有匹配「${kw}」的手册` : "还没有手册");
  process.exit(0);
}

for (const b of hit) {
  const flags = [];
  if (!b.name) flags.push("缺 name");
  if (!b.description) flags.push("缺 description");
  console.log(`- ${b.title}  [${b.name || "?"}]${flags.length ? `  ⚠ ${flags.join("、")}` : ""}`);
  console.log(`  ${b.description || "（没有 description，agent 匹配不上）"}`);
  console.log(`  ${b.rel}`);
}
console.log(`\n共 ${hit.length} 本`);
if (broken.length) console.log(`[!] 另有 ${broken.length} 本读不出来：${broken.map((b) => b.rel).join("、")}`);

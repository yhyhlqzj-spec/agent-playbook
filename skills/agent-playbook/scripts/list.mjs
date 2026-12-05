#!/usr/bin/env node
/**
 * 列出手册，方便 agent 挑对的用。
 *
 *   node scripts/list.mjs            全部（私有 + 共享）
 *   node scripts/list.mjs 字幕       只看描述里含"字幕"的
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot } from "./lib.mjs";

const kw = process.argv.slice(2).join(" ").trim();
const root = resolveRoot();
const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libDir = resolveLibraryDir(skillDir, root);

const priv = readManuals(root).filter((b) => !b.error).map((b) => ({ ...b, source: "私有" }));
const shared = libDir
  ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error).map((b) => ({ ...b, source: "共享" }))
  : [];

const hit = [...priv, ...shared].filter((b) =>
  kw ? `${b.name} ${b.title} ${b.description}`.toLowerCase().includes(kw.toLowerCase()) : true,
);

if (hit.length === 0) {
  console.log(kw ? `没有匹配「${kw}」的手册` : "还没有手册");
  process.exit(0);
}

for (const b of hit) {
  const legacy = b.format === "legacy" ? " · 旧格式 SKILL.md" : "";
  console.log(`- ${b.title}  [${b.name}]（${b.source}${legacy}）`);
  console.log(`  ${b.description}`);
  console.log(`  ${b.source === "共享" && libDir ? `${libDir}/${b.rel}` : b.rel}`);
}
console.log(`\n共 ${hit.length} 本（私有 ${priv.length} · 共享 ${shared.length}）`);

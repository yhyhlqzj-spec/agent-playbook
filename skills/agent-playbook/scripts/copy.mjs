#!/usr/bin/env node
/**
 * 把共享书库里的手册复制到私有 manuals/，同名、不加后缀。
 *
 *   node scripts/copy.mjs <手册名或关键词>
 *
 * 复制后就是你的私有手册，随便改；删掉私有那本，就回到共享原版。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot, toPosix } from "./lib.mjs";

const keyword = process.argv.slice(2).join(" ").trim();
if (!keyword) {
  console.error("用法：node scripts/copy.mjs <手册名或关键词>");
  process.exit(1);
}

const root = resolveRoot();
const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libDir = resolveLibraryDir(skillDir, root);
if (!libDir) {
  console.error("没有找到共享书库（library/）。装好技能再来。");
  process.exit(1);
}

const shared = readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error);
const exact = shared.filter((b) => b.name === keyword);
const hit = exact.length ? exact : shared.filter((b) => `${b.name} ${b.title}`.toLowerCase().includes(keyword.toLowerCase()));

if (hit.length === 0) {
  console.error(`共享书库里没有匹配「${keyword}」的手册。`);
  console.error(`现有：${shared.map((b) => `${b.name}（${b.title}）`).join("；") || "（空）"}`);
  process.exit(1);
}
if (hit.length > 1) {
  console.error(`「${keyword}」匹配到多本，请用完整 name 再试：`);
  for (const b of hit) console.error(`  - ${b.name}（${b.title}）→ ${b.rel}`);
  process.exit(1);
}

const book = hit[0];
const scene = path.basename(path.dirname(book.file));
const destDir = path.join(root, "manuals", scene);
const destFile = path.join(destDir, `${book.name}.md`);

if (readManuals(root).some((b) => !b.error && b.name === book.name)) {
  console.error(`私有里已经有同名手册（${book.name}）。要改就直接改那本，或先删掉再复制。`);
  process.exit(1);
}
if (fs.existsSync(destFile)) {
  console.error(`目标已存在：${toPosix(path.relative(root, destFile))}（要覆盖就先删掉它）`);
  process.exit(1);
}

try {
  fs.mkdirSync(destDir, { recursive: true });
  fs.copyFileSync(book.file, destFile);
} catch (err) {
  console.error(`复制失败：${String(err.message).split("\n")[0]}`);
  process.exit(1);
}

console.log(`已复制到私有：${toPosix(path.relative(root, destFile))}（name 仍是 ${book.name}，改不好删掉即可回到共享原版）`);

// 连带复制附属经验手册（主手册 + 它的 exp 当一组走）
const expSrc = path.join(path.dirname(book.file), `${book.name}-exp.md`);
if (fs.existsSync(expSrc)) {
  const expDest = path.join(destDir, `${book.name}-exp.md`);
  if (!fs.existsSync(expDest)) {
    try {
      fs.copyFileSync(expSrc, expDest);
      console.log(`已连带复制附属经验手册：${toPosix(path.relative(root, expDest))}`);
    } catch (err) {
      console.warn(`[!] 主手册已复制，但连带复制经验手册失败：${String(err.message).split("\n")[0]}`);
    }
  } else {
    console.log(`附属经验手册已存在，未覆盖：${toPosix(path.relative(root, expDest))}`);
  }
}

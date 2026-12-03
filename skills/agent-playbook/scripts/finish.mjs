#!/usr/bin/env node
/**
 * 收尾回流：任务结束时跑这一条，别漏。
 *
 *   node scripts/finish.mjs
 *
 * 顺序：重建看板 → 自检 → 打印清单。自检不过就退出码 1，别当交付完成。
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readManuals, resolveRoot } from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = resolveRoot();
const run = (script, extra = []) =>
  execFileSync(process.execPath, [path.join(here, script), ...extra], { cwd: root, stdio: "inherit" });

run("build.mjs");

let failed = false;
try {
  run("check.mjs");
} catch {
  failed = true;
}

const books = readManuals(root);
console.log(`手册清单（${books.length} 本）：`);
for (const b of books) console.log(`  - ${b.title} → ${b.rel}`);
console.log(`看板：${fs.existsSync(path.join(root, "看板.html")) ? "看板.html（双击打开）" : "未生成"}`);

process.exit(failed ? 1 : 0);

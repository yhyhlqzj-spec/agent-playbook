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
import { pendingSignals, readManuals, readManualsFrom, readSignals, resolveLibraryDir, resolveRoot } from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const skillDir = path.resolve(here, "..");
const root = resolveRoot();
const run = (script, extra = []) =>
  execFileSync(process.execPath, [path.join(here, script), ...extra], { cwd: root, stdio: "inherit" });

try {
  run("build.mjs");
} catch (err) {
  console.error(`看板生成失败：${String(err.message).split("\n")[0]}`);
  console.error("常见原因：manuals/ 或 看板.html 被占用/没有写权限。");
  process.exit(1);
}

let failed = false;
try {
  run("check.mjs");
} catch {
  failed = true;
}

const priv = readManuals(root).filter((b) => !b.error);
const libDir = resolveLibraryDir(skillDir, root);
const shared = libDir ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error) : [];

if (priv.length + shared.length === 0) {
  console.error("");
  console.error(`[!!] ${root} 下没有找到任何手册。`);
  console.error("     要么还没建（先跑 new.mjs），要么你在别的目录里执行了（回到有 manuals/ 的项目根）。");
  process.exit(1);
}
console.log(`手册清单（私有 ${priv.length} 本 · 共享 ${shared.length} 本）：`);
for (const b of priv) console.log(`  - [私有] ${b.title} → ${b.rel}`);
for (const b of shared) console.log(`  - [共享] ${b.title} → ${path.join(libDir, b.rel)}`);
console.log(`看板：${fs.existsSync(path.join(root, "看板.html")) ? "看板.html（双击打开）" : "未生成"}`);

const signals = readSignals(root);
const pending = pendingSignals(signals, priv);
if (pending.size) {
  const hot = [...pending].filter(([, n]) => n >= 2);
  const warm = [...pending].filter(([, n]) => n < 2);
  if (hot.length) console.log(`待升级（≥2 条信号）：${hot.map(([name, n]) => `${name}（${n}）`).join("、")}`);
  if (warm.length) console.log(`有信号（先记着）：${warm.map(([name, n]) => `${name}（${n}）`).join("、")}`);
}
const sharedSignals = signals.filter((s) => s.source === "shared");
if (sharedSignals.length) console.log(`共享手册信号 ${sharedSignals.length} 条（共享只读、只在开发端升级：请把改进反馈维护者，用户端不自动待升级）`);
const missing = signals.filter((s) => s.signal === "missing");
if (missing.length) console.log(`缺手册信号：${missing.length} 条（有重复的活还没有对应手册）`);

// 顺手把面板打开给用户看（只在 Orca 里真开标签；失败不影响自检结论）
try {
  run("open.mjs", ["--auto"]);
} catch {
  // 打开失败不算交付失败，链接已经在上面打印过了
}

process.exit(failed ? 1 : 0);

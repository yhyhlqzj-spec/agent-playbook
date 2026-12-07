#!/usr/bin/env node
/**
 * 记一条手册使用信号 / 列出 / 关闭信号（不是记忆，不改手册）。
 *
 *   node scripts/log.mjs --manual <name> --signal gap|wrong|better|missing|tool --note "一句说明"
 *   node scripts/log.mjs --manual <name> --list                 # 列这本还没处理的信号（带 id）
 *   node scripts/log.mjs --manual <name> --resolve              # 关掉这本全部信号
 *   node scripts/log.mjs --resolve <id> [<id>...]               # 按条关掉
 *
 * 什么时候记：用了手册，发现缺口 / 有更好方法 / 该有手册却没有 / 工具没找对。
 * 手册跑不通 / 写错 → 直接改手册，不必记信号。
 * 同一本累计 2 条 → finish/看板标「待升级」提醒回头处理；修好后用 --resolve 关掉（可按条）。
 * 只对私有手册计数；共享手册只在开发端升级，用户端不自动待升级。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot, signalsPath } from "./lib.mjs";

const args = process.argv.slice(2);
const has = (f) => args.includes(f);
const val = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? String(args[i + 1] || "").trim() : "";
};

const root = resolveRoot();
const file = signalsPath(root);
const readRecords = () => {
  if (!fs.existsSync(file)) return [];
  return fs.readFileSync(file, "utf8").split(/\r?\n/).filter((l) => l.trim()).map((line) => {
    try { return JSON.parse(line); } catch { return null; }
  });
};
const save = (arr) => {
  const good = arr.filter(Boolean).map((o) => JSON.stringify(o));
  fs.writeFileSync(file, good.length ? good.join("\n") + "\n" : "", "utf8");
};

// --resolve：关掉信号（按 id，或 --manual 关掉整本）
if (has("--resolve")) {
  const ids = [];
  const ri = args.indexOf("--resolve");
  for (let j = ri + 1; j < args.length && !args[j].startsWith("--"); j++) ids.push(args[j]);
  const m = val("--manual");
  if (!ids.length && !m) {
    console.error("--resolve 需要 id，或配 --manual 关掉整本");
    process.exit(1);
  }
  const records = readRecords();
  const before = records.filter(Boolean).length;
  const keep = records.filter((o) => {
    if (!o) return false;
    if (ids.length) return !ids.includes(o.id);
    return o.manual !== m;
  });
  save(keep);
  console.log(`已关闭 ${before - keep.filter(Boolean).length} 条信号${ids.length ? `（id: ${ids.join(", ")}）` : `（${m} 全部）`}。`);
  process.exit(0);
}

// --list：列这本来处理的信号
if (has("--list")) {
  const m = val("--manual");
  if (!m) {
    console.error("--list 需要 --manual <name>");
    process.exit(1);
  }
  const mine = readRecords().filter((o) => o && o.manual === m);
  if (!mine.length) {
    console.log(`《${m}》没有待处理信号。`);
    process.exit(0);
  }
  for (const o of mine) console.log(`- ${o.id || "(旧)"}  ${o.signal}  ${o.at || ""}  ${o.note || ""}`);
  console.log(`\n共 ${mine.length} 条。修好后：node scripts/log.mjs --resolve <id>（或 --manual ${m} --resolve）`);
  process.exit(0);
}

// 默认：记一条新信号
const signal = val("--signal").toLowerCase();
const note = val("--note");
let manual = val("--manual");

const allowed = new Set(["gap", "wrong", "better", "missing", "tool"]);
if (!allowed.has(signal)) {
  console.error("用法：log.mjs --manual <name> --signal gap|wrong|better|missing|tool --note \"...\" ｜ --list ｜ --resolve [<id>...]");
  process.exit(1);
}
if (!manual) manual = signal === "missing" ? "（无）" : "";
if (!manual) {
  console.error("--manual 不能为空（没有对应手册时用 --signal missing，manual 可省略）");
  process.exit(1);
}
if (!note) {
  console.error("--note 不能为空：写一句为什么记");
  process.exit(1);
}

const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libDir = resolveLibraryDir(skillDir, root);
const priv = readManuals(root).filter((b) => !b.error);
const shared = libDir ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error) : [];
const source = priv.some((b) => b.name === manual) ? "private" : shared.some((b) => b.name === manual) ? "shared" : "none";

const records = readRecords();
const now = new Date();
const dayAgo = now.getTime() - 24 * 60 * 60 * 1000;
const dup = records.slice(-200).some((o) => o && o.manual === manual && o.signal === signal && o.note === note && Date.parse(o.at) > dayAgo);
if (dup) {
  console.log("同一本、同一信号、同一说明 24 小时内已记过，跳过。");
  process.exit(0);
}

const id = Date.now().toString(36) + Math.random().toString(36).slice(2, 6);
const entry = { id, at: now.toISOString(), manual, source, signal, note };
records.push(entry);
save(records.slice(-500));
const scope = source === "shared"
  ? "（共享手册：只在开发端升级，用户端不计入待升级）"
  : source === "none"
    ? "（手册未找到）"
    : "";
console.log(`已记信号：${manual} · ${signal} · id ${id}${scope}。同一本累计 2 条，收尾或看板会提示待升级。`);
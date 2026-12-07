#!/usr/bin/env node
/**
 * 记一条手册使用信号（不是记忆，不改手册）。
 *
 *   node scripts/log.mjs --manual <name> --signal gap|wrong|better|missing|tool --note "一句说明"
 *
 * 什么时候记：用了手册，且发现缺口 / 步骤错 / 有更好方法 / 该有手册却没有 / 工具没找对。
 * 正常使用不记。信号只用来在看板和收尾里提示「该升级了」，改不改由 AI/人判断。
 */
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot, signalsPath } from "./lib.mjs";

const args = process.argv.slice(2);
const val = (flag) => {
  const i = args.indexOf(flag);
  return i >= 0 ? String(args[i + 1] || "").trim() : "";
};

const signal = val("--signal").toLowerCase();
const note = val("--note");
let manual = val("--manual");

const allowed = new Set(["gap", "wrong", "better", "missing", "tool"]);
if (!allowed.has(signal)) {
  console.error("用法：node scripts/log.mjs --manual <name> --signal gap|wrong|better|missing|tool --note \"一句说明\"");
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

const root = resolveRoot();
const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libDir = resolveLibraryDir(skillDir, root);
const priv = readManuals(root).filter((b) => !b.error);
const shared = libDir ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error) : [];
const source = priv.some((b) => b.name === manual) ? "private" : shared.some((b) => b.name === manual) ? "shared" : "none";

const file = signalsPath(root);
const now = new Date();
const entry = { at: now.toISOString(), manual, source, signal, note };

let lines = [];
if (fs.existsSync(file)) {
  lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter((l) => l.trim());
}
const dayAgo = now.getTime() - 24 * 60 * 60 * 1000;
const dup = lines.slice(-200).some((line) => {
  try {
    const o = JSON.parse(line);
    return o.manual === manual && o.signal === signal && o.note === note && Date.parse(o.at) > dayAgo;
  } catch {
    return false;
  }
});
if (dup) {
  console.log("同一本、同一信号、同一说明 24 小时内已记过，跳过。");
  process.exit(0);
}

lines.push(JSON.stringify(entry));
if (lines.length > 500) lines = lines.slice(-500);
fs.writeFileSync(file, lines.join("\n") + "\n", "utf8");
console.log(`已记信号：${manual} · ${signal}${source === "none" ? "（手册未找到）" : ""}。收尾或看板会提示待升级。`);

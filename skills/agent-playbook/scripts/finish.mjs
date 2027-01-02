#!/usr/bin/env node
/**
 * 维护者收尾：改完手册跑这一条，别漏。
 *
 *   node scripts/finish.mjs
 *
 * 顺序：同步通用规则（SKILL.md 单源 → 手册 / 模板）→ 重建看板 →（共享库随技能包发时）重建共享快照 → 自检 → 打印清单 → 尝试打开面板。
 * 自检不过就退出码 1，别当交付完成。
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot } from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const skillDir = path.resolve(here, "..");
const root = resolveRoot();
const run = (script, extra = []) =>
  execFileSync(process.execPath, [path.join(here, script), ...extra], { cwd: root, stdio: "inherit" });

let failed = false;

// 通用规则单源在 SKILL.md：先把手册 / 模板里的同名块同步过来，再重建与自检。
// 同步失败（找不到单源块 / 写不回文件）算收尾失败 → 退出码 1，别当交付完成。
try {
  run("sync-rules.mjs");
} catch (err) {
  console.error(`通用规则同步失败：${String(err.message).split("\n")[0]}`);
  failed = true;
}

try {
  run("build.mjs");
} catch (err) {
  console.error(`看板生成失败：${String(err.message).split("\n")[0]}`);
  console.error("常见原因：manuals/ 或 看板.html 被占用/没有写权限。");
  process.exit(1);
}

// 收尾时重建「共享目录快照」（一个动作，不建服务）。
// 只在共享库就是随技能包发的那份时做——外部指定库（AGENT_PLAYBOOK_LIBRARY）或没有共享库时不动。
let catalogRan = false;
{
  const libDir = resolveLibraryDir(skillDir, root);
  const packagedLib = path.join(skillDir, "library");
  const libIsPackaged = !!libDir && path.resolve(libDir) === path.resolve(packagedLib);
  if (libIsPackaged) {
    catalogRan = true;
    try {
      run("build-catalog.mjs");
    } catch (err) {
      console.error(`共享目录快照重建失败：${String(err.message).split("\n")[0]}`);
      // 不直接退出，交给 check.mjs 把问题报出来
    }
  }
}
void catalogRan;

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
const isExp = (b) => String(b.kind || "").toLowerCase() === "experience";
const nPriv = priv.filter((b) => !isExp(b)).length;
const nShared = shared.filter((b) => !isExp(b)).length;
const nExp = [...priv, ...shared].filter(isExp).length;
console.log(`手册清单（私有 ${nPriv} 本 · 共享 ${nShared} 本${nExp ? ` · 武器库 ${nExp} 本` : ""}）：`);
for (const b of priv) console.log(`  - [私有] ${b.title} → ${b.rel}`);
for (const b of shared) console.log(`  - [共享] ${b.title} → ${path.join(libDir, b.rel)}`);
console.log(`看板：${fs.existsSync(path.join(root, "看板.html")) ? "看板.html（双击打开）" : "未生成"}`);


// 顺手把面板打开给用户看（只在 Orca 里真开标签；失败不影响自检结论）
try {
  run("open.mjs", ["--auto"]);
} catch {
  // 打开失败不算交付失败，链接已经在上面打印过了
}

process.exit(failed ? 1 : 0);

#!/usr/bin/env node
/**
 * 打开手册面板（看板.html）。
 *
 *   node scripts/open.mjs           打开给用户看（Orca 里复用/切到已有标签页，否则系统默认浏览器）
 *   node scripts/open.mjs --print   只打印路径和链接，不弹浏览器（测试 / 无界面用）
 *   node scripts/open.mjs --auto    收尾时自动调用：只有 Orca 环境才真的开标签页
 *
 * 面板不存在时先生成；一本手册都没有也会开一张空面板，不会报错。
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { launchOpener, openerCommands, readManuals, readManualsFrom, resolveLibraryDir, resolveRoot, toPosix } from "./lib.mjs";

const here = path.dirname(fileURLToPath(import.meta.url));
const root = resolveRoot();
const panel = path.join(root, "看板.html");
const args = process.argv.slice(2);
const printOnly = args.includes("--print");
const auto = args.includes("--auto");

if (!fs.existsSync(panel)) {
  try {
    execFileSync(process.execPath, [path.join(here, "build.mjs")], { cwd: root, stdio: "ignore" });
  } catch {
    console.error("看板生成失败，没法打开面板。先跑 check.mjs 看是什么问题。");
    process.exit(1);
  }
}

const url = pathToFileURL(panel).href;
const skillDir = path.resolve(here, "..");
const libDir = resolveLibraryDir(skillDir, root);
const isExp = (b) => String(b.kind || "").toLowerCase() === "experience";
const privAll = readManuals(root).filter((b) => !b.error);
const sharedAll = libDir ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error) : [];
const privCount = privAll.filter((b) => !isExp(b)).length;
const sharedCount = sharedAll.filter((b) => !isExp(b)).length;
const expCount = [...privAll, ...sharedAll].filter(isExp).length;
console.log(`手册面板：${toPosix(path.relative(root, panel))}（私有 ${privCount} 本 · 共享 ${sharedCount} 本${expCount ? ` · 武器库 ${expCount} 本` : ""}）`);
console.log(`链接：${url}`);

if (printOnly || (auto && (!process.env.ORCA_CLI_COMMAND || process.env.AGENT_PLAYBOOK_NO_OPEN))) {
  console.log(printOnly ? "--print：只打印，没启动浏览器。" : "--auto：当前环境不自动开浏览器，只打印链接。");
  process.exit(0);
}

// Orca：先看有没有已经开着的面板，有就切过去，不重复开标签页。
if (process.env.ORCA_CLI_COMMAND) {
  try {
    const raw = execFileSync(process.env.ORCA_CLI_COMMAND, ["tab", "list", "--json"], {
      encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 8000,
    });
    const tabs = JSON.parse(raw).result?.tabs || [];
    const hit = tabs.find((t) => t.url === url);
    if (hit?.browserPageId) {
      execFileSync(process.env.ORCA_CLI_COMMAND, ["tab", "switch", "--page", hit.browserPageId, "--focus"], {
        stdio: "ignore", timeout: 8000,
      });
      console.log("已切到开着的手册面板标签页。");
      process.exit(0);
    }
  } catch {
    // 查不到就新开一个
  }
  try {
    execFileSync(process.env.ORCA_CLI_COMMAND, ["tab", "create", "--url", url, "--focus", "--json"], {
      stdio: "ignore", timeout: 15000,
    });
    console.log("已在 Orca 里打开手册面板。");
    process.exit(0);
  } catch {
    // 再试系统浏览器
  }
}

// 非 Orca：交给系统默认浏览器（Windows 走本机路径 + PowerShell Start-Process，等退出码核实，避免编码 URL 报「找不到文件」和误报成功）。
for (const o of openerCommands(process.platform, panel, url)) {
  if (await launchOpener(o)) {
    console.log(`已交给 ${o.name} 打开手册面板；没弹出来就复制上面的链接。`);
    process.exit(0);
  }
}
console.log("自动打开没成功，请手动复制上面的链接到浏览器。");
process.exit(1);

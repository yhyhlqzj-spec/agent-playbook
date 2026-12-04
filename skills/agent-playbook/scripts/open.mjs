#!/usr/bin/env node
/**
 * 打开手册面板（看板.html）。
 *
 *   node scripts/open.mjs           打开给用户看（优先 Orca 浏览器；没有 Orca 才退回系统浏览器）
 *   node scripts/open.mjs --print   只打印路径和链接，不弹浏览器（测试 / 无界面用）
 *   node scripts/open.mjs --auto    收尾时自动调用：只有 Orca 环境才真的开标签页
 *
 * 面板不存在时先生成；一本手册都没有也会开一张空面板，不会报错。
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync, spawn } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot, toPosix } from "./lib.mjs";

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
const privCount = readManuals(root).filter((b) => !b.error).length;
const sharedCount = libDir ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error).length : 0;
console.log(`手册面板：${toPosix(path.relative(root, panel))}（私有 ${privCount} 本 · 共享 ${sharedCount} 本）`);
console.log(`链接：${url}`);

if (printOnly) {
  console.log("--print：只打印，没启动浏览器。");
  process.exit(0);
}

// Orca 优先：能调到 orca 的 tab 命令就只用 Orca 浏览器，不碰系统浏览器。
const orcaCmd = process.env.ORCA_CLI_COMMAND || "orca";
let orcaReady = false;
if (!process.env.AGENT_PLAYBOOK_NO_OPEN) {
  try {
    execFileSync(orcaCmd, ["tab", "list", "--json"], {
      encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 8000,
    });
    orcaReady = true;
  } catch {
    orcaReady = false;
  }
}

if (auto && !orcaReady) {
  console.log("--auto：当前环境不自动开浏览器，只打印链接。");
  process.exit(0);
}

if (orcaReady) {
  // 先看有没有已经开着的面板，有就切过去，不重复开标签页。
  try {
    const raw = execFileSync(orcaCmd, ["tab", "list", "--json"], {
      encoding: "utf8", stdio: ["ignore", "pipe", "ignore"], timeout: 8000,
    });
    const tabs = JSON.parse(raw).result?.tabs || [];
    const hit = tabs.find((t) => t.url === url);
    if (hit?.browserPageId) {
      execFileSync(orcaCmd, ["tab", "switch", "--page", hit.browserPageId, "--focus"], {
        stdio: "ignore", timeout: 8000,
      });
      console.log("已切到开着的手册面板标签页（Orca 浏览器）。");
      process.exit(0);
    }
  } catch {
    // 查不到就新开一个
  }
  try {
    execFileSync(orcaCmd, ["tab", "create", "--url", url, "--focus", "--json"], {
      stdio: "ignore", timeout: 15000,
    });
    console.log("已在 Orca 浏览器里打开手册面板。");
    process.exit(0);
  } catch {
    console.log("Orca 浏览器打不开这个面板，退回系统浏览器。");
  }
}

// 兜底：没有 Orca（或 Orca 打不开）才交给系统默认浏览器。
const openers = process.platform === "win32"
  ? [{ name: "默认浏览器", cmd: "cmd", args: ["/c", "start", "", url] }]
  : process.platform === "darwin"
    ? [{ name: "默认浏览器", cmd: "open", args: [url] }]
    : [{ name: "默认浏览器", cmd: "xdg-open", args: [url] }];

for (const o of openers) {
  try {
    const child = spawn(o.cmd, o.args, { detached: true, stdio: "ignore" });
    child.on("error", () => {});
    child.unref();
    console.log(`已让 ${o.name} 打开面板；没弹出来就复制上面的链接。`);
    process.exit(0);
  } catch {
    // 换下一个方式
  }
}
console.log("自动打开没成功，请手动复制上面的链接到浏览器。");

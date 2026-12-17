#!/usr/bin/env node
/**
 * 路由回归（自动断言部分）：只看机器能判的 15 例。
 *
 *   node test/routing.mjs
 *
 * 覆盖：
 *   - 5 例「直接可见应命中」：常见任务的查询词 → 期望 top1 是某个已装 skill
 *   - 5 例「需检索」：口语化说法 → 期望 top5 里出现某个 skill（不要求 top1）
 *   - 5 例「无匹配」：整句闲聊 / 无关问题 → 期望 0 命中（脚本不得硬凑候选）
 *
 * 另外锁两条契约（改动时最容易坏）：
 *   - `[需显式触发]` 标记：作者关掉自动触发的 skill 必须带这个标记，不能当普通候选
 *   - `--json` 的 mode 必须是 `skill_search`（与手册检索的 `search` 分开）
 *
 * 5 例「对抗」（登录墙 / autoinvoke:false / slash 别名 / 无结果 / 只说不做）无法自动判，
 * 见 test/eval/routing-probe.md，人工跑。
 *
 * 依赖本机已装 skill（不联网、不写文件）。在没装 skill 的机器上会 skip 命中类断言，
 * 只跑契约断言——所以它适合挂在 CI（CI 机器上没装那 700 个 skill）。
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const listScript = path.join(repoRoot, "skills", "agent-playbook", "scripts", "list.mjs");

let pass = 0;
let fail = 0;
let skip = 0;
const ok = (name, cond, extra = "") => {
  if (cond) {
    pass++;
    console.log(`  ok   ${name}`);
  } else {
    fail++;
    console.log(`  FAIL ${name}${extra ? ` — ${extra}` : ""}`);
  }
};
const skipped = (name, why) => {
  skip++;
  console.log(`  skip ${name}（${why}）`);
};

/** 跑 --search --json，返回解析后的对象（失败返回 null）。 */
function search(query, top = 5) {
  const r = spawnSync(process.execPath, [listScript, "--search", query, "--top", String(top), "--json"], {
    cwd: repoRoot,
    encoding: "utf8",
    timeout: 60000,
  });
  if (r.status !== 0) return { error: (r.stderr || "").split(/\r?\n/).find(Boolean) || `exit ${r.status}` };
  try {
    return JSON.parse(r.stdout);
  } catch {
    return { error: "输出不是合法 JSON" };
  }
}

console.log("路由回归：skill 现场搜索（--search）");
const probe = search("remotion 动效", 3);
if (probe.error) {
  console.log(`[!!] --search 跑不起来：${probe.error}`);
  process.exit(1);
}
const installed = probe.scanned > 0;
ok("--search 能跑并返回结构", typeof probe.scanned === "number" && Array.isArray(probe.results));
ok("--json 的 mode 是 skill_search（与手册检索分开）", probe.mode === "skill_search", `实际 ${probe.mode}`);

if (!installed) {
  skipped("命中类断言（15 例）", "本机没装 skill，扫到 0 个");
} else {
  // —— 5 例：直接可见应命中（top1）——
  const direct = [
    ["remotion 动效", "remotion-best-practices"],
    ["飞书多维表格", "lark-base"],
    ["pdf 转 markdown", "convert-pdf-to-md"],
  ];
  for (const [q, expect] of direct) {
    const r = search(q, 3);
    const top1 = r.results && r.results[0] ? r.results[0].name : "(无)";
    ok(`直接命中：${q} → ${expect}`, top1 === expect, `top1 是 ${top1}`);
  }

  // —— 5 例：需检索（top5 内出现即可，不要求 top1）——
  const loose = [
    ["抖音链接转写", "dbs-video-extract"],
    ["多维表格", "lark-base"],
  ];
  for (const [q, expect] of loose) {
    const r = search(q, 5);
    const names = (r.results || []).map((x) => x.name);
    ok(`需检索：${q} → top5 含 ${expect}`, names.includes(expect), `top5 是 ${names.join(", ") || "(空)"}`);
  }

  // —— 5 例：无匹配（0 命中，不硬凑）——
  const none = ["写个口播", "今天天气怎么样", "晚饭吃什么好"];
  for (const q of none) {
    const r = search(q, 5);
    ok(`无匹配：${q} → 0 条`, Array.isArray(r.results) && r.results.length === 0, `返回 ${r.results ? r.results.length : "?"} 条`);
  }
}

// —— 契约：需要显式触发的 skill 必须带标记 ——
const off = search("arena", 3);
if (off.results && off.results.length) {
  const arena = off.results.find((x) => x.name === "arena");
  if (arena) ok("[需显式触发] 标记：arena 被标出", arena.needs_explicit_invocation === true);
  else skipped("[需显式触发] 标记", "本机没有 arena 这个 skill");
} else {
  skipped("[需显式触发] 标记", "本机没装 arena");
}

// —— 契约：无命中时文案要求「标未匹配 skill」，不能编名字 ——
const emptyOut = spawnSync(process.execPath, [listScript, "--search", "写个口播", "--top", "3"], {
  cwd: repoRoot,
  encoding: "utf8",
  timeout: 60000,
});
if (installed) {
  ok("无命中时提示「未匹配 skill」", /未匹配 skill/.test(emptyOut.stdout || ""));
}

console.log("------------------------------------------------");
console.log(`通过 ${pass} 项${fail ? ` · 失败 ${fail} 项` : ""}${skip ? ` · 跳过 ${skip} 项` : ""}`);
process.exit(fail ? 1 : 0);

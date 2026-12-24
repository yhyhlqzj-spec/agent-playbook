#!/usr/bin/env node
/**
 * 路由回归（自动断言部分）：只看机器能判的 8 例 + 3 条契约。
 *
 *   node test/routing.mjs
 *
 * 自包含：在临时 HOME 下放 5 个最小 skill 夹具，不依赖本机装了多少 skill；本机与 CI 跑同一套断言。
 *
 * 覆盖：
 *   - 3 例「直接可见应命中」：常见任务的查询词 → 期望 top1 是夹具里对应的 skill
 *   - 2 例「需检索」：口语化说法 → 期望 top5 里出现对应 skill（不要求 top1）
 *   - 3 例「无匹配」：整句闲聊 / 无关问题 → 期望 0 命中（脚本不得硬凑候选）
 *
 * 另外锁三条契约（改动时最容易坏）：
 *   - `[需显式触发]` 标记：作者关掉自动触发的 skill 必须带这个标记，不能当普通候选
 *   - `--json` 的 mode 必须是 `skill_search`（与手册检索的 `search` 分开）
 *   - 无命中时 CLI 文本必须提示「未匹配 skill」，不能编名字
 *
 * 5 例「对抗」（登录墙 / autoinvoke:false / slash 别名 / 无结果 / 只说不做）无法自动判，
 * 见 test/eval/routing-probe.md，人工跑。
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

// —— 夹具：临时 HOME，五个最小 skill 覆写已知路由用例 ——
const fixtureHome = fs.mkdtempSync(path.join(os.tmpdir(), "ap-routing-"));
process.on("exit", () => {
  try {
    fs.rmSync(fixtureHome, { recursive: true, force: true });
  } catch {
    /* 清理失败不影响断言结果 */
  }
});

function writeSkill(dir, name, description, extraFrontmatter = "") {
  const skillDir = path.join(fixtureHome, ".agents", "skills", dir);
  fs.mkdirSync(skillDir, { recursive: true });
  fs.writeFileSync(
    path.join(skillDir, "SKILL.md"),
    `---\nname: ${name}\ndescription: ${description}\n${extraFrontmatter}---\n\n# ${name}\n`,
    "utf8"
  );
}

writeSkill("remotion-best-practices", "remotion-best-practices", "Remotion 动效与视频渲染最佳实践，用 React 写动画、合成视频时参考。");
writeSkill("lark-base", "lark-base", "飞书多维表格（Bitable）操作指南：读写多维表格记录、字段与视图。");
writeSkill("convert-pdf-to-md", "convert-pdf-to-md", "把 PDF 文件转换成 Markdown 文本。");
writeSkill("dbs-video-extract", "dbs-video-extract", "从抖音链接提取视频语音文字稿，支持抖音视频转写与作品数据查询。");
writeSkill("arena", "arena", "竞技场对战模拟工具，用于多角色辩论与评分。", "disable-model-invocation: true\n");

// 隔离环境：HOME/USERPROFILE 指向夹具；清掉会把检索指回本机仓库/书库的环境变量。
const env = { ...process.env, HOME: fixtureHome, USERPROFILE: fixtureHome };
for (const k of ["AGENT_PLAYBOOK_ROOT", "AGENT_PLAYBOOK_LIBRARY", "AP_NO_TASK_BRIDGE"]) delete env[k];

/** 跑 --search --json，返回解析后的对象（失败返回 { error }）。 */
function search(query, top = 5) {
  const r = spawnSync(process.execPath, [listScript, "--search", query, "--top", String(top), "--json"], {
    cwd: repoRoot,
    env,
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

console.log("路由回归：skill 现场搜索（--search，自包含夹具）");
const probe = search("remotion 动效", 3);
if (probe.error) {
  console.log(`[!!] --search 跑不起来：${probe.error}`);
  process.exit(1);
}
ok("--search 能跑并返回结构", typeof probe.scanned === "number" && Array.isArray(probe.results));
ok("--json 的 mode 是 skill_search（与手册检索分开）", probe.mode === "skill_search", `实际 ${probe.mode}`);
ok("夹具 skill 扫到 5 个（不依赖本机已装）", probe.scanned === 5, `扫到 ${probe.scanned} 个`);

// —— 3 例：直接可见应命中（top1）——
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

// —— 2 例：需检索（top5 内出现即可，不要求 top1）——
const loose = [
  ["抖音链接转写", "dbs-video-extract"],
  ["多维表格", "lark-base"],
];
for (const [q, expect] of loose) {
  const r = search(q, 5);
  const names = (r.results || []).map((x) => x.name);
  ok(`需检索：${q} → top5 含 ${expect}`, names.includes(expect), `top5 是 ${names.join(", ") || "(空)"}`);
}

// —— 3 例：无匹配（0 命中，不硬凑）——
const none = ["写个口播", "今天天气怎么样", "晚饭吃什么好"];
for (const q of none) {
  const r = search(q, 5);
  ok(`无匹配：${q} → 0 条`, Array.isArray(r.results) && r.results.length === 0, `返回 ${r.results ? r.results.length : "?"} 条`);
}

// —— 契约：需要显式触发的 skill 必须带标记 ——
const off = search("arena", 3);
const arena = (off.results || []).find((x) => x.name === "arena");
if (arena) ok("[需显式触发] 标记：arena 被标出", arena.needs_explicit_invocation === true);
else skipped("[需显式触发] 标记", "夹具里没找到 arena");

// —— 契约：无命中时文案要求「未匹配 skill」，不能编名字 ——
const emptyOut = spawnSync(process.execPath, [listScript, "--search", "写个口播", "--top", "3"], {
  cwd: repoRoot,
  env,
  encoding: "utf8",
  timeout: 60000,
});
ok("无命中时提示「未匹配 skill」", /未匹配 skill/.test(emptyOut.stdout || ""));

console.log("------------------------------------------------");
console.log(`通过 ${pass} 项${fail ? ` · 失败 ${fail} 项` : ""}${skip ? ` · 跳过 ${skip} 项` : ""}`);
process.exit(fail ? 1 : 0);

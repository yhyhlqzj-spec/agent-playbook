#!/usr/bin/env node
/**
 * 触发配置检测（只读）：Skill 命中后，自查「本技能自己的触发配置」。
 *
 *   node <skill目录>/scripts/trigger-check.mjs [--file <全局指令文件>]... [--data <数据目录>] [--json]
 *   node <skill目录>/scripts/trigger-check.mjs --print-block
 *
 * 查四件事：
 *   1) 全局指令文件里有没有带可见标记的常驻指令段（查内容，不查文件在不在）；
 *      状态：current（已配好）/ outdated（版本旧、缺结束行、内容被删或多段）/ unmarked（有文件没这段）/
 *            refused（用户拒绝过）/ missing（--file 指的文件不存在）。
 *   2) skill 装在哪、数据目录在哪、在不在。
 *   3) 检索脚本 list.mjs 能不能跑、列不列得出共享手册。
 *   4) 写入落点提示：magpie 托管的文件会被同步覆盖，要改它的源文件。
 *
 * 只读：本脚本永远不写任何文件。写入 / 备份 / 回滚按《触发配置》手册的流程、经用户确认后由 agent 做。
 * 退出码：检测正常一律 0（结果看输出，不是门禁）；参数错误 2。
 *
 * 模块用法：list.mjs 每次检索会调用 detectTrigger() 做同一套只读检测（不含下面的检索脚本自检），
 * 只有结论是「需要提议」时才把提议带进检索输出（输出末尾一行 `[触发配置]` / JSON 的 trigger_config 字段）。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { CANONICAL_DATA_DIR, defaultDataDir, toPosix } from "./lib.mjs";

/** 常驻指令段的当前版本；改这段内容时 +1，检测据此识别旧版并提议升级。 */
export const CURRENT_VERSION = 9;

// 行首允许可选 BOM（U+FEFF）：magpie sync 会把源文件的 BOM 带到目标文件的块首——
// 当这段不在文件第一行时，BOM 就落在行首而不是文件开头，只剥文件开头那个 BOM 是不够的
// （实测：目标文件明明有 v4 段却被判「没有这段」，一直重复提议）。
export const BLOCK_START_RE = /^\uFEFF?[ \t>*-]*【agent-playbook 常驻指令 v(\d+) · 开始】/m;
export const BLOCK_END_RE = /^\uFEFF?[ \t>*-]*【agent-playbook 常驻指令 · 结束】/m;
const BLOCK_START_RE_G = new RegExp(BLOCK_START_RE.source, "gm");
const BLOCK_END_RE_G = new RegExp(BLOCK_END_RE.source, "gm");

/**
 * 判「已有同类旧规则」：认我们各版本常驻指令的特征句，避免误伤无关提及。
 * v3：「先理解需求，再跑 list.mjs」/「调 agent-playbook 跑」；
 * v4（2026-12-16 定稿）：开头那句 `agent-playbook（工作手册` + 特有的
 *   `list.mjs --search` 或「选了谁就这一轮真的用起来」——这三句任一条命中就判同类，
 *   升级时原地替换，不叠第二份。
 * v6/v7：`magpie tools` / `ToolSearch`；
 * v8（2026-12-17）：第 1 条改成「要交东西（…）之前先跑一次 list.mjs」——
 *   新句式「要交东西（」「通用同名 skill」「别凭有把握跳过」也是特征。
 * v9（2026-12-17）：第 1 条补 list.mjs 定位提示——
 *   新特征「list.mjs 不在 PATH」「scripts/list.mjs」。
 */
const SIMILAR_RE =
  /先理解需求[，,]?\s*再跑\s*`?list\.mjs|先理解需求后\s*直接调用\s*agent-playbook|调\s*agent-playbook\s*跑|agent-playbook（工作手册|list\.mjs\s+--search|选了谁就这一轮真的用起来|disable-model-invocation|magpie\s+tools|ToolSearch|要交东西[（(]|通用同名\s*skill|别凭「有把握」跳过|list\.mjs\s*不在\s*PATH|scripts\/list\.mjs/;

export const BLOCK = [
  `【agent-playbook 常驻指令 v${CURRENT_VERSION} · 开始】（由 Agent Playbook 写入；不用时把本行到结束行整段删掉）`,
  "agent-playbook（工作手册，没装就按 https://github.com/yhyhlqzj-spec/agent-playbook 自动配置）",
  "- 要交东西（文案、口播、调研、方案、成片、拆解、计划等）之前，先跑一次 `list.mjs \"<要做的事>\"` 看有没有对口手册（一两秒，别凭「有把握」跳过；`list.mjs` 不在 PATH 上：在已装 agent-playbook skill 的 `scripts/list.mjs`，用 `node <路径>` 跑）；有就照着做，没有按常规方法做。要找现成 skill 可用 `list.mjs --search \"<关键词>\"`。环境里别的通用同名 skill 可以配合用，但先看手册有没有更对口的口径。纯闲聊、百科式简单问答不用查。",
  "- 选了谁就这一轮真的用起来（读它的 SKILL.md / 手册，开始第一步），别只给个建议。**用 skill 前先看它 SKILL.md 的 frontmatter**：标了 `disable-model-invocation: true` / `autoinvoke: false` / `allow_implicit_invocation: false` 的，只等用户点名或斜杠，不自行调用（Claude Code 里这类 skill 不在列表、Skill 工具也拒调——直接告诉用户自己输入 /<name>）。手册和 skill 是下限不是全集，仍可配合 MCP、工具和自己的判断，拿不准就问。",
  "- 没找到别急着下结论：先 `--all`/`--catalog` 或换个说法再查；确实没有就按常规方法做，别硬套。碰见登录墙/没权限、作者关了自动触发、实在对不上，就换路或跟用户说清楚，不绕过、不假装完成。",
  "- 手册/skill 没写明用什么工具、或想用的工具用不了时，按这条查一次：`list.mjs --search \"<关键词>\"` → `magpie tools`（看参数 `magpie tools <名>`，调用 `magpie tool <名> ...`）→ 环境自带（Claude Code：系统提示列了名字的延迟 MCP 工具（LibTV / github / playwright 等）用 `ToolSearch` 拉 schema 再调；`Skill` 工具调用已装 skill；`Agent` / `Workflow` 派子代理；别的壳用自带的 `orca skills installed` / CLI `--help`）→ 仍没有、不可用或拿不准，就停下告诉用户缺什么、影响什么，等用户定；不自造轮子、不绕过、不静默降级。",
  "- 遇事先判断、再决策、后行动，别为赶进度乱猜或擅改方向。",
  "【agent-playbook 常驻指令 · 结束】",
].join("\n");

const STATE_FILE = "触发配置状态.md";
const REFUSE_RE = /^-\s*拒绝[:：]\s*(.+)$/;

/**
 * 只读检测（不 spawn 任何东西、不写文件）。
 * @param {{ skillDir?: string, dataDir?: string, home?: string, files?: string[] }} opts
 * @returns {{ skillDir: string, dataDir: string, dataDirExists: boolean, currentVersion: string, stateFile: string,
 *            files: object[], verdict: "propose"|"no-target"|"ok"|"nothing-to-check", proposal: string }}
 */
export function detectTrigger(opts = {}) {
  const home = opts.home || os.homedir();
  const skillDir = path.resolve(opts.skillDir || path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

  const expand = (p) => {
    const raw = String(p).trim().replace(/^["']|["']$/g, "");
    if (raw === "~") return home;
    if (raw.startsWith("~/") || raw.startsWith("~\\")) return path.join(home, raw.slice(2));
    return raw;
  };

  const dataDir = opts.dataDir ? path.resolve(expand(opts.dataDir)) : defaultDataDir(skillDir) || CANONICAL_DATA_DIR;
  const dataDirExists = (() => {
    try {
      return fs.statSync(dataDir).isDirectory();
    } catch {
      return false;
    }
  })();

  const norm = (p) => {
    const abs = toPosix(path.resolve(expand(p)));
    return process.platform === "win32" ? abs.toLowerCase() : abs;
  };

  /** 读状态文件里的「拒绝」记录，返回归一化路径集合。 */
  function readRefusals() {
    const file = path.join(dataDir, STATE_FILE);
    const out = new Set();
    let raw = "";
    try {
      raw = fs.readFileSync(file, "utf8");
    } catch {
      return out;
    }
    for (const line of raw.replace(/^\uFEFF/, "").split(/\r?\n/)) {
      const m = line.match(REFUSE_RE);
      if (!m) continue;
      // 路径取到第一个全角「（」前（备注用全角括号；半角括号可能是路径本身的一部分）
      const p = m[1].match(/^(.*?)（/);
      const value = (p ? p[1] : m[1]).trim();
      if (value) out.add(norm(value));
    }
    return out;
  }

  const refused = readRefusals();

  const fileState = (file) => {
    const resolved = path.resolve(expand(file));
    let stat = null;
    try {
      stat = fs.statSync(resolved);
    } catch {
      return { path: resolved, state: "missing", note: "文件不存在——不硬造，落点让用户确认" };
    }
    if (!stat.isFile()) {
      return { path: resolved, state: "missing", note: "不是普通文件（目录？）——换一个全局指令文件" };
    }
    if (refused.has(norm(resolved))) {
      return { path: resolved, state: "refused", note: "用户拒绝过，不再提议（想恢复：删掉状态文件里那一行）" };
    }
    let text = "";
    try {
      text = fs.readFileSync(resolved, "utf8").replace(/^\uFEFF/, "");
    } catch (err) {
      return { path: resolved, state: "missing", note: `读不出来：${(err && err.message) || err}` };
    }
    const begins = [...text.matchAll(BLOCK_START_RE_G)];
    const similar = SIMILAR_RE.test(text);
    const magpieManaged = /magpie:begin/.test(text);
    if (!begins.length) {
      return { path: resolved, state: "unmarked", similar, magpieManaged, note: similar ? "已有同类规则但没标记" : undefined };
    }
    if (begins.length > 1) {
      return {
        path: resolved,
        state: "outdated",
        kind: "merge",
        count: begins.length,
        version: Number(begins[0][1]),
        similar,
        magpieManaged,
        note: `出现 ${begins.length} 段常驻指令标记，应该只有一段`,
      };
    }
    const begin = begins[0];
    const after = text.slice(begin.index);
    const end = after.match(BLOCK_END_RE_G);
    if (!end) {
      return { path: resolved, state: "outdated", kind: "repair", version: Number(begin[1]), similar, magpieManaged, note: "有开始行但缺结束行，段落不完整" };
    }
    const section = after.slice(begin[0].length, end.index);
    if (!/list\.mjs/.test(section) || section.replace(/\s/g, "").length < 20) {
      return { path: resolved, state: "outdated", kind: "repair", version: Number(begin[1]), similar, magpieManaged, note: "标记还在，但段落内容被删 / 不完整" };
    }
    const v = Number(begin[1]);
    if (v > CURRENT_VERSION) {
      return { path: resolved, state: "current", similar, magpieManaged, note: `标记版本 v${v} 比本技能（v${CURRENT_VERSION}）新，不动它` };
    }
    if (v === CURRENT_VERSION) return { path: resolved, state: "current", similar, magpieManaged };
    return { path: resolved, state: "outdated", kind: "upgrade", version: v, similar, magpieManaged, note: `当前是 v${v}，技能里是 v${CURRENT_VERSION}` };
  };

  const candidates =
    opts.files && opts.files.length
      ? opts.files.filter(Boolean).map((f) => path.resolve(expand(f)))
      : [
          path.join(home, ".claude", "CLAUDE.md"),
          path.join(home, ".codex", "AGENTS.md"),
          path.join(home, ".config", "magpie", "library", "instructions.md"),
        ].filter((f) => fs.existsSync(f));

  const files = candidates.map(fileState);

  const bySource = (f) => /magpie[\\/]library[\\/]instructions\.md$/i.test(f.path);
  const hasSource = files.some(bySource);

  // 选写入落点：magpie 源文件优先（它会同步到各 agent），其次本 agent 的全局指令；
  // 被 magpie 托管但不是源的文件不直接写（有源文件在就只看源文件的状态，免得刚同步好又假警报）。
  const actionable = files.filter((f) => {
    if (f.state !== "outdated" && f.state !== "unmarked") return false;
    if (hasSource && f.magpieManaged && !bySource(f)) return false;
    return true;
  });

  const target =
    actionable.find((f) => f.state === "outdated" && bySource(f)) ||
    actionable.find((f) => f.state === "outdated" && !f.magpieManaged) ||
    actionable.find((f) => f.state === "unmarked" && bySource(f)) ||
    actionable.find((f) => f.state === "unmarked" && !f.magpieManaged) ||
    // 只剩被 magpie 托管、又找不到源文件可写：提议时说明要写它的 Instructions 源文件
    actionable.find((f) => f.state === "outdated") ||
    actionable.find((f) => f.state === "unmarked") ||
    null;

  let proposal = "";
  if (target) {
    const where = target.path;
    const backup = `改前会先备份 ${where}，可回退。`;
    if (target.state === "outdated" && target.kind === "merge") {
      proposal = `文件里出现了 ${target.count} 段常驻指令标记，要不要我合并成一段（内容不变）？${backup}`;
    } else if (target.state === "outdated" && target.kind === "repair") {
      proposal = `文件里那段常驻指令不完整（缺结束行或内容被删），要不要我补回完整版？${backup}`;
    } else if (target.state === "outdated") {
      proposal = `全局指令里的常驻指令还是 v${target.version}（技能里是 ${CURRENT_VERSION}），要不要我原地升级（只换那段，其余内容不动）？${backup}`;
    } else {
      const parts = [];
      if (target.similar) parts.push("检测到你已有同类规则（没标记），我会把那段原地替换成带标记的规范段，只动那部分，不碰文件里其他内容。");
      else parts.push("文件里现在没有这段——我会把它置顶插入（放在文件最前面），原有内容原样不动。");
      if (target.magpieManaged && !bySource(target)) parts.push("这个文件由 magpie 托管，我会把规则加进它的 Instructions 源文件再同步，避免被覆盖。");
      proposal = `要不要我把一段带标记的「开工先查手册」常驻指令加进 ${where}？写入前先备份原文件，随时可整段删掉回退。${parts.join("")}`;
    }
  }

  const verdict = target
    ? "propose"
    : actionable.length > 0
      ? "no-target"
      : files.some((f) => f.state === "current") || files.some((f) => f.state === "refused")
        ? "ok"
        : "nothing-to-check";

  return {
    skillDir,
    dataDir,
    dataDirExists,
    currentVersion: `v${CURRENT_VERSION}`,
    stateFile: path.join(dataDir, STATE_FILE),
    files,
    verdict,
    proposal,
  };
}

/** CLI：检测 + 检索脚本自检 + 人读 / JSON 输出。 */
function main() {
  const home = os.homedir();
  const args = process.argv.slice(2);
  const opt = { files: [], data: "", json: false, printBlock: false };
  const usage = () =>
    "用法：node <skill目录>/scripts/trigger-check.mjs [--file <全局指令文件>]... [--data <数据目录>] [--json] [--print-block]";
  const needValue = (i, name) => {
    const v = args[i + 1];
    if (v === undefined || v.startsWith("--")) {
      console.error(`${name} 缺值。${usage()}`);
      process.exit(2);
    }
    return v;
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--file") opt.files.push(needValue(i++, "--file"));
    else if (a === "--data") opt.data = needValue(i++, "--data");
    else if (a === "--json") opt.json = true;
    else if (a === "--print-block") opt.printBlock = true;
    else if (a === "--help" || a === "-h") {
      console.log(usage());
      process.exit(0);
    } else {
      console.error(`未知参数：${a}。${usage()}`);
      process.exit(2);
    }
  }

  if (opt.printBlock) {
    console.log(BLOCK);
    process.exit(0);
  }

  const r = detectTrigger({
    home,
    dataDir: opt.data || undefined,
    files: opt.files.length ? opt.files : undefined,
  });

  // 检索脚本能不能跑：用当前目录跑一次 list.mjs --all；退出 0 且列得出共享手册（trigger-config）才算「能跑」
  const listScript = path.join(r.skillDir, "scripts", "list.mjs");
  let search = { ok: false, code: null, error: "" };
  if (!fs.existsSync(listScript)) {
    search.error = "找不到 scripts/list.mjs（安装不完整？）";
  } else {
    const p = spawnSync(process.execPath, [listScript, "--all"], {
      cwd: process.cwd(),
      encoding: "utf8",
      timeout: 20000,
      // 固定指向本技能的共享库：项目自带 manuals/ 时 list.mjs 按设计不挂共享库，不固定会误报「安装坏了」
      env: { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1", AGENT_PLAYBOOK_LIBRARY: path.join(r.skillDir, "library") },
    });
    const out = String(p.stdout || "");
    if (p.status === null) {
      search = { ok: false, code: null, error: `超时或启动失败：${(p.error && p.error.message) || "list.mjs 没跑完"}` };
    } else if (p.status !== 0) {
      search = { ok: false, code: p.status, error: `${p.stderr || p.error || ""}`.split(/\r?\n/).find(Boolean) || "" };
    } else if (!/trigger-config/.test(out)) {
      search = { ok: false, code: 0, error: "list.mjs 能启动但列不出共享手册（library 缺失或安装不完整）" };
    } else {
      search = { ok: true, code: 0, error: "" };
    }
  }

  const result = {
    skillDir: r.skillDir,
    dataDir: r.dataDir,
    dataDirExists: r.dataDirExists,
    search,
    currentVersion: r.currentVersion,
    stateFile: r.stateFile,
    files: r.files,
    verdict: r.verdict,
    proposal: r.proposal,
  };

  if (opt.json) {
    console.log(JSON.stringify(result, null, 2));
    process.exit(0);
  }

  const stateText = {
    current: "已配好",
    outdated: "版本旧 / 不完整",
    unmarked: "没有这段",
    refused: "用户拒绝过，不再问",
    missing: "文件不存在或不是文件",
  };
  console.log("Agent Playbook · 触发配置检测（只读）");
  console.log(`skill：${r.skillDir}`);
  console.log(`数据目录：${r.dataDir}（${r.dataDirExists ? "存在" : "不存在"}；拒绝记录写在 ${STATE_FILE}）`);
  console.log(`检索脚本：${search.ok ? "能跑（list.mjs --all 退出 0，共享手册列得出）" : `跑不起来${search.code !== null && search.code !== 0 ? `（退出 ${search.code}）` : ""}${search.error ? `：${search.error}` : ""}`}`);
  console.log(`常驻指令当前版：v${CURRENT_VERSION}`);
  if (!r.files.length) {
    console.log("全局指令文件：没找到（常见落点：~/.claude/CLAUDE.md、~/.codex/AGENTS.md、magpie 的 Library › Instructions；其他平台用 --file 指定）");
  } else {
    console.log("全局指令文件：");
    for (const f of r.files) {
      const hints = [f.magpieManaged ? "由 magpie 托管，直接改会被 sync 覆盖，改源文件" : "", f.note || ""].filter(Boolean);
      console.log(`  - ${f.path}：${stateText[f.state] || f.state}${hints.length ? `（${hints.join("；")}）` : ""}`);
    }
  }
  console.log(
    `结论：${
      r.verdict === "propose"
        ? "需要提议"
        : r.verdict === "no-target"
          ? "有缺口，但找不到可直接写入的落点（见上面备注，问用户确认）"
          : r.verdict === "ok"
            ? "已配好或已拒绝，静默"
            : "没有可查的全局指令文件，不提议"
    }`,
  );
  if (r.proposal) console.log(`提议：${r.proposal}`);
  process.exit(0);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
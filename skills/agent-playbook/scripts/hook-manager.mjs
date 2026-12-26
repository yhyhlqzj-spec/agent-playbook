#!/usr/bin/env node
/**
 * 武器库闸 hook 管理器（Claude Code UserPromptSubmit，可选 opt-in）：
 *
 *   node <skill目录>/scripts/hook-manager.mjs --install   [--settings <settings.json>] [--json]
 *   node <skill目录>/scripts/hook-manager.mjs --uninstall [--settings <settings.json>] [--json]
 *   node <skill目录>/scripts/hook-manager.mjs --status    [--settings <settings.json>] [--json]
 *
 * 装 2 条独立 entry（同一脚本 weapon-gate.mjs，各自同步、5 秒超时）：exec form —— command = 当前 node 绝对路径
 * （process.execPath），args = [weapon-gate.mjs 绝对路径, --agent-playbook-hook-v1]：
 *   hooks.UserPromptSubmit：每条用户消息触发一次武器库预查；
 *   hooks.Stop：收工回执门（本轮开工块带强候选且动过手，最后回复没写回执 → 拦一次补一行）。
 * 两条同进同退（--install 都装、--uninstall 都删）；旧版只装了 UserPromptSubmit 的 → --status 报漂移，重跑 --install 补齐。
 *
 * 规矩：
 *   - 默认写 ~/.claude/settings.json（--settings 可换）；写前先备份 settings.json.bak-YYYYMMDD-HHMMSS（不覆盖旧备份）。
 *   - 认自己的标记 --agent-playbook-hook-v1：已有就原地更新、不重复装；只往 hooks.UserPromptSubmit 数组加 / 改自己那一条。
 *   - 其它 hook（如 Orca 的 16 条）与其它顶层键逐字段原样不动；写完逐字段核对，核对失败自动还原备份。
 *   - JSON 解析失败报错、不改文件。
 *   - 只做这 1 个 hook（Stop 门 / PreToolUse 留阶段 3 可选，不在这里做）。
 *
 * 退出码：成功 / 正常检测 0；参数错 2；读写出错或 settings.json 解析失败 1。
 *
 * 模块用法：list.mjs 每次检索调用 detectWeaponHook() 做只读检测——结论 propose 时在输出末尾带一行
 * `[武器库闸未装（可选）]`（--json 带 weapon_hook 字段）；已装 / 已拒绝 / 非 Claude Code 宿主（没有 settings.json）静默。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_DATA_DIR, defaultDataDir } from "./lib.mjs";

export const HOOK_MARKER = "--agent-playbook-hook-v1";
export const HOOK_EVENTS = ["UserPromptSubmit", "Stop"];
export const HOOK_TIMEOUT = 5;
export const STATE_FILE = "武器库闸状态.md";
const REFUSE_RE = /^-\s*拒绝[:：]/m;
const SELF_PATH = fileURLToPath(import.meta.url);
const DEFAULT_SKILL_DIR = path.resolve(path.dirname(SELF_PATH), "..");

export function weaponGatePath(skillDir = DEFAULT_SKILL_DIR) {
  return path.join(path.resolve(skillDir), "scripts", "weapon-gate.mjs");
}

export function defaultSettingsPath(home = os.homedir()) {
  return path.join(home, ".claude", "settings.json");
}

/** 期望装进 settings.json 的那 1 条独立 entry（同步、不 async）。 */
export function expectedHookEntry(skillDir = DEFAULT_SKILL_DIR) {
  return {
    hooks: [
      {
        type: "command",
        command: process.execPath,
        args: [weaponGatePath(skillDir), HOOK_MARKER],
        timeout: HOOK_TIMEOUT,
      },
    ],
  };
}

function expandHome(p, home) {
  const raw = String(p).trim().replace(/^["']|["']$/g, "");
  if (raw === "~") return home;
  if (raw.startsWith("~/") || raw.startsWith("~\\")) return path.join(home, raw.slice(2));
  return raw;
}

function resolveSettingsPath(settings, home) {
  return settings ? path.resolve(expandHome(settings, home)) : defaultSettingsPath(home);
}

function isOwnHook(h) {
  if (!h || typeof h !== "object") return false;
  const args = Array.isArray(h.args) ? h.args.map(String) : [];
  return args.includes(HOOK_MARKER) || (typeof h.command === "string" && h.command.includes(HOOK_MARKER));
}

function isOwnEntry(entry) {
  return !!entry && Array.isArray(entry.hooks) && entry.hooks.some(isOwnHook);
}

function ownEntriesOf(settings, event = "UserPromptSubmit") {
  const arr = settings && settings.hooks && Array.isArray(settings.hooks[event]) ? settings.hooks[event] : [];
  const out = [];
  arr.forEach((entry, idx) => {
    if (isOwnEntry(entry)) out.push({ entry, idx });
  });
  return out;
}

function stateFilePath(skillDir, home, dataDir) {
  const dir = dataDir ? path.resolve(expandHome(dataDir, home)) : defaultDataDir(skillDir) || CANONICAL_DATA_DIR;
  return { dir, file: path.join(dir, STATE_FILE) };
}

function hookDrift(h, expected) {
  const reasons = [];
  if (!h || typeof h !== "object") return ["带标记的 hook 不是对象"];
  if (h.type !== "command") reasons.push(`type 应为 command（现 ${JSON.stringify(h.type)}）`);
  // command 只要是存在的 node 绝对路径就算正常（换一个 node 装的、或升级后路径变了不算漂移；坏了 / 指向不存在的才算）
  const cmd = typeof h.command === "string" ? h.command : "";
  if (!cmd || !path.isAbsolute(cmd) || !fs.existsSync(cmd)) reasons.push(`command 不是可用的 node 绝对路径（现 ${cmd || "缺"}）`);
  else if (!/^node(\.exe)?$/i.test(path.basename(cmd))) reasons.push(`command 不像 node（现 ${cmd}）`);
  const args = Array.isArray(h.args) ? h.args.map(String) : [];
  if (args[0] !== expected.args[0]) reasons.push(`args[0] 指向别的脚本（现 ${args[0] || "缺"}）`);
  if (args[1] !== HOOK_MARKER) reasons.push(`args 缺标记 ${HOOK_MARKER}`);
  if (args.length !== expected.args.length) reasons.push(`args 长度应为 ${expected.args.length}（现 ${args.length}）`);
  if (h.timeout !== expected.timeout) reasons.push(`timeout 应为 ${expected.timeout}（现 ${JSON.stringify(h.timeout)}）`);
  if (h.async === true) reasons.push("不应 async（要同步）");
  return reasons;
}

/**
 * 只读检测（不写文件、不 spawn）。
 * verdict：installed（已装无漂移）/ drift（已装但有漂移）/ propose（没装、会提议安装）/
 *          refused（状态文件记了拒绝）/ no-host（没有 settings.json，非 Claude Code 宿主）/ invalid（settings.json 读不了）。
 * @param {{ skillDir?: string, home?: string, settings?: string, dataDir?: string }} opts
 */
export function detectWeaponHook(opts = {}) {
  const home = opts.home || os.homedir();
  const skillDir = path.resolve(opts.skillDir || DEFAULT_SKILL_DIR);
  const settingsPath = resolveSettingsPath(opts.settings, home);
  const scriptPath = weaponGatePath(skillDir);
  const state = stateFilePath(skillDir, home, opts.dataDir);
  const installCommand = `node "${SELF_PATH.replace(/\\/g, "/")}" --install`;
  const base = {
    settingsPath,
    scriptPath,
    scriptExists: fs.existsSync(scriptPath),
    stateFile: state.file,
    refused: false,
    drift: [],
    hookCount: 0,
    installCommand,
  };
  let raw;
  try {
    raw = fs.readFileSync(settingsPath, "utf8");
  } catch {
    return { ...base, verdict: "no-host", settingsExists: false };
  }
  let settings;
  try {
    settings = JSON.parse(raw.replace(/^\uFEFF/, ""));
  } catch (err) {
    return { ...base, verdict: "invalid", settingsExists: true, error: String((err && err.message) || err) };
  }
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    return { ...base, verdict: "invalid", settingsExists: true, error: "settings.json 顶层不是对象" };
  }
  const expected = expectedHookEntry(skillDir).hooks[0];
  const events = {};
  const drift = [];
  let anyOwn = 0;
  let hookCount = 0;
  let firstEntry = null;
  for (const ev of HOOK_EVENTS) {
    const own = ownEntriesOf(settings, ev);
    events[ev] = own.length;
    anyOwn += own.length;
    hookCount += own.length;
    if (!own.length) continue;
    if (!firstEntry) firstEntry = own[0].entry;
    if (own.length > 1) drift.push(`${ev}：带标记的条目有 ${own.length} 条（应只有 1 条）`);
    const ownHooks = own[0].entry.hooks.filter(isOwnHook);
    if (ownHooks.length > 1) drift.push(`${ev}：同一条目里带标记的 hook 有 ${ownHooks.length} 个（应只有 1 个）`);
    if (!base.scriptExists) drift.push(`${ev}：weapon-gate.mjs 不存在：${scriptPath}`);
    drift.push(...hookDrift(ownHooks[0], expected).map((x) => `${ev}：${x}`));
  }
  if (anyOwn) {
    for (const ev of HOOK_EVENTS) if (!events[ev]) drift.push(`${ev}：还没装（旧版只装了另一种事件，重跑 --install 补齐）`);
    return {
      ...base,
      verdict: drift.length ? "drift" : "installed",
      settingsExists: true,
      installed: true,
      hookCount,
      drift,
      entry: firstEntry,
      events,
    };
  }
  let refused = false;
  try {
    refused = REFUSE_RE.test(fs.readFileSync(state.file, "utf8").replace(/^\uFEFF/, ""));
  } catch {
    /* 没有状态文件 = 没拒绝 */
  }
  if (refused) return { ...base, verdict: "refused", settingsExists: true, refused: true };
  return { ...base, verdict: "propose", settingsExists: true };
}

/* ======================= 写入 ======================= */

function readSettingsForWrite(settingsPath) {
  let existed = false;
  let raw = "";
  try {
    raw = fs.readFileSync(settingsPath, "utf8");
    existed = true;
  } catch (err) {
    if (!err || err.code !== "ENOENT") throw new Error(`读不了 ${settingsPath}：${(err && err.message) || err}`);
  }
  if (!existed) return { existed, settings: {}, raw: "" };
  let settings;
  try {
    settings = JSON.parse(raw.replace(/^\uFEFF/, ""));
  } catch (err) {
    throw new Error(`${settingsPath} 不是合法 JSON（未改动任何文件）：${(err && err.message) || err}`);
  }
  if (!settings || typeof settings !== "object" || Array.isArray(settings)) {
    throw new Error(`${settingsPath} 顶层不是对象（未改动任何文件）`);
  }
  return { existed, settings, raw };
}

function assertHookShape(settings, settingsPath) {
  if (settings.hooks !== undefined && (settings.hooks === null || typeof settings.hooks !== "object" || Array.isArray(settings.hooks))) {
    throw new Error(`${settingsPath} 的 hooks 不是对象（未改动任何文件）`);
  }
  for (const ev of HOOK_EVENTS) {
    if (settings.hooks && settings.hooks[ev] !== undefined && !Array.isArray(settings.hooks[ev])) {
      throw new Error(`${settingsPath} 的 hooks.${ev} 不是数组（未改动任何文件）`);
    }
  }
}

function deepEq(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

function foreignInOwn(bArr) {
  return bArr.filter(isOwnEntry).flatMap((e) => (Array.isArray(e.hooks) ? e.hooks.filter((h) => !isOwnHook(h)) : []));
}

/** 写后逐字段核对：除我们自己在两个事件下的条目外，其它顶层键 / 其它 hook / 别家条目都不许变；每个事件下恰好 1 条自己的。 */
function verifyPreserved(before, after, expectedHook) {
  for (const k of Object.keys(before)) {
    if (k !== "hooks" && !deepEq(before[k], after[k])) return `顶层键 ${k} 被改动`;
  }
  for (const k of Object.keys(after)) {
    if (k !== "hooks" && !(k in before)) return `多出顶层键 ${k}`;
  }
  const bh = before.hooks || {};
  const ah = after.hooks || {};
  const allowed = new Set(HOOK_EVENTS);
  for (const k of Object.keys(bh)) {
    if (!allowed.has(k) && !deepEq(bh[k], ah[k])) return `hooks.${k} 被改动`;
  }
  for (const k of Object.keys(ah)) {
    if (!allowed.has(k) && !(k in bh)) return `多出 hooks.${k}`;
  }
  for (const ev of HOOK_EVENTS) {
    const bArr = Array.isArray(bh[ev]) ? bh[ev] : [];
    const aArr = Array.isArray(ah[ev]) ? ah[ev] : [];
    if (!deepEq(bArr.filter((e) => !isOwnEntry(e)), aArr.filter((e) => !isOwnEntry(e)))) return `${ev} 里其它条目被改动`;
    const ownAfter = aArr.filter(isOwnEntry);
    if (ownAfter.length !== 1) return `${ev} 里自己的条目数为 ${ownAfter.length}（应为 1）`;
    const ownHooks = (Array.isArray(ownAfter[0].hooks) ? ownAfter[0].hooks : []).filter(isOwnHook);
    if (ownHooks.length !== 1 || !deepEq(ownHooks[0], expectedHook)) return `${ev}：自己的 hook 条目与预期不一致`;
    if (!deepEq(foreignInOwn(bArr), foreignInOwn(aArr))) return `${ev}：自己条目里原有的其它 hook 被改动`;
  }
  return "";
}

function makeBackup(settingsPath) {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  let p = `${settingsPath}.bak-${stamp}`;
  for (let i = 2; fs.existsSync(p); i++) p = `${settingsPath}.bak-${stamp}-${i}`;
  fs.copyFileSync(settingsPath, p);
  return p;
}

function writeWithVerify(settingsPath, existed, before, after, verifyFn, backupFirst) {
  let backup = null;
  if (existed && backupFirst) backup = makeBackup(settingsPath);
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(after, null, 2) + "\n", "utf8");
    const written = JSON.parse(fs.readFileSync(settingsPath, "utf8"));
    if (!deepEq(written, after)) throw new Error("写回的文件与预期不一致");
    const problem = verifyFn(before, written);
    if (problem) throw new Error(problem);
  } catch (err) {
    if (existed && backup) {
      try {
        fs.copyFileSync(backup, settingsPath);
      } catch {
        /* 还原失败也把原错误抛出去 */
      }
    } else if (!existed) {
      try {
        fs.rmSync(settingsPath, { force: true });
      } catch {
        /* ignore */
      }
    }
    throw new Error(`写入后核对失败，已还原：${(err && err.message) || err}`);
  }
  return backup;
}

/** 对单个事件：没有就追加 1 条；有就原地更新（不重复）；别家条目一律不动。返回 "added" | "updated" | "unchanged"。 */
function ensureEventHook(settings, ev, expected) {
  if (!Array.isArray(settings.hooks[ev])) settings.hooks[ev] = [];
  const arr = settings.hooks[ev];
  const ownIdx = [];
  arr.forEach((entry, i) => {
    if (isOwnEntry(entry)) ownIdx.push(i);
  });
  if (ownIdx.length === 0) {
    arr.push({ hooks: [expected] });
    return "added";
  }
  const firstIdx = ownIdx[0];
  const first = arr[firstIdx];
  const others = (Array.isArray(first.hooks) ? first.hooks : []).filter((h) => !isOwnHook(h));
  const newEntry = { ...first, hooks: [...others, expected] };
  if (ownIdx.length === 1 && deepEq(first, newEntry)) return "unchanged";
  arr[firstIdx] = newEntry;
  for (let k = ownIdx.length - 1; k >= 1; k--) {
    const i = ownIdx[k];
    const rest = (Array.isArray(arr[i].hooks) ? arr[i].hooks : []).filter((h) => !isOwnHook(h));
    if (rest.length) arr[i] = { ...arr[i], hooks: rest };
    else arr.splice(i, 1);
  }
  return "updated";
}

/** --install：两个事件各保证 1 条自己的 entry（缺的补、漂移的修）；其它一律不动。 */
export function installHook(opts = {}) {
  const home = opts.home || os.homedir();
  const skillDir = path.resolve(opts.skillDir || DEFAULT_SKILL_DIR);
  const settingsPath = resolveSettingsPath(opts.settings, home);
  const expectedBase = expectedHookEntry(skillDir).hooks[0];
  const { existed, settings } = readSettingsForWrite(settingsPath);
  assertHookShape(settings, settingsPath);
  const before = JSON.parse(JSON.stringify(settings));
  if (!settings.hooks) settings.hooks = {};
  // 已有条目里若是可用的 node 绝对路径就沿用（别在用户装了多个 node 时把 command 悄悄换成本次跑脚本的那个）
  const validNode = (c) => typeof c === "string" && path.isAbsolute(c) && fs.existsSync(c) && /^node(\.exe)?$/i.test(path.basename(c));
  let prefCmd = expectedBase.command;
  outer: for (const ev of HOOK_EVENTS) {
    for (const o of ownEntriesOf(settings, ev)) {
      const h = o.entry.hooks.filter(isOwnHook)[0];
      if (h && validNode(h.command)) {
        prefCmd = h.command;
        break outer;
      }
    }
  }
  const expected = { ...expectedBase, command: prefCmd };
  const hadOwnBefore = HOOK_EVENTS.some((ev) => ownEntriesOf(settings, ev).length > 0);
  const perEvent = {};
  for (const ev of HOOK_EVENTS) perEvent[ev] = ensureEventHook(settings, ev, expected);
  const allUnchanged = HOOK_EVENTS.every((ev) => perEvent[ev] === "unchanged");
  if (allUnchanged) {
    return {
      ok: true,
      action: "unchanged",
      settingsPath,
      backup: null,
      entry: expected,
      created: !existed,
      message: "已经是最新（两个事件下的条目与预期一致），未改动文件",
    };
  }
  const action = hadOwnBefore ? "updated" : "added";
  const backup = writeWithVerify(settingsPath, existed, before, settings, (b, a) => verifyPreserved(b, a, expected), true);
  return {
    ok: true,
    action,
    settingsPath,
    backup,
    entry: expected,
    created: !existed,
    message: existed
      ? action === "added"
        ? "已追加 2 条独立 entry（UserPromptSubmit 武器库预查 + Stop 回执门）"
        : "已原地更新 / 补齐自己的 entry（两个事件各 1 条，未重复）"
      : "settings.json 不存在，已新建并写入",
  };
}

/** --uninstall：从两个事件里删掉带自己标记的 hook / 条目；别家的原样不动。 */
export function uninstallHook(opts = {}) {
  const home = opts.home || os.homedir();
  const skillDir = path.resolve(opts.skillDir || DEFAULT_SKILL_DIR);
  const settingsPath = resolveSettingsPath(opts.settings, home);
  const { existed, settings } = readSettingsForWrite(settingsPath);
  if (!existed) {
    return { ok: true, action: "not-installed", settingsPath, backup: null, message: "settings.json 不存在，没装过，未改动文件" };
  }
  assertHookShape(settings, settingsPath);
  const totalOwn = HOOK_EVENTS.reduce((n, ev) => n + ownEntriesOf(settings, ev).length, 0);
  if (!totalOwn) {
    return { ok: true, action: "not-installed", settingsPath, backup: null, message: "没装武器库闸 hook（没有 --agent-playbook-hook-v1 条目），未改动文件" };
  }
  const before = JSON.parse(JSON.stringify(settings));
  for (const ev of HOOK_EVENTS) {
    const arr = settings.hooks && Array.isArray(settings.hooks[ev]) ? settings.hooks[ev] : [];
    for (let i = arr.length - 1; i >= 0; i--) {
      if (!isOwnEntry(arr[i])) continue;
      const rest = (Array.isArray(arr[i].hooks) ? arr[i].hooks : []).filter((h) => !isOwnHook(h));
      if (rest.length) arr[i] = { ...arr[i], hooks: rest };
      else arr.splice(i, 1);
    }
  }
  const verifyUninstall = (b, a) => {
    for (const k of Object.keys(b)) {
      if (k !== "hooks" && !deepEq(b[k], a[k])) return `顶层键 ${k} 被改动`;
    }
    for (const k of Object.keys(a)) {
      if (k !== "hooks" && !(k in b)) return `多出顶层键 ${k}`;
    }
    const bh = b.hooks || {};
    const ah = a.hooks || {};
    const allowed = new Set(HOOK_EVENTS);
    for (const k of Object.keys(bh)) {
      if (!allowed.has(k) && !deepEq(bh[k], ah[k])) return `hooks.${k} 被改动`;
    }
    for (const k of Object.keys(ah)) {
      if (!allowed.has(k) && !(k in bh)) return `多出 hooks.${k}`;
    }
    for (const ev of HOOK_EVENTS) {
      const bArr = Array.isArray(bh[ev]) ? bh[ev] : [];
      const aArr = Array.isArray(ah[ev]) ? ah[ev] : [];
      if (!deepEq(bArr.filter((e) => !isOwnEntry(e)), aArr.filter((e) => !isOwnEntry(e)))) return `${ev} 里其它条目被改动`;
      if (aArr.some(isOwnEntry)) return `${ev}：自己的条目没删干净`;
      const foreignBeforeAll = bArr.flatMap((e) => (e && Array.isArray(e.hooks) ? e.hooks : [])).filter((h) => !isOwnHook(h));
      const foreignAfterAll = aArr.flatMap((e) => (e && Array.isArray(e.hooks) ? e.hooks : [])).filter((h) => !isOwnHook(h));
      if (!deepEq(foreignBeforeAll, foreignAfterAll)) return `${ev}：其它 hook 被改动`;
      const foreignInOwnBefore = foreignInOwn(bArr);
      if (foreignInOwnBefore.length && !foreignInOwnBefore.every((h) => foreignAfterAll.some((x) => deepEq(x, h)))) return `${ev}：自己条目里原有的其它 hook 丢了`;
    }
    return "";
  };
  const backup = writeWithVerify(settingsPath, existed, before, settings, verifyUninstall, true);
  return { ok: true, action: "removed", settingsPath, backup, message: "已移除自己的 hook 条目（两个事件）；其它 hook / 顶层键未动" };
}

/* ======================= CLI ======================= */

const VERDICT_TEXT = {
  installed: "已装（无漂移）",
  drift: "已装但有漂移",
  propose: "未装（会提议安装）",
  refused: "未装（已拒绝，不再提议）",
  "no-host": "未装（没有 settings.json，非 Claude Code 宿主不提议）",
  invalid: "settings.json 读不了（非法 JSON 或顶层不是对象）",
};

function printStatus(r, json) {
  if (json) {
    console.log(JSON.stringify(r, null, 2));
    return;
  }
  console.log(`武器库闸 hook：${VERDICT_TEXT[r.verdict] || r.verdict}`);
  console.log(`settings：${r.settingsPath}${r.settingsExists ? "" : "（不存在）"}`);
  console.log(`脚本：${r.scriptPath}（${r.scriptExists ? "存在" : "不存在"}）`);
  console.log(`状态文件（拒绝记录）：${r.stateFile}`);
  if (r.error) console.log(`错误：${r.error}`);
  if (r.drift && r.drift.length) console.log(`漂移：${r.drift.join("；")}`);
  if (r.entry) console.log(`条目：${JSON.stringify(r.entry)}`);
  if (r.verdict === "propose" || r.verdict === "refused" || r.verdict === "no-host") console.log(`安装命令：${r.installCommand}`);
}

function main() {
  const argv = process.argv.slice(2);
  const opt = { action: "", settings: "", json: false, help: false, bad: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--install" || a === "--uninstall" || a === "--status") opt.action = a.slice(2);
    else if (a === "--settings") opt.settings = argv[++i] || "";
    else if (a.startsWith("--settings=")) opt.settings = a.slice("--settings=".length);
    else if (a === "--json") opt.json = true;
    else if (a === "-h" || a === "--help") opt.help = true;
    else opt.bad = a;
  }
  const usage = () => {
    console.log("用法：node hook-manager.mjs --install | --uninstall | --status [--settings <settings.json>] [--json]");
    console.log("  默认 settings：~/.claude/settings.json；装 2 条 entry（UserPromptSubmit 武器库预查 + Stop 回执门；同步、timeout 5s），标记 --agent-playbook-hook-v1。");
    console.log("  --install 写入前备份 settings.json.bak-YYYYMMDD-HHMMSS（不覆盖旧备份），写后逐字段核对；--status 只读（报已装 / 漂移）。");
  };
  if (opt.help || !opt.action) {
    usage();
    process.exit(opt.help ? 0 : 2);
  }
  if (opt.bad) {
    console.error(`未知参数：${opt.bad}`);
    usage();
    process.exit(2);
  }
  if (opt.action === "status") {
    const r = detectWeaponHook({ settings: opt.settings || undefined });
    printStatus(r, opt.json);
    process.exit(r.verdict === "invalid" ? 1 : 0);
  }
  try {
    const r = opt.action === "install" ? installHook({ settings: opt.settings || undefined }) : uninstallHook({ settings: opt.settings || undefined });
    if (opt.json) {
      console.log(JSON.stringify(r, null, 2));
    } else {
      console.log(`${r.ok ? "✓" : "✗"} ${opt.action === "install" ? "安装" : "卸载"}：${r.message || r.action}`);
      console.log(`settings：${r.settingsPath}`);
      if (r.backup) console.log(`备份：${r.backup}`);
      if (r.entry) console.log(`条目：${JSON.stringify({ hooks: [r.entry] })}`);
    }
    process.exit(r.ok ? 0 : 1);
  } catch (err) {
    console.error(`✗ ${(err && err.message) || err}`);
    process.exit(1);
  }
}

const isMain = (() => {
  try {
    return !!process.argv[1] && fs.realpathSync(path.resolve(process.argv[1])) === fs.realpathSync(SELF_PATH);
  } catch {
    return false;
  }
})();
if (isMain) main();
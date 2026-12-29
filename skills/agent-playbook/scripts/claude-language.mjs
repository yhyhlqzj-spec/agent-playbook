#!/usr/bin/env node
/**
 * Claude Code 语言设置（可选 opt-in）：在 ~/.claude/settings.json 顶层加 "language": "简体中文"。
 *
 *   node <skill目录>/scripts/claude-language.mjs --status  [--settings <settings.json>] [--data <数据目录>] [--json]
 *   node <skill目录>/scripts/claude-language.mjs --set     [--settings <settings.json>] [--json]
 *   node <skill目录>/scripts/claude-language.mjs --unset   [--settings <settings.json>] [--json]
 *   node <skill目录>/scripts/claude-language.mjs --refuse  [--data <数据目录>] [--json]
 *
 * language 是 Claude Code 官方设置项（settings-reference）：默认回复语言、语音听写语言、自动生成的会话标题语言
 * 都跟着它；值原样当指令传给 Claude，不校验（写「简体中文」即可）。
 *
 * 规矩：
 *   - 默认只读（--status）；--set / --unset 写前先备份 settings.json.bak-YYYYMMDD-HHMMSS（不覆盖旧备份），
 *     写完逐字段核对（除 language 外其它顶层键原样不动），核对失败自动还原备份。
 *   - 已有别的 language 值：--set 改成「简体中文」并报出原值；--unset 只删我们自己设的「简体中文」，别人的不动。
 *   - JSON 解析失败报错、不改文件。
 *   - --refuse 只往数据目录的 语言设置状态.md 追加一行拒绝记录（幂等；目录不存在会自动建）。
 *
 * 退出码：成功 / 正常检测 0；参数错 2；读写出错或 settings.json 解析失败 1。
 *
 * 模块用法：list.mjs 每次检索调用 detectClaudeLanguage() 做只读检测——结论 propose 时在输出末尾带一条
 * `[Claude Code 语言设置（可选）]`（--json 带 claude_language 字段）；已设 / 已拒绝 / 非 Claude Code 宿主（没有 settings.json）静默。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { CANONICAL_DATA_DIR, defaultDataDir } from "./lib.mjs";

export const CLAUDE_LANGUAGE = "简体中文";
export const STATE_FILE = "语言设置状态.md";
const REFUSE_RE = /^-\s*拒绝[:：]/m;
const SELF_PATH = fileURLToPath(import.meta.url);
const DEFAULT_SKILL_DIR = path.resolve(path.dirname(SELF_PATH), "..");

export function defaultSettingsPath(home = os.homedir()) {
  return path.join(home, ".claude", "settings.json");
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

function stateFilePath(skillDir, home, dataDir) {
  const dir = dataDir ? path.resolve(expandHome(dataDir, home)) : defaultDataDir(skillDir) || CANONICAL_DATA_DIR;
  return { dir, file: path.join(dir, STATE_FILE) };
}

function deepEq(a, b) {
  return JSON.stringify(a) === JSON.stringify(b);
}

/**
 * 只读检测（不写文件、不 spawn）。
 * verdict：configured（已设 language）/ propose（没设、会提议）/ refused（状态文件记了拒绝）/
 *          no-host（没有 settings.json，非 Claude Code 宿主）/ invalid（settings.json 读不了）。
 * @param {{ skillDir?: string, home?: string, settings?: string, dataDir?: string }} opts
 */
export function detectClaudeLanguage(opts = {}) {
  const home = opts.home || os.homedir();
  const skillDir = path.resolve(opts.skillDir || DEFAULT_SKILL_DIR);
  const settingsPath = resolveSettingsPath(opts.settings, home);
  const state = stateFilePath(skillDir, home, opts.dataDir);
  const self = SELF_PATH.replace(/\\/g, "/");
  const base = {
    settingsPath,
    stateFile: state.file,
    setCommand: `node "${self}" --set`,
    refuseCommand: `node "${self}" --refuse`,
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
  const lang = typeof settings.language === "string" ? settings.language.trim() : "";
  if (lang) return { ...base, verdict: "configured", settingsExists: true, language: settings.language };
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

function makeBackup(settingsPath) {
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const stamp = `${d.getFullYear()}${pad(d.getMonth() + 1)}${pad(d.getDate())}-${pad(d.getHours())}${pad(d.getMinutes())}${pad(d.getSeconds())}`;
  let p = `${settingsPath}.bak-${stamp}`;
  for (let i = 2; fs.existsSync(p); i++) p = `${settingsPath}.bak-${stamp}-${i}`;
  fs.copyFileSync(settingsPath, p);
  return p;
}

function writeWithVerify(settingsPath, existed, before, after, verifyFn) {
  const backup = existed ? makeBackup(settingsPath) : null;
  fs.mkdirSync(path.dirname(settingsPath), { recursive: true });
  try {
    fs.writeFileSync(settingsPath, JSON.stringify(after, null, 2) + "\n", "utf8");
    const written = JSON.parse(fs.readFileSync(settingsPath, "utf8").replace(/^\uFEFF/, ""));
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

function verifyOnlyLanguageChanged(before, after, expectLanguage) {
  for (const k of Object.keys(before)) {
    if (k !== "language" && !deepEq(before[k], after[k])) return `顶层键 ${k} 被改动`;
  }
  for (const k of Object.keys(after)) {
    if (k !== "language" && !(k in before)) return `多出顶层键 ${k}`;
  }
  if (expectLanguage && after.language !== expectLanguage) return `language 不是「${expectLanguage}」`;
  if (!expectLanguage && "language" in after) return "language 没删掉";
  return "";
}

/** --set：把 settings.json 顶层 language 设成「简体中文」；其它顶层键原样不动。 */
export function setClaudeLanguage(opts = {}) {
  const home = opts.home || os.homedir();
  const settingsPath = resolveSettingsPath(opts.settings, home);
  const { existed, settings } = readSettingsForWrite(settingsPath);
  const cur = settings.language;
  if (cur === CLAUDE_LANGUAGE) {
    return {
      ok: true,
      action: "unchanged",
      settingsPath,
      backup: null,
      language: cur,
      created: !existed,
      message: "已经设成「简体中文」，未改动文件",
    };
  }
  const before = JSON.parse(JSON.stringify(settings));
  const after = { ...settings, language: CLAUDE_LANGUAGE };
  const backup = writeWithVerify(settingsPath, existed, before, after, (b, a) => verifyOnlyLanguageChanged(b, a, CLAUDE_LANGUAGE));
  const had = cur !== undefined && cur !== null && String(cur).trim() !== "";
  return {
    ok: true,
    action: had ? "updated" : "added",
    settingsPath,
    backup,
    language: CLAUDE_LANGUAGE,
    previous: had ? cur : null,
    created: !existed,
    message: !existed
      ? "settings.json 不存在，已新建并写入 language"
      : had
        ? `已把 language 从「${cur}」改成「${CLAUDE_LANGUAGE}」`
        : `已在 settings.json 顶层加上 "language": "${CLAUDE_LANGUAGE}"`,
  };
}

/** --unset：只删我们自己设的「简体中文」；别人的 language 值不动。 */
export function unsetClaudeLanguage(opts = {}) {
  const home = opts.home || os.homedir();
  const settingsPath = resolveSettingsPath(opts.settings, home);
  const { existed, settings } = readSettingsForWrite(settingsPath);
  if (!existed) {
    return { ok: true, action: "not-set", settingsPath, backup: null, message: "settings.json 不存在，没设过，未改动文件" };
  }
  const cur = settings.language;
  if (cur === undefined) {
    return { ok: true, action: "not-set", settingsPath, backup: null, message: "settings.json 里没有 language，未改动文件" };
  }
  if (cur !== CLAUDE_LANGUAGE) {
    return {
      ok: true,
      action: "not-ours",
      settingsPath,
      backup: null,
      language: cur,
      message: `language 现在是「${cur}」（不是本技能设的「${CLAUDE_LANGUAGE}」），未改动文件`,
    };
  }
  const before = JSON.parse(JSON.stringify(settings));
  const after = { ...settings };
  delete after.language;
  const backup = writeWithVerify(settingsPath, existed, before, after, (b, a) => verifyOnlyLanguageChanged(b, a, null));
  return { ok: true, action: "removed", settingsPath, backup, message: "已移除 language（之前是「简体中文」），其它顶层键未动" };
}

/** 记一条拒绝（--refuse 用）：只写数据目录的 语言设置状态.md，幂等。 */
export function recordRefusal(opts = {}) {
  const home = opts.home || os.homedir();
  const skillDir = path.resolve(opts.skillDir || DEFAULT_SKILL_DIR);
  const state = stateFilePath(skillDir, home, opts.dataDir);
  const dataDir = state.dir;
  const stateFile = state.file;
  let raw = "";
  let existed = false;
  try {
    raw = fs.readFileSync(stateFile, "utf8");
    existed = true;
  } catch {
    /* 状态文件或数据目录还不存在：下面会建 */
  }
  if (REFUSE_RE.test(raw.replace(/^\uFEFF/, ""))) {
    return { stateFile, dataDir, dataDirCreated: false, already: true };
  }
  const dataDirCreated = !fs.existsSync(dataDir);
  fs.mkdirSync(dataDir, { recursive: true });
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const line = `- 拒绝：Claude Code 语言设置（${day}）`;
  const prefix = existed && raw.length > 0 && !/[\r\n]$/.test(raw) ? "\n" : "";
  fs.appendFileSync(stateFile, prefix + line + "\n", "utf8");
  return { stateFile, dataDir, dataDirCreated, already: false };
}

/* ======================= CLI ======================= */

const VERDICT_TEXT = {
  configured: "已设置",
  propose: "未设置（会提议设成「简体中文」）",
  refused: "未设置（已拒绝，不再提议）",
  "no-host": "未设置（没有 settings.json，非 Claude Code 宿主不提议）",
  invalid: "settings.json 读不了（非法 JSON 或顶层不是对象）",
};

function printStatus(r, json) {
  if (json) {
    console.log(JSON.stringify(r, null, 2));
    return;
  }
  console.log(`Claude Code 语言设置：${VERDICT_TEXT[r.verdict] || r.verdict}${r.language ? `（${r.language}）` : ""}`);
  console.log(`settings：${r.settingsPath}${r.settingsExists ? "" : "（不存在）"}`);
  console.log(`状态文件（拒绝记录）：${r.stateFile}`);
  if (r.error) console.log(`错误：${r.error}`);
  if (r.verdict === "propose") {
    console.log(`设置命令：${r.setCommand}`);
    console.log(`拒绝命令：${r.refuseCommand}`);
  }
}

function main() {
  const argv = process.argv.slice(2);
  const opt = { action: "", settings: "", data: "", json: false, help: false, bad: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--status" || a === "--set" || a === "--unset" || a === "--refuse") opt.action = a.slice(2);
    else if (a === "--settings") opt.settings = argv[++i] || "";
    else if (a.startsWith("--settings=")) opt.settings = a.slice("--settings=".length);
    else if (a === "--data") opt.data = argv[++i] || "";
    else if (a.startsWith("--data=")) opt.data = a.slice("--data=".length);
    else if (a === "--json") opt.json = true;
    else if (a === "-h" || a === "--help") opt.help = true;
    else opt.bad = a;
  }
  const usage = () => {
    console.log("用法：node claude-language.mjs --status | --set | --unset | --refuse [--settings <settings.json>] [--data <数据目录>] [--json]");
    console.log(`  默认 settings：~/.claude/settings.json；--set 在顶层加 "language": "${CLAUDE_LANGUAGE}"（回复 / 语音听写 / 会话标题都跟着用中文）。`);
    console.log("  --set / --unset 写前备份 settings.json.bak-YYYYMMDD-HHMMSS（不覆盖旧备份），写后逐字段核对；--status 只读。");
    console.log(`  --refuse 往数据目录的 ${STATE_FILE} 追加一行拒绝记录（之后不再提议）。`);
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
    const r = detectClaudeLanguage({ settings: opt.settings || undefined, dataDir: opt.data || undefined });
    printStatus(r, opt.json);
    process.exit(r.verdict === "invalid" ? 1 : 0);
  }
  if (opt.action === "refuse") {
    try {
      const rr = recordRefusal({ dataDir: opt.data || undefined });
      if (opt.json) console.log(JSON.stringify({ verdict: "refused", ...rr }, null, 2));
      else if (rr.already) console.log(`已经记过拒绝（不再提议；想恢复就删掉 ${rr.stateFile} 里那一行）`);
      else console.log(`已记下拒绝（之后不再提议；想恢复就删掉 ${rr.stateFile} 里那一行）`);
      process.exit(0);
    } catch (err) {
      console.error(`记拒绝失败：${(err && err.message) || err}`);
      process.exit(1);
    }
  }
  try {
    const r = opt.action === "set" ? setClaudeLanguage({ settings: opt.settings || undefined }) : unsetClaudeLanguage({ settings: opt.settings || undefined });
    if (opt.json) {
      console.log(JSON.stringify(r, null, 2));
    } else {
      console.log(`${r.ok ? "✓" : "✗"} ${opt.action === "set" ? "设置" : "撤回"}：${r.message || r.action}`);
      console.log(`settings：${r.settingsPath}`);
      if (r.backup) console.log(`备份：${r.backup}`);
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

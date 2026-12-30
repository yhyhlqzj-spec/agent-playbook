#!/usr/bin/env node
/**
 * 手册技能更新检查（隐性、按需、带缓存）：Skill 命中时顺手看本技能（含共享手册）有没有新版。
 *
 *   node <skill目录>/scripts/update-check.mjs [--json] [--force] [--data <数据目录>]
 *
 * 规矩：
 *   - 不每轮联网：结果缓存在数据目录 `更新检查状态.json`，默认 24 小时内直接读缓存秒退（不联网、不输出）。
 *   - 只读、只提示：不自动更新、不改任何技能文件。有新版时输出一行 `[更新] …`（含当前版 → 最新版、更新入口）；
 *     已是最新 / 查不到 / 离线一律静默（退出码 0）。
 *   - 更新动作归用户：同意后才按更新入口更新（全局安装 / 改环境前先问用户）。
 *   - 上游默认取公开仓库 main 分支的 version.json；`AP_UPDATE_CHECK_URL` 可换地址（测试用）；
 *     `AP_UPDATE_CHECK_TTL_MS` 可改缓存时长（测试用）；`AP_NO_UPDATE_CHECK=1` 完全不联网。
 *
 * 退出码：正常 0（结果看输出 / --json）；参数错 2。
 */
import fs from "node:fs";
import path from "node:path";
import http from "node:http";
import https from "node:https";
import { fileURLToPath } from "node:url";
import { CANONICAL_DATA_DIR, defaultDataDir } from "./lib.mjs";

const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(SCRIPT_DIR, "..");
const DEFAULT_URL = "https://raw.githubusercontent.com/yhyhlqzj-spec/agent-playbook/main/skills/agent-playbook/version.json";
const TTL_MS = Number(process.env.AP_UPDATE_CHECK_TTL_MS) > 0 ? Number(process.env.AP_UPDATE_CHECK_TTL_MS) : 24 * 60 * 60 * 1000;
const TIMEOUT_MS = Number(process.env.AP_UPDATE_CHECK_TIMEOUT_MS) > 0 ? Number(process.env.AP_UPDATE_CHECK_TIMEOUT_MS) : 6000;
const STATE_FILE = "更新检查状态.json";

function parseArgs(argv) {
  const opt = { json: false, force: false, data: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--json") opt.json = true;
    else if (a === "--force") opt.force = true;
    else if (a === "--data") {
      if (i + 1 >= argv.length) return { error: "--data 需要一个目录" };
      opt.data = argv[++i];
    }
    else return { error: `不认识的参数：${a}` };
  }
  return opt;
}

function readLocalVersion() {
  try {
    const j = JSON.parse(fs.readFileSync(path.join(SKILL_DIR, "version.json"), "utf8"));
    return { version: String(j.version || ""), notes: String(j.notes || "") };
  } catch {
    return { version: "", notes: "" };
  }
}

function cmpVersion(a, b) {
  const parse = (v) => {
    const [core, pre = ""] = String(v).trim().split("+")[0].split(/-(.*)/s);
    return { core: core.split(".").map((x) => parseInt(x, 10) || 0), pre: pre ? pre.split(".") : [] };
  };
  const A = parse(a), B = parse(b);
  for (let i = 0; i < Math.max(A.core.length, B.core.length); i++) {
    const x = A.core[i] || 0, y = B.core[i] || 0;
    if (x !== y) return x > y ? 1 : -1;
  }
  if (!A.pre.length && !B.pre.length) return 0;
  if (!A.pre.length) return 1;
  if (!B.pre.length) return -1;
  for (let i = 0; i < Math.max(A.pre.length, B.pre.length); i++) {
    const x = A.pre[i], y = B.pre[i];
    if (x === undefined) return -1;
    if (y === undefined) return 1;
    if (x === y) continue;
    const nx = /^[0-9]+$/.test(x), ny = /^[0-9]+$/.test(y);
    if (nx && ny) return Number(x) > Number(y) ? 1 : -1;
    if (nx) return -1;
    if (ny) return 1;
    return x > y ? 1 : -1;
  }
  return 0;
}

function fetchJson(url, timeoutMs) {
  return new Promise((resolve, reject) => {
    let u;
    try {
      u = new URL(url);
    } catch (e) {
      reject(new Error("地址无效"));
      return;
    }
    const mod = u.protocol === "http:" ? http : https;
    let done = false;
    let timer = null;
    const finish = (err, val) => {
      if (done) return;
      done = true;
      if (timer) clearTimeout(timer);
      if (err) reject(err);
      else resolve(val);
    };
    const req = mod.get(u, { headers: { "User-Agent": "agent-playbook-update-check" } }, (res) => {
      if (res.statusCode !== 200) {
        res.resume();
        finish(new Error(`HTTP ${res.statusCode}`));
        return;
      }
      let body = "";
      res.setEncoding("utf8");
      res.on("error", (e) => finish(e));
      res.on("aborted", () => finish(new Error("连接中断")));
      res.on("data", (d) => {
        body += d;
        if (body.length > 200000) req.destroy(new Error("响应过大"));
      });
      res.on("end", () => {
        try {
          finish(null, JSON.parse(body));
        } catch {
          finish(new Error("响应不是 JSON"));
        }
      });
    });
    timer = setTimeout(() => {
      req.destroy();
      finish(new Error("超时"));
    }, timeoutMs);
    req.setTimeout(timeoutMs, () => req.destroy(new Error("超时")));
    req.on("error", (e) => finish(e));
  });
}

function readCache(file) {
  try {
    return JSON.parse(fs.readFileSync(file, "utf8"));
  } catch {
    return null;
  }
}

function writeCache(file, data) {
  try {
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const tmp = `${file}.tmp-${process.pid}`;
    fs.writeFileSync(tmp, JSON.stringify(data, null, 2) + "\n", "utf8");
    fs.renameSync(tmp, file);
  } catch {
    /* 缓存写不了不影响本次结果 */
  }
}

async function main() {
  const opt = parseArgs(process.argv.slice(2));
  if (opt.error) {
    console.error(opt.error);
    process.exit(2);
  }
  const local = readLocalVersion();
  const dataDir = opt.data || defaultDataDir(SKILL_DIR) || CANONICAL_DATA_DIR;
  const cacheFile = path.join(dataDir, STATE_FILE);
  const now = Date.now();
  const cache = readCache(cacheFile);
  const fresh = cache && Number.isFinite(cache.checkedAt) && now - cache.checkedAt >= 0 && now - cache.checkedAt < TTL_MS;

  let latest = cache && cache.latest ? String(cache.latest) : "";
  let error = "";
  let fromCache = true;

  if (!fresh || opt.force) {
    fromCache = false;
    if (process.env.AP_NO_UPDATE_CHECK === "1") {
      error = "已关闭检查";
    } else {
      try {
        const up = await fetchJson(process.env.AP_UPDATE_CHECK_URL || DEFAULT_URL, TIMEOUT_MS);
        latest = String((up && up.version) || "");
        if (!latest) error = "上游没写版本号";
      } catch (e) {
        error = String((e && e.message) || e);
      }
      writeCache(cacheFile, {
        checkedAt: now,
        latest: latest || "",
        error: error || "",
        source: process.env.AP_UPDATE_CHECK_URL || DEFAULT_URL,
      });
    }
  }

  let state = "unknown";
  if (local.version && latest) state = cmpVersion(latest, local.version) > 0 ? "update" : "current";

  if (opt.json) {
    console.log(
      JSON.stringify({
        state,
        current: local.version,
        latest,
        from_cache: fromCache,
        checked_at: new Date(fromCache && cache && cache.checkedAt ? cache.checkedAt : now).toISOString(),
        error: fromCache ? String((cache && cache.error) || "") : error,
      }),
    );
    return;
  }

  if (state === "update") {
    console.log(
      `[更新] 手册技能 agent-playbook ${local.version} → ${latest}（共享手册随技能一起更新）。更新：npx skills update agent-playbook —— 先问用户，同意再更。`,
    );
  }
}

main().catch(() => {
  // 更新检查永远不打断主流程
  process.exit(0);
});

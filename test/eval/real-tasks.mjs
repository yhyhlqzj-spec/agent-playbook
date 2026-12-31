#!/usr/bin/env node
/**
 * 真实任务评测集第一道门（离线、确定性）。
 *
 *   node test/eval/real-tasks.mjs
 *
 * 读同目录 real-tasks.jsonl（约 75 条：真实历史 / 漏检索 / 检索失败 / 人工边界 / 歧义 / 口语 / 负例），
 * 逐条跑 list.mjs（隔离的临时项目 + 仓库自带共享库，不读本机私有手册），统计：
 *   - 召回：正例（should_retrieve=true）的 Recall@3 / MRR / Top1
 *   - 触发率：正例里对口手册进入返回候选（score>0）的比例
 *   - 误触发：负例（should_retrieve=false）里检索给出词法强命中的比例
 * 门槛（第一道门，非统计结论）：Recall@3 ≥ 90% · MRR ≥ 0.8 · 触发率 ≥ 90% · 误触发 ≤ 20%。
 *
 * 说明：离线脚本只能测「检索层」——负例误触发按 list.mjs 的 lexical_strong 计；
 * 「agent 是否记得调 list.mjs」属触发层，不在本离线评测内。
 * 退出码 0 = 达标，1 = 数据集/运行错误，2 = 未达标。
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..", "..");
const listScript = path.join(repo, "skills", "agent-playbook", "scripts", "list.mjs");
const library = path.join(repo, "skills", "agent-playbook", "library");
const datasetPath = path.join(here, "real-tasks.jsonl");

const THRESHOLDS = {
  recall3: 0.9,
  mrr: 0.8,
  trigger: 0.9,
  falseTrigger: 0.2,
};

function loadCases() {
  const raw = fs.readFileSync(datasetPath, "utf8");
  const cases = [];
  const ids = new Set();
  for (const [i, line] of raw.split(/\r?\n/).entries()) {
    if (!line.trim()) continue;
    let c;
    try {
      c = JSON.parse(line);
    } catch (err) {
      throw new Error(`第 ${i + 1} 行不是合法 JSON：${err.message}`);
    }
    for (const k of ["id", "category", "query", "should_retrieve", "source"]) {
      if (!(k in c)) throw new Error(`第 ${i + 1} 行缺字段 ${k}`);
    }
    if (ids.has(c.id)) throw new Error(`id 重复：${c.id}`);
    ids.add(c.id);
    if (typeof c.should_retrieve !== "boolean") throw new Error(`${c.id}：should_retrieve 要是布尔值`);
    if (c.should_retrieve && !c.expected) throw new Error(`${c.id}：should_retrieve=true 必须写 expected`);
    if (!c.should_retrieve && c.expected) throw new Error(`${c.id}：should_retrieve=false 时 expected 应为 null`);
    cases.push(c);
  }
  return cases;
}

function runList(query, cwd) {
  const env = { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1", AGENT_PLAYBOOK_LIBRARY: library };
  delete env.AGENT_PLAYBOOK_ROOT;
  const r = spawnSync(process.execPath, [listScript, query, "--json", "--top", "20"], { cwd, encoding: "utf8", env });
  try {
    return JSON.parse(r.stdout);
  } catch {
    return { candidates: [], lexical: "parse_error", _err: r.stderr };
  }
}

let cases;
try {
  cases = loadCases();
} catch (err) {
  console.error(`数据集错误：${err.message}`);
  process.exit(1);
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ap-real-tasks-"));
const project = path.join(tmp, "项目");
fs.mkdirSync(project, { recursive: true });
fs.writeFileSync(path.join(project, "package.json"), "{}\n");

const rows = [];
try {
  for (const c of cases) {
    const j = runList(c.query, project);
    const ids = (j.candidates || []).map((x) => x.id);
    const rank = c.expected ? ids.indexOf(c.expected) : -1;
    rows.push({ ...c, ids, rank, lexical: j.lexical || "unknown", count: ids.length });
  }
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

const positives = rows.filter((r) => r.should_retrieve);
const negatives = rows.filter((r) => !r.should_retrieve);

const rate = (num, den) => (den ? num / den : 0);
const recall3 = rate(positives.filter((r) => r.rank >= 0 && r.rank < 3).length, positives.length);
const mrr = positives.length ? positives.reduce((s, r) => s + (r.rank >= 0 ? 1 / (r.rank + 1) : 0), 0) / positives.length : 0;
const top1 = rate(positives.filter((r) => r.rank === 0).length, positives.length);
const trigger = rate(positives.filter((r) => r.rank >= 0).length, positives.length);
const falseTriggers = negatives.filter((r) => r.lexical === "lexical_strong");
const falseTrigger = rate(falseTriggers.length, negatives.length);

const pct = (x) => `${(x * 100).toFixed(1)}%`;
const categories = [...new Set(rows.map((r) => r.category))];
const lines = [];
lines.push("# 真实任务评测集 · 第一道门（list.mjs 离线检索）");
lines.push("");
lines.push(`> 数据集 ${rows.length} 条（正例 ${positives.length} · 负例 ${negatives.length}）· 分类：${categories.map((k) => `${k} ${rows.filter((r) => r.category === k).length}`).join(" / ")}`);
lines.push("> 离线脚本只测检索层；负例误触发 = should_retrieve=false 且词法强命中（lexical_strong）。");
lines.push("");
lines.push(`- Recall@3 **${pct(recall3)}**（门槛 ≥ ${pct(THRESHOLDS.recall3)}）· MRR **${mrr.toFixed(3)}**（≥ ${THRESHOLDS.mrr}）· Top1 **${pct(top1)}**`);
lines.push(`- 触发率（正例里对口手册进候选）**${pct(trigger)}**（≥ ${pct(THRESHOLDS.trigger)}）`);
lines.push(`- 误触发（负例词法强命中）**${pct(falseTrigger)}**（≤ ${pct(THRESHOLDS.falseTrigger)}，n=${negatives.length}）`);
lines.push("");
lines.push("## 分类统计");
lines.push("");
lines.push("| 分类 | 总数 | 正例 | 负例 | Recall@3 | 触发率 |");
lines.push("|---|---|---|---|---|---|");
for (const cat of categories) {
  const rs = rows.filter((r) => r.category === cat);
  const ps = rs.filter((r) => r.should_retrieve);
  lines.push(`| ${cat} | ${rs.length} | ${ps.length} | ${rs.length - ps.length} | ${pct(rate(ps.filter((r) => r.rank >= 0 && r.rank < 3).length, ps.length))} | ${pct(rate(ps.filter((r) => r.rank >= 0).length, ps.length))} |`);
}
const misses = rows.filter((r) => (r.should_retrieve && (r.rank < 0 || r.rank >= 3)) || (!r.should_retrieve && r.lexical === "lexical_strong"));
if (misses.length) {
  lines.push("");
  lines.push("## 未达标条目");
  lines.push("");
  lines.push("| id | 分类 | 任务 | 期望 | 结果 |");
  lines.push("|---|---|---|---|---|");
  for (const r of misses) {
    const result = r.should_retrieve ? `rank ${r.rank >= 0 ? r.rank + 1 : "未进候选"}（top3: ${r.ids.slice(0, 3).join(", ") || "-"}）` : `词法强命中 → ${r.ids[0] || "-"}`;
    lines.push(`| ${r.id} | ${r.category} | ${r.query} | ${r.expected || "-"} | ${result} |`);
  }
}
const pass = recall3 >= THRESHOLDS.recall3 && mrr >= THRESHOLDS.mrr && trigger >= THRESHOLDS.trigger && falseTrigger <= THRESHOLDS.falseTrigger;
console.log(lines.join("\n"));
console.log("-".repeat(48));
console.log(`第一道门：${pass ? "达标" : "未达标"}（Recall@3 ${pct(recall3)} · MRR ${mrr.toFixed(3)} · 触发率 ${pct(trigger)} · 误触发 ${pct(falseTrigger)}）`);
process.exit(pass ? 0 : 2);
/**
 * 现场扫已装 skill（SKILL.md），给「这台机器上有没有能直接用的 skill」一个轻量答案。
 *
 *   node scripts/list.mjs --search "<关键词>" --top 5
 *
 * 设计（v1，有意从简）：
 *   - 不建索引、不缓存、不落盘：每次现扫。实测本机 772 个 skill 整本读完约 120ms，
 *     只读前 8KB 约 370ms（含四个安装根、按 name 去重）——够快，先不加复杂度。
 *   - 扫四个安装根（agents / claude / codex / magpie），**按目录名（= skill name）去重**：
 *     这四处是同一批技能的副本，不去重会重复四倍。
 *   - maxdepth 3：顶层之外还有嵌套 skill（如 xxx/debugging/SKILL.md），只扫顶层会漏。
 *   - 只读前 8KB 拿 frontmatter：实测 772 个里只有 1 个拿不到 description。
 *   - 作者显式关掉自动触发的（disable-model-invocation / autoinvoke:false /
 *     allow_implicit_invocation:false）**照样列出来，但打 [需显式触发]**：
 *     本机 19% 的 skill 是关着的，不标出来 agent 会去隐式调用一个作者明确关掉的 skill。
 *   - 打分用与手册检索同一套分词（tokenize.mjs），name 权重高、description 次之；
 *     只输出 name + 路径 + 安装根 + 一句命中理由，**不塞正文**。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { tokenize, TYPE_WEIGHT } from "./tokenize.mjs";

const HOME = os.homedir();

/** 四个安装根：id 用于输出里标明「这份 skill 属于哪个环境」。 */
export const SKILL_ROOTS = [
  { id: "agents", dir: path.join(HOME, ".agents", "skills") },
  { id: "claude", dir: path.join(HOME, ".claude", "skills") },
  { id: "codex", dir: path.join(HOME, ".codex", "skills") },
  { id: "magpie", dir: path.join(HOME, ".config", "magpie", "library", "skills") },
];

const HEAD_BYTES = 8192;
const MAX_DEPTH = 3;

/** 读文件前 N 字节（frontmatter 够用；比整本读完快，也避免把大 SKILL.md 全塞进内存）。 */
function readHead(file, bytes = HEAD_BYTES) {
  const fd = fs.openSync(file, "r");
  try {
    const buf = Buffer.alloc(bytes);
    const n = fs.readSync(fd, buf, 0, bytes, 0);
    return buf.subarray(0, n).toString("utf8").replace(/^﻿/, "");
  } finally {
    fs.closeSync(fd);
  }
}

/** 从 frontmatter 里取一个标量字段（只认单行 `key: value`，够用）。 */
function fmField(text, key) {
  const re = new RegExp(`^${key}:\\s*(.*)$`, "m");
  const m = text.match(re);
  if (!m) return "";
  let v = m[1].trim();
  if ((v.startsWith('"') && v.endsWith('"')) || (v.startsWith("'") && v.endsWith("'"))) v = v.slice(1, -1);
  return v;
}

/** 作者是否显式关掉了自动触发（三种平台写法都认）。 */
function autoInvokeOff(text) {
  const fm = text.slice(0, text.indexOf("\n---", 4) > 0 ? text.indexOf("\n---", 4) : HEAD_BYTES);
  return /disable-model-invocation\s*:\s*true|autoinvoke\s*:\s*false|allow_implicit_invocation\s*:\s*false/i.test(fm);
}

/** 扫一个根，返回 {name, file}；深度 ≤ MAX_DEPTH，跳过 node_modules 与隐藏目录。 */
function walkRoot(rootDir, out, depth = 0) {
  let ents;
  try {
    ents = fs.readdirSync(rootDir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const e of ents) {
    if (!e.isDirectory()) continue;
    if (e.name === "node_modules" || e.name.startsWith(".")) continue;
    const dir = path.join(rootDir, e.name);
    const file = path.join(dir, "SKILL.md");
    if (fs.existsSync(file)) out.push({ name: e.name, file, root: rootDir, depth: depth + 1 });
    if (depth + 1 < MAX_DEPTH) walkRoot(dir, out, depth + 1);
  }
}

/**
 * 扫全部安装根并去重（同一 name 只留第一个命中的）。
 * 返回 [{name, file, rootId, description, needsExplicit}]。
 */
export function scanSkills(roots = SKILL_ROOTS) {
  const seen = new Set();
  const skills = [];
  for (const r of roots) {
    const found = [];
    walkRoot(r.dir, found);
    for (const s of found) {
      const key = s.name.toLowerCase();
      if (seen.has(key)) continue;
      seen.add(key);
      let head = "";
      try {
        head = readHead(s.file);
      } catch {
        continue;
      }
      skills.push({
        name: fmField(head, "name") || s.name,
        file: s.file,
        rootId: r.id,
        description: fmField(head, "description"),
        needsExplicit: autoInvokeOff(head),
      });
    }
  }
  return skills;
}

/**
 * 常见虚词 / 万能词：命中它们没有区分度，反而会把无关 skill 顶上来
 * （实测「量子纠缠怎么解释」靠「怎么」命中了 dbs-content）。
 * 只挡最高频的一小撮，宁可漏挡也不把有意义的两字词误伤。
 */
const STOP_BIGRAMS = new Set([
  "怎么", "什么", "如何", "可以", "一个", "这个", "那个", "我们", "你们", "他们",
  "是不", "不是", "有没", "没有", "需要", "使用", "支持", "帮我", "一下", "东西",
  "今天", "明天", "昨天", "现在", "时候", "怎么", "怎样", "可以", "能否",
]);

/** 查词项集合（term → {weight, type}）。单字（uni）只作微调，不参与主判。 */
const SKILL_TYPE_WEIGHT = { word: 1, bi: 1, uni: 0.05 };
function queryTerms(query) {
  const m = new Map();
  for (const t of tokenize(query)) {
    if (t.type === "bi" && STOP_BIGRAMS.has(t.term)) continue;
    const w = SKILL_TYPE_WEIGHT[t.type] ?? 1;
    const prev = m.get(t.term);
    if (!prev || prev.weight < w) m.set(t.term, { weight: w, type: t.type });
  }
  return m;
}

const nameTokens = (s) => new Set(tokenize(s).map((t) => t.term));

/**
 * 给一个 skill 打分。
 *
 * 规则（v1 有意从简，可解释优先）：
 *   - 英文整词 / 中文 bigram 才算「真命中」；name 命中 ×3，description 命中 ×1。
 *   - 单字命中只给 0.05 微调，且**只有已经有真命中时才计**——否则「抖 / 链 / 表」这类单字
 *     会把一堆无关 skill 顶上来（实测过：lark-base 靠「链接」里的单字混进前五）。
 *   - 一个真命中都没有 → score 0，直接不进候选（宁可空结果，也不给假候选）。
 */
export function scoreSkill(skill, terms, descTerms) {
  const inName = nameTokens(skill.name);
  let score = 0;
  const hits = [];
  let unigramBonus = 0;
  for (const [term, { weight, type }] of terms) {
    const inN = inName.has(term);
    const inD = descTerms.has(term);
    if (!inN && !inD) continue;
    if (type === "uni") {
      unigramBonus += weight;
      continue;
    }
    score += inN ? weight * 3 : weight;
    hits.push(term);
  }
  if (!hits.length) return { score: 0, coverage: 0, hits: [] };
  return { score: score + Math.min(unigramBonus, 0.2), coverage: score, hits };
}

/**
 * 搜索：返回按分排序的候选（默认 top 5）。
 * 无命中时返回空数组——调用方据此走「未匹配 skill」兜底，不编造名字。
 */
export function searchSkills(query, { top = 5, roots = SKILL_ROOTS } = {}) {
  const q = String(query || "").trim();
  if (!q) return { query: q, scanned: 0, results: [] };
  const terms = queryTerms(q);
  const skills = scanSkills(roots);
  const scored = skills.map((s) => {
    const descTerms = nameTokens(s.description || "");
    const { score, coverage, hits } = scoreSkill(s, terms, descTerms);
    return { ...s, score, coverage, hits };
  });
  const results = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name))
    .slice(0, top);
  return { query: q, scanned: skills.length, results };
}

/** 一行命中理由：列出命中的词项（最多 3 个）+ 命中在哪。 */
export function reasonLine(s) {
  const hits = s.hits.slice(0, 3).join(" / ");
  const where = s.hits.length && nameTokens(s.name).has(s.hits[0]) ? "name" : "description";
  return `${where} 命中：${hits}`;
}

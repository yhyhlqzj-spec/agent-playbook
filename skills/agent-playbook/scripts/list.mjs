#!/usr/bin/env node
/**
 * 列出手册，方便 agent 挑对的用（语义优先，零依赖）。
 *
 *   node scripts/list.mjs            全部（私有 + 共享）：逐本列 name+说明，agent 自己判断
 *   node scripts/list.mjs 口播       按相关度排序：别名/同义扩展 + 字段加权 + 字符相似度
 *
 * 检索怎么做（不联网、不建索引、不上向量模型）：
 *   1) 带词时，先用「别名/同义词表」把常见说法归一（剪个片→剪辑、口播→写作、生图→AI生成…）；
 *   2) 再按 说明 > 标题 > name > 正文 的权重打分，并用字符 bigram 相似度兜底（防错字 / 换说法）；
 *   3) 按相关度从高到低输出。
 * 手册库通常就几本，真正的"语义"由 agent 读说明自己判断——这里只把候选按相关度排好。
 */
import path from "node:path";
import { fileURLToPath } from "node:url";
import { readManuals, readManualsFrom, resolveLibraryDir, resolveRoot } from "./lib.mjs";

// 别名 / 同义词表：可在这里补充（同一组里的词视为"同一类活"）。
// 只在带关键词检索时用；组里长度 ≥2 的词才参与"字符重合"触发，避免单字误伤。
const ALIAS_GROUPS = [
  ["剪辑", "剪片", "剪个片", "剪一条片子", "剪片子", "片子", "出片", "成片", "粗剪", "混剪", "卡点", "剪成"],
  ["写作", "文案", "口播", "脚本", "短视频脚本", "旁白", "详情", "社媒", "文稿", "写稿", "改稿", "润色"],
  ["生图", "生视频", "文生图", "图生图", "文生视频", "图生视频", "提示词", "反推", "出图", "冰箱贴", "文创", "包装", "设计稿", "产品设计"],
];

const kwRaw = process.argv.slice(2).join(" ").trim();
const kw = kwRaw.toLowerCase();
const root = resolveRoot();
const skillDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const libDir = resolveLibraryDir(skillDir, root);

const priv = readManuals(root).filter((b) => !b.error).map((b) => ({ ...b, source: "私有" }));
const shared = libDir
  ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error).map((b) => ({ ...b, source: "共享" }))
  : [];
const all = [...priv, ...shared];

const bigrams = (s) => {
  const t = String(s || "").toLowerCase().replace(/\s+/g, "");
  const out = [];
  for (let i = 0; i < t.length - 1; i++) out.push(t.slice(i, i + 2));
  return out;
};

// Dice 系数：0~1，越大越像
const bigramSim = (a, b) => {
  const A = new Set(bigrams(a));
  const B = new Set(bigrams(b));
  if (!A.size || !B.size) return 0;
  let inter = 0;
  for (const g of A) if (B.has(g)) inter++;
  return (2 * inter) / (A.size + B.size);
};

// 两串共有的不同字符数
const charOverlap = (a, b) => {
  const A = new Set(String(a || "").toLowerCase().replace(/\s+/g, ""));
  const B = new Set(String(b || "").toLowerCase().replace(/\s+/g, ""));
  let n = 0;
  for (const c of A) if (B.has(c)) n++;
  return n;
};

// 把关键词扩展成一组检索词（原词 + 命中的别名组全部词）
const expandTerms = (q) => {
  const terms = new Set([q]);
  if (!q) return terms;
  for (const group of ALIAS_GROUPS) {
    const triggered = group.some((t) => {
      const tl = t.toLowerCase();
      if (q.includes(tl) || tl.includes(q)) return true;
      // 共有的不同字符够多也算命中（剪个片 ~ 剪片 共享"剪""片"）；
      // 长词要求更高比例的重合，避免"文生视频"因共享"视频"误触发写作组
      const need = tl.length <= 2 ? tl.length : Math.ceil(tl.length * 0.6);
      return charOverlap(q, tl) >= need;
    });
    if (triggered) for (const t of group) terms.add(t.toLowerCase());
  }
  return terms;
};

const scoreBook = (b, terms) => {
  const desc = (b.description || "").toLowerCase();
  const title = (b.title || "").toLowerCase();
  const name = (b.name || "").toLowerCase();
  const body = (b.body || "").toLowerCase();
  let score = 0;
  for (const t of terms) {
    if (!t) continue;
    if (desc.includes(t)) score += 10;
    if (title.includes(t)) score += 8;
    if (name.includes(t)) score += 6;
    if (body.includes(t)) score += 2;
  }
  // 字符相似度兜底：足够像（≥0.34）才加分，避免噪声
  const sim = bigramSim(kw, `${b.name || ""} ${b.title || ""} ${b.description || ""}`);
  if (sim >= 0.34) score += sim * 12;
  return score;
};

let hit;
if (!kw) {
  hit = all;
} else {
  const terms = expandTerms(kw);
  const scored = all
    .map((b) => ({ b, s: scoreBook(b, terms) }))
    .filter((x) => x.s > 0)
    .sort((a, b) => b.s - a.s || String(a.b.title).localeCompare(String(b.b.title)));
  const top = scored.length ? scored[0].s : 0;
  // 只保留够相关的（离最高分不太远），避免沾一个词就把所有手册都列出来
  hit = scored.filter((x) => x.s >= Math.max(3, top * 0.5)).map((x) => x.b);
}

if (hit.length === 0) {
  console.log(kw ? `没有匹配「${kwRaw}」的手册（换个别说法，或不带关键词看看全部）` : "还没有手册");
  process.exit(0);
}

if (!kw) console.log("（没带关键词：下面是全部手册，按说明挑对的那本；带上关键词会按相关度排序）");
for (const b of hit) {
  const legacy = b.format === "legacy" ? " · 旧格式 SKILL.md" : "";
  console.log(`- ${b.title}  [${b.name}]（${b.source}${legacy}）`);
  console.log(`  ${b.description}`);
  console.log(`  ${b.source === "共享" && libDir ? `${libDir}/${b.rel}` : b.rel}`);
}
console.log(`\n共 ${hit.length} 本（私有 ${priv.length} · 共享 ${shared.length}）${kw ? " · 按相关度排序" : ""}`);

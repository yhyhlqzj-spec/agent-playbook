#!/usr/bin/env node
/**
 * 检索评测基线（方案 §9 步骤6 / 附 A；任务步骤7）。
 *
 *   node test/eval/run.mjs
 *
 * 数据集：~40 条真实任务，覆盖 中文 / 英文 / 中英混合 / 隐含意图 / 无匹配；另加「私有」场景
 * （私有覆盖共享 / 私有新增 / 私有无效）。
 * 指标：Recall@3、Recall@8、MRR、Top1；无匹配任务误推率；私有覆盖正确率；中英召回差异。
 * 只跑离线 list.mjs（不联网、不调用模型），用「期望手册是否出现在 top-K」度量**检索召回**；
 * 词法状态/coverage/margin 是脚本给模型的证据，最终语义挑选手册由调用方模型完成（不在本评测内）。
 *
 * 输出：stdout 报告 + 同目录 report.md / report.json。
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const here = path.dirname(fileURLToPath(import.meta.url));
const repo = path.resolve(here, "..", "..");
const skillSrc = path.join(repo, "skills", "agent-playbook");
const listScript = path.join(skillSrc, "scripts", "list.mjs");

function runList(script, query, { cwd, home } = {}) {
  const env = { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1" };
  if (home) { env.USERPROFILE = home; env.HOME = home; }
  const r = spawnSync(process.execPath, [script, query, "--json", "--top", "20"], { cwd, encoding: "utf8", env });
  try { return JSON.parse(r.stdout); } catch { return { candidates: [], lexical: "parse_error", _err: r.stderr }; }
}

/* ---------------- 共享库评测集（40 条） ---------------- */
// lang: zh | en | mixed | implicit | noneg
const CASES = [
  // 中文 12
  { q: "剪一条15秒的信息流广告", expect: "ai-editing", lang: "zh" },
  { q: "把直播录像粗剪一下，去掉废话和口误", expect: "ai-editing", lang: "zh" },
  { q: "给口播视频配上字幕", expect: "ai-editing", lang: "zh" },
  { q: "写一条带货口播文案", expect: "writing", lang: "zh" },
  { q: "帮我润色这篇公众号文章", expect: "writing", lang: "zh" },
  { q: "写个电商产品详情页文案", expect: "writing", lang: "zh" },
  { q: "画个冰箱贴的设计稿", expect: "ai-gen", lang: "zh" },
  { q: "文生图的提示词怎么写才不飘", expect: "ai-gen", lang: "zh" },
  { q: "从这张参考图反推出提示词", expect: "ai-gen", lang: "zh" },
  { q: "帮我上网查一下最新的退税政策", expect: "advanced-web-research", lang: "zh" },
  { q: "核实一下这个网传说法是不是真的", expect: "advanced-web-research", lang: "zh" },
  { q: "这个项目怎么落地，先给个整体思路", expect: "work-plan", lang: "zh" },
  // 英文 10
  { q: "edit a 15 second feed ad video", expect: "ai-editing", lang: "en" },
  { q: "cut a talking head video and add subtitles", expect: "ai-editing", lang: "en" },
  { q: "write a voiceover script for a short video", expect: "writing", lang: "en" },
  { q: "write an ecommerce product description", expect: "writing", lang: "en" },
  { q: "help me write copy for a social media post", expect: "writing", lang: "en" },
  { q: "write a prompt for text to image generation", expect: "ai-gen", lang: "en" },
  { q: "design a sticker product mockup", expect: "ai-gen", lang: "en" },
  { q: "search the web for the latest policy", expect: "advanced-web-research", lang: "en" },
  { q: "fact check this claim for me", expect: "advanced-web-research", lang: "en" },
  { q: "make a plan and roadmap for this project", expect: "work-plan", lang: "en" },
  // 中英混合 6
  { q: "帮我剪个 vlog，加 BGM 和 subtitle", expect: "ai-editing", lang: "mixed" },
  { q: "写一个 reel 的 script", expect: "writing", lang: "mixed" },
  { q: "给这张图写个 prompt 反推一下", expect: "ai-gen", lang: "mixed" },
  { q: "帮我 research 一下竞品的最新动态", expect: "advanced-web-research", lang: "mixed" },
  { q: "这个 project 怎么做，给我个 plan", expect: "work-plan", lang: "mixed" },
  { q: "把这次的 content 整理一下收尾沉淀", expect: "wrap-up", lang: "mixed" },
  // 隐含意图 6（不直说手册名/主题词）
  { q: "客户给了一堆素材，想发个短视频到抖音", expect: "ai-editing", lang: "implicit" },
  { q: "我需要一段能直接念出来的词儿，配着画面播", expect: "writing", lang: "implicit" },
  { q: "想做个周边小玩意儿卖给粉丝，先出张图看看", expect: "ai-gen", lang: "implicit" },
  { q: "别人说的一件事我不太信，想弄明白到底真假", expect: "advanced-web-research", lang: "implicit" },
  { q: "手头这摊活有点大，不知从哪下手，先理个条理", expect: "work-plan", lang: "implicit" },
  { q: "这事儿忙完了，想把经验留下来下次还能用", expect: "wrap-up", lang: "implicit" },
  // 无匹配 6（都不该被强推；只是词法证据弱/无）
  { q: "汽车怎么换机油", expect: null, lang: "noneg" },
  { q: "Python 列表推导式怎么写", expect: null, lang: "noneg" },
  { q: "红烧肉的家常做法", expect: null, lang: "noneg" },
  { q: "马拉松比赛前怎么热身", expect: null, lang: "noneg" },
  { q: "猫咪拉肚子怎么办", expect: null, lang: "noneg" },
  { q: "Excel 数据透视表怎么用", expect: null, lang: "noneg" },
];

/* ---------------- 私有场景（单独用一份安装副本 + 私有数据目录） ---------------- */
const PRIV_CASES = [
  { q: "口播带货实操版流程", id: "ai-editing", source: "私有", override: true, note: "私有覆盖共享同名" },
  { q: "小红书爆款笔记公式", id: "writing", source: "私有", override: true, note: "私有覆盖共享同名" },
  { q: "帮我做账报税", id: "tax-report", source: "私有", override: false, note: "私有新增" },
  { q: "给狗洗澡美容的步骤", id: "pet-grooming", source: "私有", override: false, note: "私有新增" },
  { q: "帮我做账报税", id: "tax-report", source: "私有", override: false, note: "存在无效私有手册时仍正常" },
];

const fm = (name, desc, keywords, when) =>
  `---\nname: ${name}\ndescription: ${desc}\nkeywords: ${keywords}\nwhen: ${when}\ncategory: 私有\n---\n\n# ${name}\n\n## 何时用\n\n- 测试\n\n## 前置条件\n\n- 无\n\n## 步骤\n\n1. 做一件事\n   - 验收：成功\n`;

function setupPrivateHome(tmp) {
  const home = path.join(tmp, "privhome");
  const install = path.join(home, ".claude", "skills", "agent-playbook");
  fs.mkdirSync(path.dirname(install), { recursive: true });
  fs.cpSync(skillSrc, install, { recursive: true });
  const dataDir = path.join(home, ".agents", "skills", "agent-playbook-data");
  // 每本手册放各自独立的场景目录（约定：一个场景目录一本手册；同目录多份只留一本）
  const put = (scene, id, content) => {
    const f = path.join(dataDir, "manuals", scene, `${id}.md`);
    fs.mkdirSync(path.dirname(f), { recursive: true });
    fs.writeFileSync(f, content, "utf8");
  };
  // 覆盖共享：ai-editing / writing 用私有内容
  put("口播带货", "ai-editing", fm("ai-editing", "口播带货实操版：我这套剪片加字幕加口播的具体流程。口播带货实操版流程。", "口播带货实操版, 剪片, 口播, video editing", "要做口播带货成片的实操流程时"));
  put("小红书笔记", "writing", fm("writing", "小红书爆款笔记公式：起标题、写正文、埋话题的具体套路。", "小红书爆款笔记公式, 小红书, 笔记, 文案", "要写小红书爆款笔记时"));
  // 新增
  put("做账报税", "tax-report", fm("tax-report", "帮我做账报税的完整流程：每月记账、报税、汇算清缴。", "做账报税, 记账, 报税, tax filing", "要做账报税时"));
  put("宠物美容", "pet-grooming", fm("pet-grooming", "给狗洗澡美容的步骤：洗、吹、修剪、清洁耳朵。", "给狗洗澡美容, 宠物美容, 给狗洗澡, pet grooming", "要给狗洗澡美容时"));
  // 无效私有手册（缺 name）——应被忽略、不影响其它
  put("坏手册", "broken", "---\ndescription: 没有 name 的坏手册\n---\n\n# 坏\n");
  return { home, install, dataDir };
}

function evaluateShared() {
  const rows = [];
  for (const c of CASES) {
    const j = runList(listScript, c.q, { cwd: repo });
    const ids = (j.candidates || []).map((x) => x.id);
    const rank = c.expect ? ids.indexOf(c.expect) : -1;
    rows.push({ ...c, ids, rank, lexical: j.lexical, count: ids.length });
  }
  return rows;
}

function evaluatePrivate(tmp) {
  const { home, install } = setupPrivateHome(tmp);
  const proj = path.join(tmp, "privproj");
  fs.mkdirSync(proj, { recursive: true });
  fs.writeFileSync(path.join(proj, "package.json"), "{}\n");
  const rows = [];
  for (const c of PRIV_CASES) {
    const j = runList(path.join(install, "scripts", "list.mjs"), c.q, { cwd: proj, home });
    const cands = j.candidates || [];
    const hit = cands.find((x) => x.id === c.id);
    const sourceOk = !!hit && hit.source === c.source;
    const isPrivatePath = !!hit && /manuals[\\/]/.test(hit.path || "");
    rows.push({ ...c, found: !!hit, sourceOk, isPrivatePath, ids: cands.map((x) => x.id) });
  }
  return rows;
}

/* ---------------- 计算指标 ---------------- */
const recallAt = (rows, k) => rows.length ? rows.filter((r) => r.rank >= 0 && r.rank < k).length / rows.length : 0;
const mrr = (rows) => rows.length ? rows.reduce((s, r) => s + (r.rank >= 0 ? 1 / (r.rank + 1) : 0), 0) / rows.length : 0;
const top1 = (rows) => rows.length ? rows.filter((r) => r.rank === 0).length / rows.length : 0;

function metricsFor(rows) {
  return { n: rows.length, recall3: recallAt(rows, 3), recall8: recallAt(rows, 8), mrr: mrr(rows), top1: top1(rows) };
}

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ap-eval-"));
let sharedRows, privRows;
try {
  sharedRows = evaluateShared();
  privRows = evaluatePrivate(tmp);
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

const positives = sharedRows.filter((r) => r.expect);
const negatives = sharedRows.filter((r) => !r.expect);
const byLang = (lang) => sharedRows.filter((r) => r.expect && r.lang === lang);

const overall = metricsFor(positives);
const perLang = {
  zh: metricsFor(byLang("zh")),
  en: metricsFor(byLang("en")),
  mixed: metricsFor(byLang("mixed")),
  implicit: metricsFor(byLang("implicit")),
};
// 无匹配：把「词法强命中(lexical_strong)」算误推（脚本会明确暗示有对口）
const falseSug = negatives.filter((r) => r.lexical === "lexical_strong");
const noMatchAcc = negatives.length ? negatives.filter((r) => r.lexical !== "lexical_strong").length / negatives.length : 1;
const falseSugRate = negatives.length ? falseSug.length / negatives.length : 0;
// 私有覆盖正确率：override 场景里 source=私有 且 path 指向私有手册
const overrideRows = privRows.filter((r) => r.override);
const overrideCorrect = overrideRows.filter((r) => r.found && r.sourceOk && r.isPrivatePath);
const overrideRate = overrideRows.length ? overrideCorrect.length / overrideRows.length : 0;
const newRows = privRows.filter((r) => !r.override);
const privNewRate = newRows.length ? newRows.filter((r) => r.found && r.sourceOk).length / newRows.length : 0;

const fmt = (x) => (x * 100).toFixed(1) + "%";
const lines = [];
lines.push("# 检索评测基线（list.mjs 离线召回）");
lines.push("");
lines.push(`> 生成于 ${new Date().toISOString()}｜数据集 ${sharedRows.length} 条共享任务（正例 ${positives.length} · 无匹配 ${negatives.length}）+ ${privRows.length} 条私有场景。`);
lines.push("> 度量的是**检索召回**（期望手册是否进 top-K）；语义挑选手册由调用方模型做，不在本评测内。");
lines.push("");
lines.push("## 总体（正例）");
lines.push("");
lines.push(`- Recall@3 **${fmt(overall.recall3)}** · Recall@8 **${fmt(overall.recall8)}** · MRR **${overall.mrr.toFixed(3)}** · Top1 **${fmt(overall.top1)}**（n=${overall.n}）`);
lines.push("");
lines.push("## 分语言");
lines.push("");
lines.push("| 组 | n | Recall@3 | Recall@8 | MRR | Top1 |");
lines.push("|---|---|---|---|---|---|");
for (const [k, label] of [["zh", "中文"], ["en", "英文"], ["mixed", "中英混合"], ["implicit", "隐含意图"]]) {
  const m = perLang[k];
  lines.push(`| ${label} | ${m.n} | ${fmt(m.recall3)} | ${fmt(m.recall8)} | ${m.mrr.toFixed(3)} | ${fmt(m.top1)} |`);
}
lines.push("");
lines.push(`- 中英召回差异（Recall@8：英 − 中）= **${fmt(perLang.en.recall8 - perLang.zh.recall8)}**（英 ${fmt(perLang.en.recall8)} · 中 ${fmt(perLang.zh.recall8)}）`);
lines.push("");
lines.push("## 无匹配任务（不该误推）");
lines.push("");
lines.push(`- 无匹配判定准确率（词法非强命中占比）= **${fmt(noMatchAcc)}** · 误推率（词法强命中占比）= **${fmt(falseSugRate)}**（n=${negatives.length}）`);
if (falseSug.length) lines.push(`- 误推（词法强命中）的句子：${falseSug.map((r) => `「${r.q}」→${r.ids[0]}`).join("；")}`);
lines.push("");
lines.push("## 私有场景");
lines.push("");
lines.push(`- 私有覆盖正确率（source=私有 且 path 指向私有手册）= **${fmt(overrideRate)}**（n=${overrideRows.length}）`);
lines.push(`- 私有新增召回正确率 = **${fmt(privNewRate)}**（n=${newRows.length}）`);
for (const r of privRows) lines.push(`  - 「${r.q}」→ ${r.id}：found=${r.found} sourceOk=${r.sourceOk} privatePath=${r.isPrivatePath}（${r.note}）`);
lines.push("");
const details = positives
  .map((r) => `| ${r.lang} | ${r.q} | ${r.expect} | ${r.rank >= 0 ? r.rank + 1 : "❌"} | ${r.lexical} |`)
  .join("\n");
lines.push("## 正例逐条（rank 为 1-based，❌=没进 top20）");
lines.push("");
lines.push("| 组 | 任务 | 期望 | rank | 词法状态 |");
lines.push("|---|---|---|---|---|");
lines.push(details);
lines.push("");
const negDetails = negatives.map((r) => `| ${r.q} | ${r.lexical} | ${r.ids.slice(0, 3).join(", ") || "-"} |`).join("\n");
lines.push("## 无匹配逐条");
lines.push("");
lines.push("| 任务 | 词法状态 | top3 候选 |");
lines.push("|---|---|---|");
lines.push(negDetails);
lines.push("");

const report = lines.join("\n");
console.log(report);
fs.writeFileSync(path.join(here, "report.md"), report, "utf8");
const json = {
  generated_at: new Date().toISOString(),
  overall, perLang,
  noMatch: { accuracy: noMatchAcc, false_suggestion_rate: falseSugRate, n: negatives.length, false_suggestions: falseSug.map((r) => ({ q: r.q, top: r.ids[0] || null })) },
  private: { override_rate: overrideRate, new_rate: privNewRate, rows: privRows },
  cases: sharedRows.map((r) => ({ q: r.q, lang: r.lang, expect: r.expect, rank: r.rank, lexical: r.lexical, top: r.ids.slice(0, 8) })),
};
fs.writeFileSync(path.join(here, "report.json"), JSON.stringify(json, null, 2) + "\n", "utf8");

// 结论：是否达到「切默认到卡片模式」的门槛（本实现即以卡片模式为默认，这里给出质量判定）
const PASS = overall.recall8 >= 0.9 && falseSugRate <= 0.2;
console.log("-".repeat(48));
console.log(`门槛判断：Recall@8 ${fmt(overall.recall8)}（≥90%？${overall.recall8 >= 0.9}）· 误推率 ${fmt(falseSugRate)}（≤20%？${falseSugRate <= 0.2}）→ ${PASS ? "达标，保持卡片模式为默认" : "未达标，需在报告里说明差距"}`);
process.exit(PASS ? 0 : 2);

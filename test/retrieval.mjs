#!/usr/bin/env node
/**
 * 检索回归测试：把脚本当用户在用，用一组「自然语言任务 → 期望命中的共享手册」跑 list.mjs，
 * 断言期望手册出现在 top-K 里。库里手册/关键词/权重一改，跑一遍就知道召回是变好还是变坏。
 *
 *   node test/retrieval.mjs
 *
 * 只在临时目录里折腾、指向仓库自带共享书库，不碰真实用户手册。退出码 0 = 全过。
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const listScript = path.join(repo, "skills", "agent-playbook", "scripts", "list.mjs");
const library = path.join(repo, "skills", "agent-playbook", "library");

let passed = 0;
const failures = [];

function runList(args, cwd) {
  try {
    const out = execFileSync(process.execPath, [listScript, ...args], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1", AGENT_PLAYBOOK_LIBRARY: library },
    });
    return { code: 0, out };
  } catch (err) {
    return { code: err.status ?? 1, out: `${err.stdout ?? ""}${err.stderr ?? ""}` };
  }
}

function ok(name, cond, detail = "") {
  if (cond) {
    passed++;
    console.log(`  ok   ${name}`);
  } else {
    failures.push(`${name}${detail ? ` — ${detail}` : ""}`);
    console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`);
  }
}

// 覆盖 标准 / 口语 / 场景 / 中英混排 四种说法
const CASES = [
  ["剪个15秒的信息流广告", "ai-editing"],
  ["把直播录屏粗剪一下", "ai-editing"],
  ["剪个片", "ai-editing"],
  ["写条口播文案", "writing"],
  ["帮我写个电商详情页", "writing"],
  ["这篇稿子润色一下", "writing"],
  ["生图提示词怎么写", "ai-gen"],
  ["设计个冰箱贴", "ai-gen"],
  ["文生视频提示词", "ai-gen"],
  ["反推提示词", "prompt-splitting"],
  ["从这张参考图反推出提示词", "prompt-splitting"],
  ["上网查下最新政策", "research-manual"],
  ["帮我核实一下这个说法对不对", "research-manual"],
  ["调研一下竞品", "research-manual"],
  ["你觉得呢", "research-manual"],
  ["这个你怎么看", "research-manual"],
  ["这个说法的来源是什么", "research-manual"],
  ["这两款有什么区别", "research-manual"],
  ["帮我把这个项目规划一下怎么做", "work-plan"],
  ["先想个思路，这活怎么安排", "work-plan"],
  ["把这次的东西固化收尾一下", "wrap-up"],
  ["整理一下手册，回流一下", "wrap-up"],
  ["帮我抓取这条抖音视频的内容和文字稿", "streaming-content-method"],
  ["把这条短视频当对标拆解一下", "streaming-content-method"],
  ["做个PPT", "visual-design"],
  ["设计网页UI", "visual-design"],
  ["做落地页", "visual-design"],
  ["网页设计稿", "visual-design"],
  ["UI设计稿", "visual-design"],
];

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ap-retrieval-"));
const project = path.join(tmp, "项目");
fs.mkdirSync(project, { recursive: true });
fs.writeFileSync(path.join(project, "package.json"), "{}\n");

try {
  console.log("检索召回（期望手册应在 top-K 内）");
  for (const [query, expected] of CASES) {
    const r = runList([query, "--json"], project);
    let ids = [];
    try {
      ids = JSON.parse(r.out).candidates.map((c) => c.id);
    } catch {
      /* ignore */
    }
    ok(`「${query}」→ ${expected}`, r.code === 0 && ids.includes(expected), `实际 [${ids.join(", ")}]`);
  }

  const rTop3 = runList(["竖屏科普短视频 素材评估 分镜方案 30秒", "--top", "3", "--json"], project);
  let idsTop3 = [];
  try {
    idsTop3 = JSON.parse(rTop3.out).candidates.map((c) => c.id);
  } catch {
    /* ignore */
  }
  ok("「竖屏科普短视频 素材评估 分镜方案 30秒」→ ai-editing（top3）", rTop3.code === 0 && idsTop3.includes("ai-editing"), `实际 [${idsTop3.join(", ")}]`);

  // 排序专项：别名组去掉泛词 / 回声、模糊匹配只认连续片段后，几处容易抢位的查询各自落到对的手册 top1
  const parseOut = (out) => {
    try {
      return JSON.parse(out);
    } catch {
      return null;
    }
  };
  const short = (r, n = 3) => (r?.candidates ?? []).slice(0, n).map((c) => c.id).join(", ");
  const rT3 = parseOut(runList(["短视频分镜方案 素材评估", "--json"], project).out);
  ok("「短视频分镜方案 素材评估」top1 = ai-editing", rT3?.candidates?.[0]?.id === "ai-editing", rT3 ? short(rT3) : "解析失败");
  const rQ4a = parseOut(runList(["参考片拆解 视频拉片 拆解", "--json"], project).out);
  const rQ4b = parseOut(runList(["把参考片拆解成六维度", "--json"], project).out);
  ok(
    "「参考片拆解 视频拉片 拆解」「把参考片拆解成六维度」top1 = streaming-content-method",
    rQ4a?.candidates?.[0]?.id === "streaming-content-method" && rQ4b?.candidates?.[0]?.id === "streaming-content-method",
    rQ4a && rQ4b ? `前者 [${short(rQ4a)}]；后者 [${short(rQ4b)}]` : "解析失败"
  );
  const rQ4Long = parseOut(runList(["拆解参考片 拉片 视频拆解 按维度写套路 时间点 原文 画面 结论", "--json"], project).out);
  ok(
    "「拆解参考片 拉片 视频拆解 按维度写套路 时间点 原文 画面 结论」top1 = streaming-content-method",
    rQ4Long?.candidates?.[0]?.id === "streaming-content-method",
    rQ4Long ? short(rQ4Long) : "解析失败"
  );
  const rPlan = parseOut(runList(["帮我拆解一下这个需求", "--json"], project).out);
  ok("「帮我拆解一下这个需求」top1 = work-plan", rPlan?.candidates?.[0]?.id === "work-plan", rPlan ? short(rPlan) : "解析失败");
  const rVis1 = parseOut(runList(["做个PPT", "--json"], project).out);
  ok("「做个PPT」top1 = visual-design（强命中）", rVis1?.candidates?.[0]?.id === "visual-design" && rVis1?.lexical === "lexical_strong", rVis1 ? `${short(rVis1)} · ${rVis1.lexical}` : "解析失败");
  const rVis2 = parseOut(runList(["设计网页UI", "--json"], project).out);
  ok("「设计网页UI」top1 = visual-design（强命中）", rVis2?.candidates?.[0]?.id === "visual-design" && rVis2?.lexical === "lexical_strong", rVis2 ? `${short(rVis2)} · ${rVis2.lexical}` : "解析失败");
  const rVis3 = parseOut(runList(["做落地页", "--json"], project).out);
  ok("「做落地页」top1 = visual-design（强命中，不被规划组「落地」抢位）", rVis3?.candidates?.[0]?.id === "visual-design" && rVis3?.lexical === "lexical_strong", rVis3 ? `${short(rVis3)} · ${rVis3.lexical}` : "解析失败");
  const rVis4 = parseOut(runList(["这项目怎么落地", "--json"], project).out);
  ok("「这项目怎么落地」top1 = work-plan（固定词保护不误伤规划组）", rVis4?.candidates?.[0]?.id === "work-plan", rVis4 ? short(rVis4) : "解析失败");
  const rVis5 = parseOut(runList(["网页设计稿", "--json"], project).out);
  ok("「网页设计稿」top1 = visual-design（强命中，不被生图别名组抢位）", rVis5?.candidates?.[0]?.id === "visual-design" && rVis5?.lexical === "lexical_strong", rVis5 ? `${short(rVis5)} · ${rVis5.lexical}` : "解析失败");
  const rVis6 = parseOut(runList(["UI设计稿", "--json"], project).out);
  ok("「UI设计稿」top1 = visual-design（强命中，不被生图别名组抢位）", rVis6?.candidates?.[0]?.id === "visual-design" && rVis6?.lexical === "lexical_strong", rVis6 ? `${short(rVis6)} · ${rVis6.lexical}` : "解析失败");
  const rVis7 = parseOut(runList(["画个冰箱贴的设计稿", "--json"], project).out);
  ok("「画个冰箱贴的设计稿」top1 = ai-gen（去掉「设计稿」别名后仍归生图）", rVis7?.candidates?.[0]?.id === "ai-gen", rVis7 ? short(rVis7) : "解析失败");

  // 转写意图 / 说人话 / 口语改稿：转写查询不被写作别名组抢走，口语与 AI 味类查询落到《写作》
  const topId = (q) => {
    const r = parseOut(runList([q, "--json"], project).out);
    return r ? { id: r.candidates?.[0]?.id, txt: short(r) } : null;
  };
  const rTr1 = topId("提取口播文字");
  ok("「提取口播文字」top1 = streaming-content-method", rTr1?.id === "streaming-content-method", rTr1?.txt ?? "解析失败");
  const rTr2 = topId("把这条视频的口播转成文字");
  ok("「把这条视频的口播转成文字」top1 = streaming-content-method", rTr2?.id === "streaming-content-method", rTr2?.txt ?? "解析失败");
  const rTr3 = topId("把这条视频的文案扒下来");
  ok("「把这条视频的文案扒下来」top1 = streaming-content-method", rTr3?.id === "streaming-content-method", rTr3?.txt ?? "解析失败");
  const rTalk1 = topId("说人话");
  ok("「说人话」top1 = writing", rTalk1?.id === "writing", rTalk1?.txt ?? "解析失败");
  const rTalk2 = topId("去AI味");
  ok("「去AI味」top1 = writing", rTalk2?.id === "writing", rTalk2?.txt ?? "解析失败");
  const rTalk3 = topId("AI味太重了");
  ok("「AI味太重了」top1 = writing", rTalk3?.id === "writing", rTalk3?.txt ?? "解析失败");
  const rTalk4 = topId("帮我改得口语一点");
  ok("「帮我改得口语一点」top1 = writing", rTalk4?.id === "writing", rTalk4?.txt ?? "解析失败");
  const rBrand1 = topId("写品牌口播稿");
  const rBrand2 = topId("口播稿");
  ok(
    "「写品牌口播稿」「口播稿」top1 = writing（防回归）",
    rBrand1?.id === "writing" && rBrand2?.id === "writing",
    rBrand1 && rBrand2 ? `前者 [${rBrand1.txt}]；后者 [${rBrand2.txt}]` : "解析失败"
  );

  // 剪辑意图抑制：带剪辑动作 / 成片要素词（剪、成片、字幕、音效…）的查询不被「口播」带进写作别名组、《写作》不摆第一
  const rEdit1 = parseOut(runList(["帮我剪个口播短视频，加点音效和字幕", "--json"], project).out);
  ok(
    "「帮我剪个口播短视频，加点音效和字幕」top1 = ai-editing（剪辑意图抑制，《写作》不摆第一）",
    rEdit1?.candidates?.[0]?.id === "ai-editing",
    rEdit1 ? short(rEdit1, 4) : "解析失败"
  );
  const rEdit2 = topId("给这个口播视频加字幕和音效");
  ok("「给这个口播视频加字幕和音效」top1 = ai-editing（剪辑意图抑制）", rEdit2?.id === "ai-editing", rEdit2?.txt ?? "解析失败");
  const rWrite1 = topId("写口播文案");
  const rWrite2 = topId("写口播稿");
  ok(
    "「写口播文案」「写口播稿」top1 = writing（剪辑意图抑制防回归）",
    rWrite1?.id === "writing" && rWrite2?.id === "writing",
    rWrite1 && rWrite2 ? `前者 [${rWrite1.txt}]；后者 [${rWrite2.txt}]` : "解析失败"
  );
  const rWrite3 = topId("写字幕文案");
  ok("「写字幕文案」top1 = writing（显式「写…文案」豁免）", rWrite3?.id === "writing", rWrite3?.txt ?? "解析失败");

  console.log("输出契约");
  const rj = runList(["剪片", "--json"], project);
  let j = null;
  try {
    j = JSON.parse(rj.out);
  } catch {
    /* ignore */
  }
  ok("--json 带 retriever_version / schema_version", !!j && !!j.retriever_version && !!j.schema_version);
  ok("--json 候选含 id/命中原因/score", !!j && j.candidates.every((c) => c.id && Array.isArray(c.reasons) && typeof c.score === "number"));

  const rCat = runList(["--catalog"], project);
  ok("--catalog 列全量压缩目录（含 10 本共享）", rCat.code === 0 && ["ai-editing", "writing", "ai-gen", "research-manual", "work-plan", "wrap-up", "prompt-splitting", "streaming-content-method", "trigger-config", "visual-design"].every((id) => rCat.out.includes(id)));
  const rAllAlias = runList(["--all"], project);
  ok("旧名 --all 仍兼容（与 --catalog 同输出）", rAllAlias.code === 0 && rAllAlias.out === rCat.out);

  const rNone = runList([], project);
  ok("无查询给用法、不 dump 全部", rNone.code === 0 && rNone.out.includes("用法"), rNone.out.split("\n")[0]);

  const rTop = runList(["提示词", "--top", "1", "--json"], project);
  let jt = null;
  try {
    jt = JSON.parse(rTop.out);
  } catch {
    /* ignore */
  }
  ok("--top 限制条数", !!jt && jt.candidates.length <= 1);

  console.log("词法状态（强命中要求覆盖率与领先幅度）");
  const parse = (out) => {
    try {
      return JSON.parse(out);
    } catch {
      return null;
    }
  };
  const rReverse = parse(runList(["反推提示词", "--json"], project).out);
  ok("「反推提示词」top1 = prompt-splitting", !!rReverse && rReverse.candidates[0]?.id === "prompt-splitting", rReverse ? rReverse.candidates.slice(0, 2).map((c) => c.id).join(", ") : "解析失败");
  const rTicket = parse(runList(["帮我订机票", "--json"], project).out);
  ok("「帮我订机票」不标强命中", !!rTicket && rTicket.lexical !== "lexical_strong", rTicket ? `${rTicket.lexical} coverage=${rTicket.coverage}` : "解析失败");
  // 口径（2026-12-26）：调研手册不再用「在哪 / 为什么」这类通用疑问词当 keywords——纯问句直接回答，不硬命中调研手册
  for (const q of ["太白山在哪个省", "为什么天是蓝的"]) {
    const rPlain = parse(runList([q, "--json"], project).out);
    const top = rPlain?.candidates?.[0]?.id ?? "";
    const topN = rPlain?.candidates?.slice(0, 3).map((c) => c.id).join(", ") ?? "";
    ok(`「${q}」纯问句不硬命中调研手册`, !!rPlain && rPlain.lexical !== "lexical_strong" && top !== "research-manual", rPlain ? `${rPlain.lexical} [${topN}]` : "解析失败");
  }
  const rClip = parse(runList(["剪个片", "--json"], project).out);
  ok("「剪个片」仍标强命中", !!rClip && rClip.lexical === "lexical_strong", rClip ? `${rClip.lexical} coverage=${rClip.coverage}` : "解析失败");
} finally {
  fs.rmSync(tmp, { recursive: true, force: true });
}

console.log("-".repeat(48));
if (failures.length) {
  console.log(`失败 ${failures.length} 项 / 通过 ${passed} 项`);
  for (const f of failures) console.log(`  - ${f}`);
  process.exit(1);
}
console.log(`全部通过（${passed} 项）`);

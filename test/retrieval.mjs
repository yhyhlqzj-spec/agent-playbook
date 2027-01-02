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
  ["帮我抓取这条抖音视频的内容和文字稿", "platform-content-fetch"],
  ["把这条短视频当对标拆解一下", "platform-content-fetch"],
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
    "「参考片拆解 视频拉片 拆解」「把参考片拆解成六维度」top1 = platform-content-fetch",
    rQ4a?.candidates?.[0]?.id === "platform-content-fetch" && rQ4b?.candidates?.[0]?.id === "platform-content-fetch",
    rQ4a && rQ4b ? `前者 [${short(rQ4a)}]；后者 [${short(rQ4b)}]` : "解析失败"
  );
  const rQ4Long = parseOut(runList(["拆解参考片 拉片 视频拆解 按维度写套路 时间点 原文 画面 结论", "--json"], project).out);
  ok(
    "「拆解参考片 拉片 视频拆解 按维度写套路 时间点 原文 画面 结论」top1 = platform-content-fetch",
    rQ4Long?.candidates?.[0]?.id === "platform-content-fetch",
    rQ4Long ? short(rQ4Long) : "解析失败"
  );
  const rVis1 = parseOut(runList(["做个PPT", "--json"], project).out);
  ok("「做个PPT」top1 = visual-design（强命中）", rVis1?.candidates?.[0]?.id === "visual-design" && rVis1?.lexical === "lexical_strong", rVis1 ? `${short(rVis1)} · ${rVis1.lexical}` : "解析失败");
  const rVis2 = parseOut(runList(["设计网页UI", "--json"], project).out);
  ok("「设计网页UI」top1 = visual-design（强命中）", rVis2?.candidates?.[0]?.id === "visual-design" && rVis2?.lexical === "lexical_strong", rVis2 ? `${short(rVis2)} · ${rVis2.lexical}` : "解析失败");
  const rVis3 = parseOut(runList(["做落地页", "--json"], project).out);
  ok("「做落地页」top1 = visual-design（强命中，不被规划组「落地」抢位）", rVis3?.candidates?.[0]?.id === "visual-design" && rVis3?.lexical === "lexical_strong", rVis3 ? `${short(rVis3)} · ${rVis3.lexical}` : "解析失败");
  const rVis5 = parseOut(runList(["网页设计稿", "--json"], project).out);
  ok("「网页设计稿」top1 = visual-design（强命中，不被生图别名组抢位）", rVis5?.candidates?.[0]?.id === "visual-design" && rVis5?.lexical === "lexical_strong", rVis5 ? `${short(rVis5)} · ${rVis5.lexical}` : "解析失败");
  const rVis6 = parseOut(runList(["UI设计稿", "--json"], project).out);
  ok("「UI设计稿」top1 = visual-design（强命中，不被生图别名组抢位）", rVis6?.candidates?.[0]?.id === "visual-design" && rVis6?.lexical === "lexical_strong", rVis6 ? `${short(rVis6)} · ${rVis6.lexical}` : "解析失败");
  const rVis7 = parseOut(runList(["画个冰箱贴的设计稿", "--json"], project).out);
  ok("「画个冰箱贴的设计稿」top1 = ai-gen（去掉「设计稿」别名后仍归生图）", rVis7?.candidates?.[0]?.id === "ai-gen", rVis7 ? short(rVis7) : "解析失败");
  // 《AI生成》自然口语漏召回回归（2027-01-02）：keywords 补「小玩意儿 / 出张图」后，口语说法 top1 归 ai-gen
  const rGenOral = parseOut(runList(["想做个周边小玩意儿卖给粉丝，先出张图看看", "--json"], project).out);
  ok(
    "《AI生成》自然口语：「想做个周边小玩意儿卖给粉丝，先出张图看看」top1 = ai-gen",
    rGenOral?.candidates?.[0]?.id === "ai-gen",
    rGenOral ? `${short(rGenOral)} · ${rGenOral.lexical}` : "解析失败"
  );

  // 转写意图 / 说人话 / 口语改稿：转写查询不被写作别名组抢走，口语与 AI 味类查询落到《写作》
  const topId = (q) => {
    const r = parseOut(runList([q, "--json"], project).out);
    return r ? { id: r.candidates?.[0]?.id, txt: short(r) } : null;
  };
  const rTr1 = topId("提取口播文字");
  ok("「提取口播文字」top1 = platform-content-fetch", rTr1?.id === "platform-content-fetch", rTr1?.txt ?? "解析失败");
  const rTr2 = topId("把这条视频的口播转成文字");
  ok("「把这条视频的口播转成文字」top1 = platform-content-fetch", rTr2?.id === "platform-content-fetch", rTr2?.txt ?? "解析失败");
  const rTr3 = topId("把这条视频的文案扒下来");
  ok("「把这条视频的文案扒下来」top1 = platform-content-fetch", rTr3?.id === "platform-content-fetch", rTr3?.txt ?? "解析失败");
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

  // 配音意图抑制：给视频配口播 / 配中文口播 归《AI语音》，不被「口播 / 旁白」带进写作别名组；「写口播稿」仍归《写作》
  const rDub1 = topId("给视频配口播");
  const rDub2 = topId("给视频配中文口播 旁白");
  ok(
    "「给视频配口播」「给视频配中文口播 旁白」top1 = ai-voice（配音意图抑制）",
    rDub1?.id === "ai-voice" && rDub2?.id === "ai-voice",
    rDub1 && rDub2 ? `前者 [${rDub1.txt}]；后者 [${rDub2.txt}]` : "解析失败"
  );
  const rDubWrite = topId("写口播稿");
  ok("「写口播稿」top1 = writing（配音意图抑制防回归）", rDubWrite?.id === "writing", rDubWrite?.txt ?? "解析失败");

  // 配音 / 旁白自然说法：归《AI语音》，不被裸「口播 / 旁白」带进写作别名组；显式「写…旁白 / 稿 / 口播」仍归《写作》
  const dubbingCases = [
    "做个旁白",
    "讲段旁白",
    "帮这段视频加个旁白",
    "给口播稿配中文男声 沉稳",
    "帮我给口播稿配个音",
    "帮我给这段视频配个音",
    "配个音",
    "配个旁白",
    "做个数字人口播 对口型",
  ];
  for (const q of dubbingCases) {
    const r = topId(q);
    ok(`配音自然说法：「${q}」top1 = ai-voice`, r?.id === "ai-voice", r?.txt ?? "解析失败");
  }
  const dubbingWriteGuard = ["写个旁白", "写口播稿", "写条口播", "写旁白稿", "旁白怎么写"];
  for (const q of dubbingWriteGuard) {
    const r = topId(q);
    ok(`配音意图防回归：「${q}」top1 = writing`, r?.id === "writing", r?.txt ?? "解析失败");
  }

  // 成片口语触发：日常「做个视频 / 做条视频 / 做宣传片 / 演示视频 / 口播号 / 参考片复刻 / 片头动效」等说法落到《AI剪辑》
  const makeCases = [
    "做个视频",
    "帮我做条视频",
    "我要做产品宣传视频",
    "帮我做个口播号视频",
    "做一个产品演示视频",
    "帮我把参考片复刻一下",
    "我要做个宣传片",
    "我要做一条产品发布视频",
    "做片头动效 产品 promo",
    "资产库 GLTF 导入",
  ];
  for (const q of makeCases) {
    const r = topId(q);
    ok(`成片口语触发：「${q}」top1 = ai-editing`, r?.id === "ai-editing", r?.txt ?? "解析失败");
  }
  // 推广短视频说法补词：keywords 加「推广短视频 / 竖屏短视频」后归《AI剪辑》
  const promoteCases = [
    "帮我剪一条 30 秒的咖啡豆推广短视频",
    "剪一条 30 秒的咖啡豆推广短视频",
    "帮我剪一条竖屏推广短视频",
  ];
  for (const q of promoteCases) {
    const r = topId(q);
    ok(`推广短视频说法：「${q}」top1 = ai-editing`, r?.id === "ai-editing", r?.txt ?? "解析失败");
  }
  {
    const r = topId("本地转写 字幕对齐");
    ok("转写迁到《AI语音》：「本地转写 字幕对齐」top1 = ai-voice", r?.id === "ai-voice", r?.txt ?? "解析失败");
  }
  {
    const trVoiceCases = ["把录音转成文字", "把这段录音转成文字", "录音转文字", "录音转成文字", "语音转文字"];
    for (const q of trVoiceCases) {
      const r = topId(q);
      ok(`转写自然说法：「${q}」top1 = ai-voice（录音转文字类说法归《AI语音》，不抢平台内容抓取红线）`, r?.id === "ai-voice", r?.txt ?? "解析失败");
    }
  }

  // 防抢活：文案类仍归《写作》；演示文稿 / 海报归《视觉设计》；拆解归《平台内容与数据抓取》；配音归《AI语音》
  const guardCases = [
    ["写宣传片文案", "writing"],
    ["写企业宣传片文案", "writing"],
    ["写一条产品发布视频的文案", "writing"],
    ["做演示文稿", "visual-design"],
    ["写演示文稿", "visual-design"],
    ["做PPT文稿", "visual-design"],
    ["给PPT写文案", "writing"],
    ["写PPT文案", "writing"],
    ["拆解参考片文案", "platform-content-fetch"],
    ["写参考片拆解文案", "writing"],
    ["做一张宣传海报", "visual-design"],
  ];
  for (const [q, want] of guardCases) {
    const r = topId(q);
    ok(`防抢活：「${q}」top1 = ${want}`, r?.id === want, r?.txt ?? "解析失败");
  }

  // 武器库检索探针（矩阵行 = 单个工具，工具表行同样进 --weapons）
  const weaponProbe = (q, parent) => {
    const args = ["--weapons", q, "--json", ...(parent ? ["--parent", parent] : [])];
    const r = parseOut(runList(args, project).out);
    if (!r) return null;
    return {
      manual: (r.manual?.candidates ?? []).map((c) => c.id),
      weapon: (r.weapon?.candidates ?? []).map((c) => c.id),
      weaponCands: r.weapon?.candidates ?? [],
      scanned: r.weapon?.scanned ?? 0,
    };
  };
  // 《AI生成》武器库现行 8 张武器卡（6 张旧卡 + LibTV + video-shotcraft；不登记模型清单）
  const wCanvas = weaponProbe("即梦画布 文生图 首尾帧", "ai-gen");
  ok(
    "武器库探针：「即梦画布 文生图 首尾帧」--parent ai-gen → 武器卡 top1 = dreamina-canvas-cli（扫 8 张：6 张旧卡 + LibTV + video-shotcraft）",
    !!wCanvas && wCanvas.weapon[0] === "dreamina-canvas-cli" && wCanvas.scanned === 8,
    wCanvas ? `武器卡 [${wCanvas.weapon.join(", ")}]（扫了 ${wCanvas.scanned} 张）` : "解析失败"
  );
  const wModelGone = weaponProbe("Seedance 生成视频", "ai-gen");
  ok(
    "武器库探针：「Seedance 生成视频」--parent ai-gen → 不再命中 om-* 模型工具（模型清单不进手册，OpenMontage 工具表已删）",
    !!wModelGone && !wModelGone.weapon.some((id) => /^om-/.test(id)),
    wModelGone ? `武器卡 [${wModelGone.weapon.join(", ")}]（扫了 ${wModelGone.scanned} 张）` : "解析失败"
  );
  const wPrompt = weaponProbe("生图提示词怎么写", "ai-gen");
  ok(
    "武器库探针：「生图提示词怎么写」--parent ai-gen → 武器卡 top1 = image-prompt-mastery（命中写 / 改生图提示词列）",
    !!wPrompt && wPrompt.weapon[0] === "image-prompt-mastery",
    wPrompt ? `武器卡 [${wPrompt.weapon.join(", ")}]（扫了 ${wPrompt.scanned} 张）` : "解析失败"
  );
  const wCover = weaponProbe("电影感封面提示词", "ai-gen");
  ok(
    "武器库探针：「电影感封面提示词」--parent ai-gen → 武器卡 top1 = cinematic-cover-prompt",
    !!wCover && wCover.weapon[0] === "cinematic-cover-prompt",
    wCover ? `武器卡 [${wCover.weapon.join(", ")}]（扫了 ${wCover.scanned} 张）` : "解析失败"
  );
  const wPoster = weaponProbe("拼版 总览海报", "ai-gen");
  ok(
    "武器库探针：「拼版 总览海报」--parent ai-gen → 武器卡 top1 = imagemagick（命中拼版列）",
    !!wPoster && wPoster.weapon[0] === "imagemagick",
    wPoster ? `武器卡 [${wPoster.weapon.join(", ")}]（扫了 ${wPoster.scanned} 张）` : "解析失败"
  );
  const wVideoMethod = weaponProbe("生视频分镜 镜头方法", "ai-gen");
  ok(
    "武器矩阵探针：「生视频分镜 镜头方法」--parent ai-gen → 武器卡 top1 = ai-gen-video-methods（命中矩阵「生视频分镜 / 镜头方法」列，档位 ○）",
    !!wVideoMethod && wVideoMethod.weapon[0] === "ai-gen-video-methods" &&
      wVideoMethod.weaponCands[0]?.matrix_mark === "○" &&
      wVideoMethod.weaponCands[0]?.matrix_matches?.some((m) => m.column === "生视频分镜 / 镜头方法" && m.mark === "○"),
    wVideoMethod ? `武器卡 [${wVideoMethod.weapon.join(", ")}]；档位 ${wVideoMethod.weaponCands[0]?.matrix_mark}；矩阵命中 [${(wVideoMethod.weaponCands[0]?.matrix_matches ?? []).map((m) => `${m.column} ${m.mark}`).join(", ")}]` : "解析失败"
  );
  const wSeedGone = weaponProbe("Seedance 生成视频", "ai-editing");
  ok(
    "武器库探针：「Seedance 生成视频」--parent ai-editing → 不再命中生成工具（已迁走，剪辑书不登记）",
    !!wSeedGone && !wSeedGone.weapon.includes("om-seedance-video") && !wSeedGone.weapon.includes("om-seedance-ark"),
    wSeedGone ? `武器卡 [${wSeedGone.weapon.join(", ")}]（扫了 ${wSeedGone.scanned} 张）` : "解析失败"
  );
  const wLip = weaponProbe("数字人 口型 对口型", "ai-voice");
  ok(
    "武器库探针：「数字人 口型 对口型」--parent ai-voice → 武器卡 top1 = kling（平台级候选，《AI语音》仍管口型同步）",
    !!wLip && wLip.weapon[0] === "kling" && wLip.scanned === 23 && !wLip.weapon.some((id) => /^om-/.test(id)),
    wLip ? `武器卡 [${wLip.weapon.join(", ")}]（扫了 ${wLip.scanned} 张）` : "解析失败"
  );
  const wVoiceConv = weaponProbe("变声 换声", "ai-voice");
  ok(
    "武器库探针：「变声 换声」--parent ai-voice → 武器卡 top1 = heygen（平台级候选，《AI语音》仍管变声换声）",
    !!wVoiceConv && wVoiceConv.weapon[0] === "heygen" && wVoiceConv.scanned === 23,
    wVoiceConv ? `武器卡 [${wVoiceConv.weapon.join(", ")}]（扫了 ${wVoiceConv.scanned} 张）` : "解析失败"
  );
  const wVoiceTts = weaponProbe("配音 口播 语音合成", "ai-voice");
  ok(
    "武器库探针：「配音 口播 语音合成」--parent ai-voice → 武器卡 top2 = moss / tts（恢复后的平台级候选，不记 OpenMontage 模型清单）",
    !!wVoiceTts && wVoiceTts.weapon[0] === "moss" && wVoiceTts.weapon[1] === "tts" && wVoiceTts.scanned === 23 && !wVoiceTts.weapon.some((id) => /^om-/.test(id)),
    wVoiceTts ? `武器卡 [${wVoiceTts.weapon.join(", ")}]（扫了 ${wVoiceTts.scanned} 张）` : "解析失败"
  );
  const wRealtime = weaponProbe("实时语音", "ai-voice");
  ok(
    "武器库探针：「实时语音」--parent ai-voice → 武器卡 top2 = grok-realtime / elevenlabs（实时语音仍在《AI语音》）",
    !!wRealtime && wRealtime.weapon[0] === "grok-realtime" && wRealtime.weapon[1] === "elevenlabs",
    wRealtime ? `武器卡 [${wRealtime.weapon.join(", ")}]（扫了 ${wRealtime.scanned} 张）` : "解析失败"
  );
  const wVoiceOm = weaponProbe("OpenMontage", "ai-voice");
  ok(
    "武器库探针：「OpenMontage」--parent ai-voice → 不再有 om-* 武器（OpenMontage 注册表工具已删）",
    !!wVoiceOm && wVoiceOm.scanned === 23 && wVoiceOm.weapon.length === 0,
    wVoiceOm ? `武器卡 [${wVoiceOm.weapon.join(", ")}]（扫了 ${wVoiceOm.scanned} 张）` : "解析失败"
  );
  const wEditNoGen = weaponProbe("文生视频 文生图", "ai-editing");
  ok(
    "武器库探针：「文生视频 文生图」--parent ai-editing → 手册 top1 = ai-gen（跨手册行当入口），不命中生成类工具（AI 剪辑只用《AI生成》手册的生成工具）",
    !!wEditNoGen && wEditNoGen.manual[0] === "ai-gen" && !wEditNoGen.weapon.some((id) => /seedance|kling|flux|gemini-omni|minimax-video|wan-|openai-image/.test(id)),
    wEditNoGen ? `手册 [${wEditNoGen.manual.slice(0, 2).join(", ")}]；武器卡 [${wEditNoGen.weapon.join(", ")}]（扫了 ${wEditNoGen.scanned} 张）` : "解析失败"
  );
  const wEditVoice = weaponProbe("配音 口播 语音合成", "ai-editing");
  ok(
    "武器库探针：「配音 口播 语音合成」--parent ai-editing → 手册 top1 = ai-voice（跨手册行当入口），武器卡不被语音工具占（配音走《AI语音》手册）",
    !!wEditVoice && wEditVoice.manual[0] === "ai-voice" && !wEditVoice.weapon.some((id) => /^(om-)?(moss|tts|cartesia|inworld|elevenlabs|fish-audio|piper|google-gemini|azure-tts|heygen|kling|grok-realtime|gemini-tts|heygen-tts|heygen-catalog-tts|kling-tts|mai-tts|voice-convert|kling-lip-sync|kling-avatar|heygen-avatar|realtime-audio|whisper|aliyun-bailian|mistral|minimax-speech|voxcpm|indextts|funasr-sensevoice|deepgram|assemblyai|voicestudio)/.test(id)),
    wEditVoice ? `手册 [${wEditVoice.manual.slice(0, 2).join(", ")}]；武器卡 [${wEditVoice.weapon.join(", ")}]` : "解析失败"
  );
  const wGenEdit = weaponProbe("剪辑 字幕 音效 混音", "ai-gen");
  ok(
    "武器库探针：「剪辑 字幕 音效 混音」--parent ai-gen → 手册 top1 = ai-editing（手册通道查全库；《AI生成》武器库不再设跨手册行）",
    !!wGenEdit && wGenEdit.manual[0] === "ai-editing",
    wGenEdit ? `手册 [${wGenEdit.manual.slice(0, 2).join(", ")}]；武器卡 [${wGenEdit.weapon.join(", ")}]` : "解析失败"
  );
  const wGenVoice = weaponProbe("配音 口播 语音合成", "ai-gen");
  ok(
    "武器库探针：「配音 口播 语音合成」--parent ai-gen → 手册 top1 = ai-voice（手册通道查全库；《AI生成》武器库不再设跨手册行）",
    !!wGenVoice && wGenVoice.manual[0] === "ai-voice",
    wGenVoice ? `手册 [${wGenVoice.manual.slice(0, 2).join(", ")}]；武器卡 [${wGenVoice.weapon.join(", ")}]` : "解析失败"
  );
  const wFfmpeg = weaponProbe("用 ffmpeg 切段 转码", "ai-editing");
  ok(
    "武器库探针：「用 ffmpeg 切段 转码」--parent ai-editing → 武器卡 top1 = ffmpeg（不被生成类工具挤掉）",
    !!wFfmpeg && wFfmpeg.weapon[0] === "ffmpeg" && wFfmpeg.manual[0] === "ai-editing",
    wFfmpeg ? `手册 [${wFfmpeg.manual.slice(0, 2).join(", ")}]；武器卡 [${wFfmpeg.weapon.join(", ")}]` : "解析失败"
  );
  const wSubMix = weaponProbe("给视频加字幕 混音 导出", "ai-editing");
  ok(
    "武器库探针：「给视频加字幕 混音 导出」--parent ai-editing → 手册 top1 = ai-editing，武器卡 top1 = ffmpeg（命中矩阵列名）；已删的 OpenFilm 不再出现",
    !!wSubMix && wSubMix.manual[0] === "ai-editing" && wSubMix.weapon[0] === "ffmpeg" &&
      wSubMix.weaponCands[0]?.matchedFields?.includes("matrix") && !wSubMix.weapon.includes("openfilm"),
    wSubMix ? `手册 [${wSubMix.manual.slice(0, 2).join(", ")}]；武器卡 [${wSubMix.weapon.join(", ")}]` : "解析失败"
  );
  const wSubBurn = weaponProbe("字幕生成 烧录", "ai-editing");
  ok(
    "武器矩阵探针：「字幕生成 烧录」--parent ai-editing → 武器卡 top1 = ffmpeg（命中矩阵功能列名，同级 ○ 不顺延成 ★）",
    !!wSubBurn && wSubBurn.weapon[0] === "ffmpeg" && wSubBurn.weaponCands[0]?.matchedFields?.includes("matrix") &&
      wSubBurn.weaponCands[0]?.matrix_mark === "○" &&
      wSubBurn.weaponCands[0]?.matrix_matches?.some((m) => m.column === "字幕生成 / 烧录" && m.mark === "○"),
    wSubBurn ? `武器卡 [${wSubBurn.weapon.join(", ")}]；字段 [${wSubBurn.weaponCands[0]?.matchedFields?.join(", ") ?? ""}]；档位 ${wSubBurn.weaponCands[0]?.matrix_mark}` : "解析失败"
  );
  const wSubNatural = weaponProbe("给视频加中文字幕并烧录", "ai-editing");
  ok(
    "字幕自然说法探针：「给视频加中文字幕并烧录」--parent ai-editing → 手册 top1 = ai-editing，武器卡 top1 ∈ {ffmpeg, remotion} 且 yt-dlp 不进前 2",
    !!wSubNatural && wSubNatural.manual[0] === "ai-editing" &&
      ["ffmpeg", "remotion"].includes(wSubNatural.weapon[0]) && !wSubNatural.weapon.slice(0, 2).includes("yt-dlp"),
    wSubNatural ? `手册 [${wSubNatural.manual.slice(0, 2).join(", ")}]；武器卡 [${wSubNatural.weapon.join(", ")}]` : "解析失败"
  );
  const wSubKoubo = weaponProbe("给口播视频配上字幕", "ai-editing");
  ok(
    "字幕自然说法探针：「给口播视频配上字幕」--parent ai-editing → 武器卡含 ffmpeg（或 remotion），不是只有 yt-dlp",
    !!wSubKoubo && wSubKoubo.weapon.some((id) => id === "ffmpeg" || id === "remotion") && wSubKoubo.weapon.some((id) => id !== "yt-dlp"),
    wSubKoubo ? `手册 [${wSubKoubo.manual.slice(0, 2).join(", ")}]；武器卡 [${wSubKoubo.weapon.join(", ")}]` : "解析失败"
  );
  const wYtRef = weaponProbe("下参考视频", "ai-editing");
  const wYtRef2 = weaponProbe("下载参考视频", "ai-editing");
  ok(
    "yt-dlp 回归：「下参考视频」「下载参考视频」--parent ai-editing → 武器卡 top1 = yt-dlp",
    !!wYtRef && !!wYtRef2 && wYtRef.weapon[0] === "yt-dlp" && wYtRef2.weapon[0] === "yt-dlp",
    wYtRef ? `武器卡 [${wYtRef.weapon.join(", ")}] / [${wYtRef2?.weapon.join(", ")}]` : "解析失败"
  );
  const wYtSub = weaponProbe("YouTube 字幕", "ai-editing");
  ok(
    "YouTube 字幕回归：「YouTube 字幕」--parent ai-editing → 武器卡 top1 = youtube-transcript-api（已有字幕走拉取，不走 yt-dlp）",
    !!wYtSub && wYtSub.weapon[0] === "youtube-transcript-api",
    wYtSub ? `武器卡 [${wYtSub.weapon.join(", ")}]` : "解析失败"
  );
  const wClip = weaponProbe("剪辑", "ai-editing");
  ok(
    "武器矩阵探针：「剪辑」--parent ai-editing → 手册 top1 = ai-editing，武器卡 top1 = ffmpeg（矩阵列名「剪辑」精确命中）",
    !!wClip && wClip.manual[0] === "ai-editing" && wClip.weapon[0] === "ffmpeg" &&
      wClip.weaponCands[0]?.matchedFields?.includes("matrix") && wClip.weaponCands[0]?.exact?.includes("剪辑"),
    wClip ? `手册 [${wClip.manual.slice(0, 2).join(", ")}]；武器卡 [${wClip.weapon.join(", ")}]` : "解析失败"
  );
  const wAssemble = weaponProbe("整条实拍信息流 总装", "ai-editing");
  const wAssembleText = runList(["--weapons", "整条实拍信息流 总装", "--parent", "ai-editing"], project).out;
  ok(
    "武器矩阵档位：「整条实拍信息流 总装」--parent ai-editing → 武器卡 top1 = remotion，命中列 ★ 首选；文本带「矩阵命中 … ★」",
    !!wAssemble && wAssemble.weapon[0] === "remotion" && wAssemble.weaponCands[0]?.matrix_mark === "★" &&
      wAssemble.weaponCands[0]?.matrix_matches?.some((m) => m.column === "整条实拍信息流 / 总装" && m.mark === "★") &&
      wAssembleText.includes("矩阵命中：整条实拍信息流 / 总装 ★"),
    wAssemble ? `武器卡 [${wAssemble.weapon.join(", ")}]；档位 ${wAssemble.weaponCands[0]?.matrix_mark}；文本${wAssembleText.includes("矩阵命中：整条实拍信息流 / 总装 ★") ? "含" : "缺"}标记` : "解析失败"
  );
  const wMotion = weaponProbe("纯动效 知识讲解", "ai-editing");
  const motionCand = (w, id) => w?.weaponCands?.find((c) => c.id === id);
  const motionCinetic = motionCand(wMotion, "cinetic-studio");
  const motionRemotion = motionCand(wMotion, "remotion");
  ok(
    "武器矩阵档位：「纯动效 知识讲解」--parent ai-editing → 武器卡 cinetic-studio 命中列 ★ 首选、remotion 该列 ○ 同级（不再 ★）",
    !!wMotion && !!motionCinetic && !!motionRemotion &&
      motionCinetic.matrix_matches?.some((m) => m.column === "纯动效 / 知识讲解" && m.mark === "★") &&
      motionRemotion.matrix_matches?.some((m) => m.column === "纯动效 / 知识讲解" && m.mark === "○") &&
      !motionRemotion.matrix_matches?.some((m) => m.column === "纯动效 / 知识讲解" && m.mark === "★"),
    wMotion ? `cinetic-studio ${JSON.stringify(motionCinetic?.matrix_matches ?? null)}；remotion ${JSON.stringify(motionRemotion?.matrix_matches ?? null)}；武器卡 [${wMotion.weapon.join(", ")}]` : "解析失败"
  );
  const wShot = weaponProbe("电影感产品片 镜头语言", "ai-editing");
  ok(
    "武器矩阵档位：「电影感产品片 镜头语言」--parent ai-editing → 武器卡 top1 = video-shotcraft，命中列 ★ 首选",
    !!wShot && wShot.weapon[0] === "video-shotcraft" && wShot.weaponCands[0]?.matrix_mark === "★" &&
      wShot.weaponCands[0]?.matrix_matches?.some((m) => m.column === "电影感产品片 / 镜头语言" && m.mark === "★"),
    wShot ? `武器卡 [${wShot.weapon.join(", ")}]；档位 ${wShot.weaponCands[0]?.matrix_mark}` : "解析失败"
  );
  const shotCinetic = wShot?.weaponCands?.find((c) => c.id === "cinetic-studio");
  ok(
    "武器矩阵档位：「电影感产品片 镜头语言」--parent ai-editing → cinetic-studio 该列 ○ 同级、非弱信号",
    !!wShot && !!shotCinetic && shotCinetic.weak === false &&
      shotCinetic.matrix_matches?.some((m) => m.column === "电影感产品片 / 镜头语言" && m.mark === "○"),
    wShot ? `cinetic-studio weak=${shotCinetic?.weak} marks=${JSON.stringify(shotCinetic?.matrix_matches ?? null)}` : "解析失败"
  );
  // Cinetic Studio 升核心工具（2027-01-02）：导演驱动 / 质感动效片与业务片的说法要带出 cinetic-studio 且非弱信号，tier=core（核心主线），文本显示「｜核心主线」不显示「｜补充」；「Cinetic 2 …」仍落 Remotion 卡
  const wCinetic = weaponProbe("导演驱动 质感 动效片 业务片 发布片", "ai-editing");
  const wCineticAlias = weaponProbe("导演驱动动效片 质感动效片", "ai-editing");
  const cineticHit = (w) => w?.weaponCands?.find((c) => c.id === "cinetic-studio");
  const wCineticText = runList(["--weapons", "导演驱动 质感 动效片 业务片 发布片", "--parent", "ai-editing"], project).out;
  const wCineticLine = wCineticText.split(/\r?\n/).find((l) => l.includes("[cinetic-studio]")) ?? "";
  ok(
    "Cinetic Studio 核心工具：「导演驱动 质感 动效片 业务片 发布片」「导演驱动动效片 质感动效片」--parent ai-editing → 武器卡含 cinetic-studio（非弱信号；tier=core，文本显示「｜核心主线」不显示「｜补充」）",
    !!wCinetic && !!wCineticAlias && wCinetic.weapon.includes("cinetic-studio") && wCineticAlias.weapon.includes("cinetic-studio") &&
      cineticHit(wCinetic)?.weak === false && cineticHit(wCineticAlias)?.weak === false &&
      cineticHit(wCinetic)?.tier === "core" && cineticHit(wCineticAlias)?.tier === "core" &&
      wCineticLine.includes("｜核心主线") && !wCineticLine.includes("｜补充"),
    wCinetic ? `武器卡 [${wCinetic.weapon.join(", ")}] weak=${cineticHit(wCinetic)?.weak} tier=${cineticHit(wCinetic)?.tier}；第二词 [${wCineticAlias?.weapon.join(", ") ?? ""}] weak=${cineticHit(wCineticAlias)?.weak} tier=${cineticHit(wCineticAlias)?.tier}；文本行「${wCineticLine.trim()}」` : "解析失败"
  );
  const wCinetic31 = weaponProbe("Cinetic Studio 3.1", "ai-editing");
  ok(
    "Cinetic Studio 3.1：「Cinetic Studio 3.1」--parent ai-editing → 武器卡 top1 = cinetic-studio，非弱信号，tier=core",
    !!wCinetic31 && wCinetic31.weapon[0] === "cinetic-studio" && cineticHit(wCinetic31)?.weak === false && cineticHit(wCinetic31)?.tier === "core",
    wCinetic31 ? `武器卡 [${wCinetic31.weapon.join(", ")}] weak=${cineticHit(wCinetic31)?.weak} tier=${cineticHit(wCinetic31)?.tier}` : "解析失败"
  );
  const wCinetic2 = weaponProbe("Cinetic 2 frames.mjs", "ai-editing");
  ok(
    "Cinetic 2 边界：「Cinetic 2 frames.mjs」--parent ai-editing → 武器卡 top1 = remotion（Cinetic 2 仍挂 Remotion）",
    !!wCinetic2 && wCinetic2.weapon[0] === "remotion",
    wCinetic2 ? `武器卡 [${wCinetic2.weapon.join(", ")}]` : "解析失败"
  );
  // 检索可达性回归（2027-01-02）：导演分镜 / 本地语音克隆的原检索词要能带出对口武器卡（不卡具体分数 / 排名，只看命中与是否弱信号）
  const wDirectorWord = weaponProbe("导演分镜 分镜表 素材盘点 制作方案", "ai-editing");
  const wDirectorWord2 = weaponProbe("导演分镜 镜头衔接 运镜 分镜表 结构化分镜", "ai-editing");
  const directorHit = (w) => w?.weaponCands?.find((c) => c.id === "video-director");
  ok(
    "导演分镜示例词：「导演分镜 分镜表 素材盘点 制作方案」「导演分镜 镜头衔接 运镜 分镜表 结构化分镜」--parent ai-editing → 武器卡含 video-director（非弱信号，命中 exact）",
    !!wDirectorWord && !!wDirectorWord2 && wDirectorWord.weapon.includes("video-director") && wDirectorWord2.weapon.includes("video-director") &&
      directorHit(wDirectorWord)?.weak === false && directorHit(wDirectorWord2)?.weak === false &&
      (directorHit(wDirectorWord)?.exact ?? []).length > 0,
    wDirectorWord ? `武器卡 [${wDirectorWord.weapon.join(", ")}] exact [${directorHit(wDirectorWord)?.exact?.join(" / ") ?? ""}]；第二词 [${wDirectorWord2?.weapon.join(", ") ?? ""}]` : "解析失败"
  );
  const wDirector119 = weaponProbe("文案 口播稿 素材盘点 导演分镜 分镜表", "ai-editing");
  ok(
    "导演分镜 #119 实际词：「文案 口播稿 素材盘点 导演分镜 分镜表」--parent ai-editing → 手册 top1 仍是 writing，武器卡带出 video-director",
    !!wDirector119 && wDirector119.manual[0] === "writing" && wDirector119.weapon.includes("video-director") && directorHit(wDirector119)?.weak === false,
    wDirector119 ? `手册 [${wDirector119.manual.slice(0, 2).join(", ")}]；武器卡 [${wDirector119.weapon.join(", ")}]` : "解析失败"
  );
  const localCloneIds = ["voicestudio", "indextts", "voxcpm"];
  const wCloneParent = weaponProbe("AI配音 选音色 本地语音克隆 口播配音", "ai-voice");
  const wCloneAll = weaponProbe("AI配音 选音色 本地语音克隆 口播配音", null);
  const localCloneHit = (w) => w?.weaponCands?.find((c) => localCloneIds.includes(c.id));
  ok(
    "本地语音克隆原词：「AI配音 选音色 本地语音克隆 口播配音」（带 / 不带 --parent ai-voice）→ 武器卡含本地克隆候选（非弱信号；云候选 MOSS 仍在）",
    !!wCloneParent && !!wCloneAll &&
      wCloneParent.weapon.some((id) => localCloneIds.includes(id)) && wCloneAll.weapon.some((id) => localCloneIds.includes(id)) &&
      localCloneHit(wCloneParent)?.exact?.length > 0 &&
      wCloneParent.weapon.includes("moss") && wCloneAll.weapon.includes("moss"),
    wCloneParent ? `带 parent [${wCloneParent.weapon.join(", ")}]；不带 [${wCloneAll?.weapon.join(", ") ?? ""}]` : "解析失败"
  );
  const wCloud = weaponProbe("云端转写", "ai-voice");
  ok(
    "武器矩阵档位：「云端转写」--parent ai-voice → 同级列保持 ○，不伪造 ★",
    !!wCloud && wCloud.weaponCands.length >= 2 && wCloud.weaponCands.every((c) => c.matrix_mark === "○" && c.matrix_matches.every((m) => m.mark === "○")),
    wCloud ? `武器卡 [${wCloud.weapon.join(", ")}]；档位 [${wCloud.weaponCands.map((c) => c.matrix_mark).join(", ")}]` : "解析失败"
  );
  const wCloudEdit = weaponProbe("云端转写", "ai-editing");
  ok(
    "跨手册入口：「云端转写」--parent ai-editing → 手册 top1 = ai-voice（转写走《AI语音》），武器卡不含转写工具",
    !!wCloudEdit && wCloudEdit.manual[0] === "ai-voice" && !wCloudEdit.weapon.some((id) => /^(whisper|azure-tts|aliyun-bailian|mistral|deepgram|assemblyai)$/.test(id)),
    wCloudEdit ? `手册 [${wCloudEdit.manual.slice(0, 2).join(", ")}]；武器卡 [${wCloudEdit.weapon.join(", ")}]` : "解析失败"
  );
  const wLocalTr = weaponProbe("本地转写 词级时间戳", "ai-voice");
  ok(
    "武器库探针：「本地转写 词级时间戳」--parent ai-voice → 武器卡 top1 = whisper-cpp、top2 = whisper（命中「本地转写 / 词级时间戳」列）",
    !!wLocalTr && wLocalTr.weapon[0] === "whisper-cpp" && wLocalTr.weapon[1] === "whisper" &&
      wLocalTr.weaponCands[0]?.matrix_matches?.some((m) => m.column === "本地转写 / 词级时间戳"),
    wLocalTr ? `武器卡 [${wLocalTr.weapon.join(", ")}]；矩阵命中 [${(wLocalTr.weaponCands[0]?.matrix_matches ?? []).map((m) => `${m.column} ${m.mark}`).join(", ")}]` : "解析失败"
  );
  const wDelta = weaponProbe("HyperFrames 电影感产品片 镜头语言", "ai-editing");
  const wDeltaText = runList(["--weapons", "HyperFrames 电影感产品片 镜头语言", "--parent", "ai-editing"], project).out;
  ok(
    "武器矩阵档位：命中 △ 列时带出换线提醒（HyperFrames 卡片不是 △，矩阵列 △ 仍提醒；文本该行标「换线先问用户」）",
    !!wDelta && wDelta.weaponCands.some((c) => c.id === "hyperframes" && c.matrix_mark === "△" && c.ask_user === false) &&
      /HyperFrames[\s\S]*?｜换线先问用户/.test(wDeltaText) && wDeltaText.includes("矩阵命中：电影感产品片 / 镜头语言 △"),
    wDelta ? `武器卡 [${wDelta.weapon.join(", ")}]；档位 [${wDelta.weaponCands.map((c) => c.matrix_mark).join(", ")}]` : "解析失败"
  );
  const wGltf = weaponProbe("GLTF 导入", "ai-editing");
  const wGltfFull = weaponProbe("资产库 GLTF 导入", "ai-editing");
  ok(
    "武器矩阵探针：「GLTF 导入」「资产库 GLTF 导入」--parent ai-editing → 武器卡 top1 = threejs（矩阵列名命中）",
    !!wGltf && !!wGltfFull && wGltf.weapon[0] === "threejs" && wGltfFull.weapon[0] === "threejs" &&
      wGltf.weaponCands[0]?.matchedFields?.includes("matrix"),
    wGltf ? `武器卡 [${wGltf.weapon.join(", ")}] / [${wGltfFull?.weapon.join(", ")}]` : "解析失败"
  );
  const wCutShot = weaponProbe("切镜头", "ai-editing");
  const wCutPoint = weaponProbe("镜头切点", "ai-editing");
  ok(
    "武器矩阵探针：「切镜头」→ ffmpeg、「镜头切点」→ pyscenedetect（新增 PySceneDetect 后镜头切点归专用工具）",
    !!wCutShot && !!wCutPoint && wCutShot.weapon[0] === "ffmpeg" && wCutPoint.weapon[0] === "pyscenedetect",
    wCutShot ? `武器卡 [${wCutShot.weapon.join(", ")}] / [${wCutPoint?.weapon.join(", ")}]` : "解析失败"
  );
  const wDub = weaponProbe("给视频配口播", null);
  ok(
    "武器库探针：「给视频配口播」不带 --parent → 手册 top1 = ai-voice（配音仍归《AI语音》，不因去族卡漂移）",
    !!wDub && wDub.manual[0] === "ai-voice",
    wDub ? `手册 [${wDub.manual.slice(0, 3).join(", ")}]；武器卡 [${wDub.weapon.join(", ")}]` : "解析失败"
  );
  // 剩余 4 本武器库迁现行骨架（功能 × 武器矩阵 + 武器配套卡）：每本探针 + 旧武器 id 仍在快照
  const migratedProbes = [
    ["prompt-splitting", "生成验证 跑小样", "gen-verify-tool", 1, "第 4 步生成验证 / 跑小样"],
    ["platform-content-fetch", "平台链接取文字稿", "dbs-video-extract", 8, "平台链接取文字稿"],
    ["visual-design", "静态海报 视觉图 canvas", "canvas-design", 16, "静态海报 / 视觉图（.png / .pdf）"],
    ["research-manual", "小问题 多轮讨论 挑刺", "web-model", 13, null],
  ];
  for (const [parent, q, top, scanned, col] of migratedProbes) {
    const w = weaponProbe(q, parent);
    const hit = w?.weaponCands?.[0];
    const colOk = !col || (hit?.matrix_matches?.some((m) => m.column === col) && hit?.matchedFields?.includes("matrix"));
    ok(
      `武器库探针（迁现行骨架）：「${q}」--parent ${parent} → 武器卡 top1 = ${top}（扫 ${scanned} 张）${col ? `，命中矩阵列「${col}」` : ""}`,
      !!w && w.weapon[0] === top && w.scanned === scanned && !!colOk,
      w ? `武器卡 [${w.weapon.join(", ")}]（扫了 ${w.scanned} 张）；矩阵命中 [${(hit?.matrix_matches ?? []).map((m) => `${m.column} ${m.mark}`).join(", ")}]` : "解析失败"
    );
  }
  {
    const cat = JSON.parse(fs.readFileSync(path.join(repo, "skills", "agent-playbook", "generated", "catalog.shared.json"), "utf8"));
    const have = new Set((cat.weapons || []).map((x) => x.id));
    const oldIds = [
      "gen-verify-tool",
      "dbs", "dbs-video-extract", "magpie-transcribe", "fetch-ffmpeg",
      "canvas-design", "design-taste-frontend", "frontend-design", "guizang-ppt-skill", "huashu-design", "impeccable", "pptx",
      "doc-query", "extract-skill", "find-skills", "github", "web-model", "web-search",
    ];
    const missing = oldIds.filter((id) => !have.has(id));
    ok(
      `迁移快照：4 本 17 个旧武器 id 仍在 catalog.shared.json（缺 ${missing.length} 个）`,
      missing.length === 0,
      missing.join(", ")
    );
    const manualIds = ["research-manual", "writing-research"];
    ok(
      "手册型武器不进 catalog.shared.json 的 weapons：research-manual / writing-research 不在武器表",
      manualIds.every((id) => !have.has(id)),
      manualIds.filter((id) => have.has(id)).join(", ")
    );
  }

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
  ok("--json 候选带 manual_type（整包手册 / 基础功能手册）", !!j && j.candidates.some((c) => c.id === "ai-editing" && c.manual_type === "整包手册") && j.candidates.some((c) => c.manual_type === "基础功能手册"));

  const rCat = runList(["--catalog"], project);
  ok("--catalog 列全量压缩目录（含 9 本共享）", rCat.code === 0 && ["ai-editing", "ai-voice", "writing", "ai-gen", "research-manual", "prompt-splitting", "platform-content-fetch", "self-media-ops", "visual-design"].every((id) => rCat.out.includes(id)));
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
    // 词法状态不是强命中即可（弱信号不是结论；原断言还卡 top，会被其他手册的词频变化带偏）
    ok(`「${q}」纯问句不硬命中调研手册`, !!rPlain && rPlain.lexical !== "lexical_strong", rPlain ? `${rPlain.lexical} [${topN}]` : "解析失败");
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

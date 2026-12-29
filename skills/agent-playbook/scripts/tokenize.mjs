/**
 * 分词与别名归一：构建期（build-catalog.mjs）和查询期（list.mjs）共用同一套，避免两处漂移。
 *
 * 纯 Node、零依赖、离线。只依赖 Node 内置能力。
 *
 * 设计（沿用 v2.0.0 检索的做法，抽出来防不一致）：
 *   1) 中文 → 字符 bigram（主，区分度好）+ unigram（辅，压权），中英边界不切 n-gram。
 *   2) 英文 / 数字 → 完整词项（不拆碎成字母）。
 *   3) 别名 / 同义词组做输入归一（口语 → 手册），见 ALIAS_GROUPS。
 *
 * 「重估触发」注记（方案 §7 / 决策 A）：现在不做 embedding / 独立服务 / MCP。
 * 只有真实评测证明存在「持续、明显、且元数据/词法补不齐」的召回缺口时才重议；
 * 届时唯一真解是放宽离线（上查询侧编码器），而不是把 BM25 调狠。
 */

/** 全角/兼容字符归一 + 小写。 */
export const norm = (s) => {
  const str = String(s ?? "");
  return (str.normalize ? str.normalize("NFKC") : str).toLowerCase();
};

export const CJK_RE = /[㐀-䶿一-鿿豈-﫿]/;
export const WORD_RE = /[a-z0-9]/;

// unigram 单字区分度弱，压权；bigram 与英文整词给满权
export const TYPE_WEIGHT = { word: 1, bi: 1, uni: 0.35 };

/**
 * 把一段文本切成带类型的词项：[{term, type}]，type: 'bi'|'uni'|'word'
 * - 中文：连续 CJK 段 → 其字符 unigram（低权）+ 相邻 bigram（主）
 * - 英文/数字：连续 [a-z0-9] → 一个整词
 * - 其它符号：作为分隔
 */
export function tokenize(s) {
  const chars = [...norm(s)];
  const out = [];
  let cjk = "";
  let word = "";
  const flushCjk = () => {
    if (!cjk) return;
    const cs = [...cjk];
    for (const c of cs) out.push({ term: c, type: "uni" });
    for (let i = 0; i + 1 < cs.length; i++) out.push({ term: cs[i] + cs[i + 1], type: "bi" });
    cjk = "";
  };
  const flushWord = () => {
    if (!word) return;
    out.push({ term: word, type: "word" });
    word = "";
  };
  for (const c of chars) {
    if (CJK_RE.test(c)) {
      flushWord();
      cjk += c;
    } else if (WORD_RE.test(c)) {
      flushCjk();
      word += c;
    } else {
      flushCjk();
      flushWord();
    }
  }
  flushCjk();
  flushWord();
  return out;
}

// 最长连续公共子串长度：别名模糊匹配只认连续片段（如「剪一条」命中「剪一条片子」），
// 不让长查询里散落的单字凑数（如「原文…视频」误触发「文生视频」）。
const longestCommonSubstring = (a, b) => {
  const A = [...a], B = [...b];
  let best = 0;
  for (let i = 0; i < A.length; i++) {
    for (let j = 0; j < B.length; j++) {
      let k = 0;
      while (i + k < A.length && j + k < B.length && A[i + k] === B[j + k]) k++;
      if (k > best) best = k;
    }
  }
  return best;
};

// 别名 / 同义词表：同一组里的词视为"同一类活"。可继续补。
// 只放「中文口语 → 手册主题」的归一。**英文不在这里翻译**——英文双语靠各手册自己的
// keywords 覆盖（这里只对纯中文别名做模糊匹配）。
// 注意：「设计稿」不放「生图」组——网页 / UI / 界面 / 海报设计稿都归《视觉设计》；
// 真正要生图的词（冰箱贴 / 文创 / 包装 / 产品设计）仍在本组。
export const ALIAS_GROUPS = [
  ["剪辑", "剪片", "剪个片", "剪一条片子", "剪片子", "片子", "出片", "成片", "粗剪", "混剪", "卡点", "剪成"],
  ["写作", "文案", "口播", "脚本", "旁白", "详情", "社媒", "文稿", "写稿", "改稿", "润色"],
  ["生图", "生视频", "文生图", "图生图", "文生视频", "图生视频", "出图", "冰箱贴", "文创", "包装", "产品设计"],
  ["提示词", "反推", "逆向", "拆提示词", "写提示词", "反推提示词", "提示词逆向"],
  ["搜索", "搜一下", "搜一搜", "查找", "查一下", "查资料", "查询", "检索", "联网", "上网查", "核实", "查证", "求证", "验证", "调研", "打听"],
  ["规划", "计划", "思路", "怎么做", "怎么干", "怎么安排", "技术选型", "落地", "工作计划", "工作思路"],
  ["你觉得呢", "你说呢", "你怎么看", "你的看法", "给个建议", "有什么建议"],
];

// 转写意图：用户要的是把音视频里的口播 / 文案提取或转成文字，不是「写 / 改稿」。
// 这类查询命中「口播 / 文案」时不扩展写作别名组，避免把转写类查询顶给《写作》。
const TRANSCRIBE_INTENT_RE = /转写|转成?文字|文字稿提取|提取.{0,6}(口播|文字|文案)|扒下来|扒.{0,2}文案|语音转文字|音视频?转文字/;

// 剪辑意图：查询里有剪辑动作 / 成片要素词（剪、成片、字幕、音效…）时，不扩写作别名组——
// 避免「剪个口播短视频，加点音效和字幕」被「口播」带进写作组、《写作》压过《AI剪辑》摆第一。
// 配音意图同办：「给视频配口播」「配中文口播 旁白」是配音活（归《AI语音》），不让「口播 / 旁白」带进写作别名组。
// 显式「写…文案 / 稿 / 脚本 / 旁白」和「字幕文案」这类写作名词组豁免（写字幕文案仍归《写作》）。
const EDITING_INTENT_RE = /剪|成片|出片|字幕|音效|配乐|配音|转场|卡点|调色|特效|配.{0,4}(?:口播|旁白)|口播号|口播账号|口播视频|口播短视频|做视频|做条视频|宣传视频|演示视频|产品视频/;
// 配音意图：「做个旁白 / 讲段旁白 / 加个旁白 / 配中文男声 / 配个音 / 数字人口播 / 对口型」是配音活（归《AI语音》），
// 不让裸「口播 / 旁白」带进写作别名组；显式「写…旁白 / 口播稿 / 数字人脚本」由 EXPLICIT_WRITE_RE 豁免。
const DUBBING_INTENT_RE = /配音|配.{0,4}(?:口播|旁白|音)|(?:做|配|加|上|来|讲|念|读|录).{0,4}旁白|口播稿?.{0,2}配.{0,6}(?:音|声|男声|女声)|数字人|对口型|口型同步|音色克隆|声音克隆|有声书/;
const EXPLICIT_WRITE_RE = /写.{0,12}(文案|稿|脚本|旁白)|(字幕|转场|特效|卡点|配音|音效|片头|片尾)文案|(?:文案|稿|脚本)(?:$|[，。,\s])/;

/** 对归一后的查询串，返回命中的别名组（每组只返回一次）。 */
export function matchAliasGroups(normQ) {
  const groups = [];
  if (!normQ) return groups;
  // 固定词保护：「落地页」（landing page）里的「落地」不是规划类的「项目落地」——先把它从查询里摘掉再做别名匹配，
  // 避免「做落地页」被规划别名组带走、《工作计划》压过《视觉设计》排第一。
  // 「演示文稿 / 幻灯片」里的「文稿」也不是写作类的稿子——摘掉后再匹配，避免《写作》抢走 PPT 活。
  const aliasQ = normQ.replace(/落地页/g, " ").replace(/演示文稿|幻灯片|ppt\s*文稿/g, " ");
  const transcribeIntent = TRANSCRIBE_INTENT_RE.test(normQ);
  const editingIntent = EDITING_INTENT_RE.test(normQ) && !EXPLICIT_WRITE_RE.test(normQ);
  const dubbingIntent = DUBBING_INTENT_RE.test(normQ) && !EXPLICIT_WRITE_RE.test(normQ);
  // 拆解 / 拉片 / 对标类查询是分析参考作品，不扩写作别名组（避免「拆解参考片文案」被《写作》顶走）；显式「写…文案 / 稿」仍算写作
  const mediaAnalysisIntent = /拆解|拉片|对标/.test(normQ) && !/写.{0,12}(文案|稿|脚本|旁白)/.test(normQ);
  const skipWritingGroup = transcribeIntent || editingIntent || dubbingIntent || mediaAnalysisIntent;
  for (const group of ALIAS_GROUPS) {
    if (skipWritingGroup && group.includes("写作")) continue;
    const hit = group.some((t) => {
      const tl = norm(t);
      if (aliasQ.includes(tl) || tl.includes(aliasQ)) return true;
      // 模糊匹配（连续公共子串）只对纯中文词启用；含拉丁字母的词只认整串互含，避免字母重合误命中。
      // 2 字别名 need=2，连续命中等价于精确出现；长别名至少 3 字连续，不再按散字展开。
      if (/[a-z0-9]/.test(tl) || /[a-z0-9]/.test(aliasQ)) return false;
      const need = tl.length <= 2 ? tl.length : Math.max(3, Math.ceil(tl.length * 0.6));
      return longestCommonSubstring(aliasQ, tl) >= need;
    });
    if (hit) groups.push(group);
  }
  return groups;
}

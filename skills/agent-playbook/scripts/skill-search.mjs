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
 *   - 中文任务词 → 英文 skill 名 / description 实词的两层扩词桥（v2.3.0 起）：
 *     视觉 / 媒体词用 CN_EN_EXPANSION；写作 / 视频 / 转写 / 调研 / 邮件等任务词用
 *     CN_EN_TASK_BRIDGE（每个英文词都从已装 skill 的 name / description 实词里挑）。
 *     两层都只帮「原查询词没命中」的候选（权重 0.8），不会压过原词。
 *     开关：环境变量 AP_NO_TASK_BRIDGE=1 关掉任务词桥（CN_EN_EXPANSION 照旧）。
 *   - P1-B2 两条规则（都属任务桥、共用 AP_NO_TASK_BRIDGE=1 开关；离线模拟与实测见交付报告）：
 *     规则 W（在 expandQuery 内）：写作类中文查询按词类 + 语境补 writing / article / paragraph 扩词；
 *       带编辑 / 改写意图（润色、翻译、总结、改口语…）整条跳过。
 *     规则 D：CN_EN_TASK_BRIDGE 每组**第一个英文词是锚点**（权重 1），次要词若比锚点更泛（df 更高）
 *       按 sqrt(df(锚点) / df(词)) 降权；只作用任务桥，不碰 CN_EN_EXPANSION。
 *       **改每组英文词的顺序 = 改权重**，往组首插更泛的词会换锚点。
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
    return buf.subarray(0, n).toString("utf8").replace(/^\uFEFF/, "");
  } finally {
    fs.closeSync(fd);
  }
}

/**
 * 从 frontmatter 里取一个字段：单行 `key: value`，或 YAML 多行块标量（`key: >` / `>-` / `|` / `|-` 等，
 * 收集后面缩进的续行；`>` 折叠成一行，`|` 保留换行）。实测 284 个已装 skill 里 15 个 description 写成多行块，
 * 旧实现只取到「> / >- / |」一行，等于没有描述。
 */
function fmField(text, key) {
  const re = new RegExp(`^${key}:[ \\t]*(.*)$`, "m");
  const m = text.match(re);
  if (!m) return "";
  let v = m[1].trim();
  if (/^[>|][-+]?\d*$/.test(v)) {
    const folded = v[0] === ">";
    const lines = [];
    let indent = null;
    for (const line of text.slice(m.index + m[0].length).split(/\r?\n/)) {
      if (!line.trim()) {
        lines.push("");
        continue;
      }
      const lead = line.match(/^[ \t]*/)[0].length;
      if (lead === 0) break; // 块结束：遇到顶层键 / ---
      if (indent === null) indent = lead;
      lines.push(line.slice(Math.min(lead, indent)));
    }
    while (lines.length && !lines[0]) lines.shift();
    while (lines.length && !lines[lines.length - 1]) lines.pop();
    if (!lines.length) return "";
    if (folded) {
      v = lines.reduce((acc, l) => (l === "" ? acc + "\n" : acc === "" || acc.endsWith("\n") ? acc + l : acc + " " + l), "");
    } else {
      v = lines.join("\n");
    }
    return v.trim();
  }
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

/**
 * 中文常用词 → 英文能力词小表：很多 skill 的 name / description 写的是英文，
 * 中文词直接查常 0 命中（实测「审美」0 条）。只收高频、含义明确的词；
 * 不收「好看」「高级」这类泛词（会带进一堆无关候选）。
 */
export const CN_EN_EXPANSION = {
  "审美": ["design", "taste", "aesthetic", "visual"],
  "排版": ["typography", "layout"],
  "版式": ["layout"],
  "字体": ["font", "typography"],
  "配色": ["color", "palette"],
  "动效": ["motion", "animation"],
  "转场": ["transition"],
  "字幕": ["caption", "subtitle"],
  "分镜": ["storyboard"],
  "调色": ["color", "grading"],
  "音效": ["sound", "sfx"],
  "剪辑": ["video", "edit"],
  "封面": ["cover", "thumbnail"],
  "海报": ["poster"],
  "文案": ["copywriting"],
  "图表": ["chart", "data"],
  "插画": ["illustration"],
  "图标": ["icon"],
  "动画": ["animation"],
};

/**
 * 中文任务词 → 英文 skill 名 / description 实词桥（v2.3.0）。
 * 每个英文词都在本机已装 skill 的 name / description 里真实出现过（按词频挑的高频实词），
 * 为的是让中文口语问法能碰到英文名 skill（如「一段一段写」→ writing-shape / writing-beats，
 * 「文字稿」→ dbs-video-extract，「邮件」→ email-drafter）。
 * 规模有意克制：只收含义明确的任务词；不收「改」「做」「帮我」这类泛词。
 * 开关：AP_NO_TASK_BRIDGE=1 时整张表不生效（规则 W / D 也一起关）。
 * 规则 D 锚点约定：**每组第一个英文词是锚点**（权重 1），后面更泛的次要词按相对 df 开方降权
 * （见 applyAnchorRelativeDfWeight）——**改顺序 = 改权重**，别往组首插更泛的词。
 */
export const CN_EN_TASK_BRIDGE = {
  "写作": ["writing"],
  "写文章": ["writing", "article"],
  "写一篇": ["writing", "article"],
  "写篇": ["writing", "article"],
  "写稿": ["writing"],
  "文章": ["writing", "article"],
  "一段一段写": ["writing", "paragraph"],
  "短文": ["writing", "article"],
  "视频": ["videos"],
  "短片": ["video", "short"],
  "短视频": ["video", "short"],
  "小视频": ["video", "short"],
  "剪": ["cut"],
  "切成": ["cut", "split"],
  "镜头": ["shot", "footage"],
  "文字稿": ["transcript", "transcribing", "extract"],
  "转写": ["transcript", "transcribe", "transcribing", "extract"],
  "逐字稿": ["transcript"],
  "提取": ["extract", "extraction"],
  "转成文字": ["transcript", "transcribing", "extract"],
  "转文字": ["transcript", "transcribing", "extract"],
  "调研": ["research"],
  "查资料": ["research", "sources"],
  // 不收「查一下」「查查」：子串匹配会命中「检查一下」「调查一下」这类非调研句（合同 / 账单），
  // 把人话扩成 research 强候选；调研意图由「调研 / 查资料 / 核实 / 查证」覆盖（2026-12-21）。
  "核实": ["research", "verification", "verifiable"],
  "查证": ["research", "verification", "verifiable"],
  "来源": ["sources"],
  "依据": ["sources"],
  "科普": ["explainer"],
  "讲解": ["explainer"],
  "邮件": ["email"],
  // 武器库闸阶段 1（2026-12-21）：许愿句里的口语任务词补键（英文词都从已装 skill 的 name / description 实词核过）。
  // 不重复：「字幕」已在 CN_EN_EXPANSION（caption / subtitle），「加字幕 / 配字幕」子串已命中；
  // 不收「口播」单独一个键（写口播稿和剪口播都可能出现，会把写作类查询扩到视频 skill），只收明确的「口播视频 / 口播短视频」。
  "配音": ["voiceover", "voice"],
  "旁白": ["voiceover", "voice"],
  "宣传片": ["promo"],
  "片头": ["title"],
  "响度": ["loudness"],
  "混音": ["mixes", "music"],
  "背景音乐": ["music"],
  "配乐": ["music"],
  "人声": ["voice"],
  "口播视频": ["video"],
  "口播短视频": ["video", "short"],
  // e2975（2026-12-21）：项目开发词（中文问法 → 已装开发类 skill 的英文实词；每个英文词都能在已装 skill 的 name / description 里找到）。
  // 只收开发专属能力词；「代码」「方案」「检查」这类泛词不进（「检查」→check 会命中一堆带 check 的 dbs-* skill）。「hook 配置」是多字键（查询含这个子串才扩）；
  // hook 组首 guardrails（锚点，最专属），泛词 setup 按规则 D 自动降权，不会把 setup-* 顶到前面。
  "代码审查": ["review", "code"],
  "代码评审": ["review", "code"],
  "代码检查": ["review", "check"],
  "评测": ["evals", "benchmark", "measure"],
  "测试": ["test", "tests", "testing"],
  "文档": ["documentation", "docs"],
  "校验": ["verify", "verification", "validation"],
  "hook 配置": ["guardrails", "hooks", "setup"],
  "配置 hook": ["guardrails", "hooks", "setup"],
  "配个 hook": ["guardrails", "hooks", "setup"],
  "复盘": ["retro", "retrospective"],
};

/**
 * 规则 W（P1-B2）：写作类中文查询的补扩词。不动 CN_EN_TASK_BRIDGE 表，只按词类 + 语境给
 * expandQuery 的结果加键：稿件类对象词 → writing / article；段落类词（且有写作语境、不是纯代码）→
 * writing / paragraph。带编辑 / 改写意图（润色、翻译、总结、改口语…）整条跳过——精度优先，
 * 「改写成一篇长文 / 总结成长文」这类真写作会被挡、回到现状漏召，是已知的漏、不是 bug。
 */
const WRITING_OBJECT_RE = /长文|短文|文章|文稿|稿件|稿子|初稿|终稿|成稿|草稿|作文|论文|写稿|改稿|完稿|长稿|短稿/g;
const WRITING_PARAGRAPH_RE = /逐段|分段|段落|每一段|每段|按段|分节|一段一段|一段段|分段落/g;
const WRITING_CONTEXT_RE = /写|撰写|起草|动笔|落笔|行文|成文|文风|改写|润色|文章|长文|短文|文稿|稿件|稿子|初稿|终稿|成稿|草稿|作文|论文|写稿|改稿|完稿|长稿|短稿|稿/;
const WRITING_CODE_RE = /代码|程序|函数|sql|正则|接口|算法|脚本|bug|prompt|提示词/i;
const WRITING_EDIT_RE = /润色|校对|错别字|翻译|翻成|译成|总结|摘要|概括|压缩|缩写|扩写|改写|重写|改成|改为|改得|改一下|改口语|口语化|口语一点|ai味|机器写|念出来|读起来|语气|口吻|配图|排版|降重/i;

const taskBridgeOff = () => /^(1|true|yes)$/i.test(String(process.env.AP_NO_TASK_BRIDGE || "").trim());

function applyWritingExpansion(q, expansion, extra) {
  if (WRITING_EDIT_RE.test(q)) return;
  const add = (key, ens) => {
    if (!expansion[key]) expansion[key] = [];
    for (const e of ens) {
      if (!expansion[key].includes(e)) expansion[key].push(e);
      if (!extra.includes(e)) extra.push(e);
    }
  };
  const objectMatches = [...q.matchAll(WRITING_OBJECT_RE)].map((m) => m[0]);
  for (const w of objectMatches) add(w, ["writing", "article"]);
  const paraMatches = [...q.matchAll(WRITING_PARAGRAPH_RE)].map((m) => m[0]);
  const hasObject = objectMatches.length > 0;
  if (paraMatches.length && WRITING_CONTEXT_RE.test(q) && !(WRITING_CODE_RE.test(q) && !hasObject)) {
    for (const w of paraMatches) add(w, ["writing", "paragraph"]);
  }
}

/**
 * 查询串里含表里的中文词（子串）→ 记下扩了哪些英文词（原中文词保留）。
 * 两层表都查：CN_EN_EXPANSION（视觉 / 媒体词）+ CN_EN_TASK_BRIDGE（任务词；AP_NO_TASK_BRIDGE=1 时跳过）。
 * 返回 { expansion: {中文词: [英文词...]}, extra: [去重英文词...] }；没扩到就是空对象。
 */
export function expandQuery(query) {
  const q = String(query || "");
  const expansion = {};
  const extra = [];
  const noBridge = taskBridgeOff();
  const tables = noBridge ? [CN_EN_EXPANSION] : [CN_EN_EXPANSION, CN_EN_TASK_BRIDGE];
  for (const table of tables) {
    for (const [cn, ens] of Object.entries(table)) {
      if (!q.includes(cn)) continue;
      const merged = expansion[cn] ? [...expansion[cn]] : [];
      for (const e of ens) if (!merged.includes(e)) merged.push(e);
      expansion[cn] = merged;
      for (const e of ens) if (!extra.includes(e)) extra.push(e);
    }
  }
  if (!noBridge) applyWritingExpansion(q, expansion, extra);
  return { expansion, extra };
}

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
  const items = []; // 逐词贡献（武器库排序的「同概念折半」要用：term / 分值 / 是否 name 命中）
  let unigramBonus = 0;
  let nameHit = false;
  for (const [term, { weight, type }] of terms) {
    // 英文整词顺带认简单复数（transition → transitions、caption → captions）：描述里常写复数
    const plural = type === "word" ? term + "s" : "";
    const inN = inName.has(term) || (plural && inName.has(plural));
    const inD = descTerms.has(term) || (plural && descTerms.has(plural));
    if (!inN && !inD) continue;
    if (type === "uni") {
      unigramBonus += weight;
      continue;
    }
    const pts = inN ? weight * 3 : weight;
    score += pts;
    if (inN) nameHit = true;
    hits.push(term);
    items.push({ term, pts, name: inN });
  }
  if (!hits.length) return { score: 0, coverage: 0, hits: [], nameHit: false, items: [] };
  return { score: score + Math.min(unigramBonus, 0.2), coverage: score, hits, nameHit, items };
}

/**
 * 规则 D（P1-B2）：CN_EN_TASK_BRIDGE 次要词按相对 df 开方降权（sqrt(df(锚点) / df(词))）。
 * - 锚点 = 每个中文触发组第一个英文词（见 CN_EN_TASK_BRIDGE 表头：改顺序 = 改权重）；
 * - 只作用任务桥组（跳过 CN_EN_EXPANSION）；锚点自身恒为权重 1；
 * - df 口径与 scoreSkill 同源：name / description 词项集合，英文整词认简单复数；
 * - 一个次要词出现在多个组时取最小的锚点 df。
 */
function applyAnchorRelativeDfWeight(expTerms, expansion, skills) {
  if (!expTerms.size) return expTerms;
  const sets = skills.map((s) => ({ n: nameTokens(s.name), d: nameTokens(s.description || "") }));
  const df = new Map();
  for (const [term, info] of expTerms) {
    const plural = info.type === "word" ? term + "s" : "";
    let c = 0;
    for (const st of sets) if (st.n.has(term) || (plural && st.n.has(plural)) || st.d.has(term) || (plural && st.d.has(plural))) c++;
    df.set(term, c);
  }
  const anchors = new Set();
  const anchorDf = new Map();
  for (const [cn, ens] of Object.entries(expansion || {})) {
    if (!ens || !ens.length) continue;
    if (Object.prototype.hasOwnProperty.call(CN_EN_EXPANSION, cn)) continue;
    const a = ens[0];
    anchors.add(a);
    const ad = df.get(a);
    for (const e of ens.slice(1)) {
      if (ad == null || ad <= 0) continue;
      const prev = anchorDf.get(e);
      if (prev == null || ad < prev) anchorDf.set(e, ad);
    }
  }
  const out = new Map();
  for (const [term, info] of expTerms) {
    let w = 1;
    if (!anchors.has(term) && anchorDf.has(term)) {
      const dt = df.get(term) || 0;
      const da = anchorDf.get(term);
      if (dt > da && dt > 0) w = Math.pow(da / dt, 0.5);
    }
    out.set(term, w === 1 ? info : { ...info, weight: info.weight * w });
  }
  return out;
}

/**
 * 搜索：返回按分排序的候选（默认 top 5）。
 * 无命中时返回空数组——调用方据此走「未匹配 skill」兜底，不编造名字。
 */
/**
 * 扩词权重：略低于原查询词。扩词只帮「原词没命中」的候选——原查询词
 * （含中英混查里的英文名，如「remotion 动效」的 remotion）已经命中的候选不再叠加扩词分，
 * 否则带 animation 的普通 skill 会把 Remotion 总路由顶下去。
 */
const EXPANSION_WEIGHT = 0.8;

/**
 * 「疑似没有对口 skill」判定阈值（v2.4.0，在冻结 eval30 上校准）：
 *   top1 分 ≤ 2.2（最多两个 description 词 / bigram 的分，或一个扩词命中）且前 10 条里
 *   既没有 name 命中、也没有 > 2.2 的候选 → 只是词面碰到的低分候选，提示调用方先读描述、
 *   都不像就明说没有对口。按冻结 30 条：无匹配 6 条全标出；19 条有 skill gold 里 4 条
 *   （V-02 / V-06 / W-02 / R-02，top1 本身也是 ≤2.2 的弱信号）也被标为疑似（报告已写明）。
 * 开关：AP_NO_NO_MATCH_HINT=1 时不算这个标记。
 */
export const SKILL_WEAK_TOP1 = 2.2;
const skillNoMatchHintOn = () => !/^(1|true|yes)$/i.test(String(process.env.AP_NO_NO_MATCH_HINT || "").trim());

/** 打分公共前置（searchSkills / searchSkillsWeapons 共用）：扩词 + 词项 + 扫全部 skill + 任务桥锚点降权。 */
function scoreCorpus(q, roots) {
  const { expansion, extra } = expandQuery(q);
  const baseTerms = queryTerms(q);
  let expTerms = new Map();
  const termTriggers = new Map(); // 英文扩词项 → 它由哪些中文触发词扩来（武器库排序的「同概念折半」要用）
  for (const [cn, ens] of Object.entries(expansion || {})) {
    for (const e of ens || []) {
      for (const term of queryTerms(e).keys()) {
        if (!termTriggers.has(term)) termTriggers.set(term, []);
        if (!termTriggers.get(term).includes(cn)) termTriggers.get(term).push(cn);
      }
    }
  }
  for (const w of extra) {
    for (const [term, info] of queryTerms(w)) {
      const prev = expTerms.get(term);
      if (!prev || prev.weight < info.weight) expTerms.set(term, info);
    }
  }
  const skills = scanSkills(roots);
  if (!taskBridgeOff() && expTerms.size) expTerms = applyAnchorRelativeDfWeight(expTerms, expansion, skills);
  const rows = skills.map((s) => {
    const descTerms = nameTokens(s.description || "");
    const base = scoreSkill(s, baseTerms, descTerms);
    const exp = expTerms.size ? scoreSkill(s, expTerms, descTerms) : { score: 0, coverage: 0, hits: [], nameHit: false, items: [] };
    return { s, base, exp };
  });
  return { expansion, skills, rows, hasExpTerms: expTerms.size > 0, termTriggers };
}

export function searchSkills(query, { top = 5, roots = SKILL_ROOTS } = {}) {
  const q = String(query || "").trim();
  if (!q) return { query: q, scanned: 0, results: [], expansion: {}, likelyNoMatch: false };
  const { expansion, skills, rows, hasExpTerms } = scoreCorpus(q, roots);
  const scored = rows.map(({ s, base, exp }) => {
    if (base.score > 0 || !hasExpTerms) return { ...s, ...base };
    return { ...s, score: exp.score * EXPANSION_WEIGHT, coverage: exp.coverage * EXPANSION_WEIGHT, hits: exp.hits, nameHit: exp.nameHit };
  });
  const sorted = scored
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const results = sorted.slice(0, top);
  const topWindow = sorted.slice(0, 10);
  const likelyNoMatch =
    skillNoMatchHintOn() &&
    (!sorted.length || (sorted[0].score <= SKILL_WEAK_TOP1 && !topWindow.some((s) => s.nameHit || s.score > SKILL_WEAK_TOP1)));
  return { query: q, scanned: skills.length, results, expansion, likelyNoMatch };
}

/**
 * 武器库合并检索（list.mjs --weapons）专用的 skill 通道排序；--search 的 searchSkills 原样不动。
 * 排序分 = 原词分 + 扩词分 × 0.8（原实现里候选原词已命中 base>0 就丢掉扩词证据，这里叠上来，
 * 让「原词只是泛词碰到、扩词证据强」的候选在弱信号里能排到前面，例：音效 → video-shotcraft 的
 * sound / sfx 扩词命中）。为避免同一个概念被中英各算一遍，加一条**同概念折半**：
 *   - 扩词项的某个中文触发词已经在原词命中里（如原词命中「视频」→ 扩词 videos 也命中）
 *   - 且这一分是 description 命中（name 命中算身份证据，不折）
 * → 该扩词项按半分计（0.5）。例：「这段视频转场做高级点」video-shotcraft 的 videos 是「视频」
 * 的英文回声（1.15 + 0.4 = 1.55），不会压过 motion-designer 真命中 transition（1.6）。
 * likelyNoMatch 仍按原分（与 searchSkills 对同一查询同值）判定，并作为弱信号唯一候选的依据。
 * results 按 combined 分排序（top 默认 20，给调用方按配额再选）；每条带 baseScore / expansionScore /
 * expansionHits / discountedExpansionHits / legacyScore，hits 为原词 + 扩词合并去重。
 */
export function searchSkillsWeapons(query, { top = 20, roots = SKILL_ROOTS } = {}) {
  const q = String(query || "").trim();
  if (!q) return { query: q, scanned: 0, results: [], expansion: {}, likelyNoMatch: false };
  const { expansion, skills, rows, hasExpTerms, termTriggers } = scoreCorpus(q, roots);
  const legacyRows = rows.map(({ s, base, exp }) => {
    if (base.score > 0 || !hasExpTerms) return { ...s, ...base, legacyScore: base.score, legacyNameHit: base.nameHit };
    const sc = exp.score * EXPANSION_WEIGHT;
    return { ...s, score: sc, coverage: exp.coverage * EXPANSION_WEIGHT, hits: exp.hits, nameHit: exp.nameHit, legacyScore: sc, legacyNameHit: exp.nameHit };
  });
  const legacySorted = legacyRows.filter((s) => s.score > 0).sort((a, b) => b.score - a.score || a.name.localeCompare(b.name));
  const topWindow = legacySorted.slice(0, 10);
  const likelyNoMatch =
    skillNoMatchHintOn() &&
    (!legacySorted.length || (legacySorted[0].score <= SKILL_WEAK_TOP1 && !topWindow.some((s) => s.nameHit || s.score > SKILL_WEAK_TOP1)));
  // 某个扩词项的中文触发词是否已经在原词命中里：触发词本身命中，或它的某个 ≥2 字片段是原词命中（「短视频」的「视频」）
  const credited = (cn, baseHits) => baseHits.some((h) => h === cn || (h.length >= 2 && cn.includes(h)));
  const combined = rows.map(({ s, base, exp }) => {
    let full = 0;
    let half = 0;
    const discountedHits = [];
    for (const it of exp.items || []) {
      const dup = !it.name && (termTriggers.get(it.term) || []).some((cn) => credited(cn, base.hits));
      if (dup) {
        half += it.pts;
        discountedHits.push(it.term);
      } else {
        full += it.pts;
      }
    }
    const expBonus = exp.score - exp.coverage; // 单字微调（≤0.2），照旧计入
    const expansionScore = (full + half * 0.5 + expBonus) * EXPANSION_WEIGHT;
    const hits = [...base.hits];
    for (const h of exp.hits) if (!hits.includes(h)) hits.push(h);
    return {
      ...s,
      score: base.score + expansionScore,
      coverage: base.coverage + exp.coverage * EXPANSION_WEIGHT,
      hits,
      nameHit: base.nameHit || exp.nameHit,
      baseScore: base.score,
      expansionScore,
      expansionHits: exp.hits,
      discountedExpansionHits: discountedHits,
      expansionNameHit: exp.nameHit,
      legacyScore: base.score > 0 ? base.score : exp.score * EXPANSION_WEIGHT,
      legacyNameHit: base.score > 0 ? base.nameHit : exp.nameHit,
    };
  });
  const sorted = combined
    .filter((s) => s.score > 0)
    .sort((a, b) => b.score - a.score || b.legacyScore - a.legacyScore || a.name.localeCompare(b.name));
  return { query: q, scanned: skills.length, results: sorted.slice(0, top), expansion, likelyNoMatch };
}

/** 一行命中理由：列出命中的词项（最多 3 个）+ 命中在哪。 */
export function reasonLine(s) {
  const hits = s.hits.slice(0, 3).join(" / ");
  const where = s.hits.length && nameTokens(s.name).has(s.hits[0]) ? "name" : "description";
  return `${where} 命中：${hits}`;
}

/* ======================= P0-2 D：availability（能不能直接调） ======================= */
// 五值：available｜disabled-auto｜needs-key｜missing｜unknown。
//   - disabled-auto：frontmatter 作者关了自动调用（需宿主支持的显式调用方式，如用户自己输入 /<name> 触发）
//   - missing：SKILL.md 依赖的已知外部工具（探针：Transloadit / WorkIQ）本机没有
//   - needs-key：SKILL.md 点名的环境变量 key/token/secret 未设置（全设了才算 available）
//   - available：探测到依赖命令在 PATH 上，或点名要的环境变量都已设置
//   - unknown：查不到明确的 key / 依赖要求，不默认可用
// MCP 工具类型只在《能力卡契约》里预留，本轮不做第三源。
const DEP_PROBES = [
  {
    label: "Transloadit 账号 + CLI/MCP",
    test: (t) => /@transloadit\/(?:mcp-server|node)|TRANSLOADIT_KEY|TRANSLOADIT_SECRET/.test(t),
    bins: ["transloadit"],
    envs: ["TRANSLOADIT_KEY", "TRANSLOADIT_SECRET"],
  },
  {
    label: "WorkIQ CLI/MCP",
    test: (t) => /\bworkiq\b/i.test(t),
    bins: ["workiq"],
    envs: [],
  },
];
const KEY_ENV_RE = /\b[A-Z][A-Z0-9_]*(?:_API_KEY|_API_KEYS|_KEY|_TOKEN|_SECRET|_PASSWORD)\b/g;
const KEY_ENV_SKIP = new Set(["API_KEY", "API_KEYS", "KEY", "TOKEN", "SECRET", "PASSWORD", "ACCESS_TOKEN", "AUTH_TOKEN"]);
const envSet = (name) => !!(process.env[name] && String(process.env[name]).trim());
function hasBinary(cmd) {
  const dirs = String(process.env.PATH || "").split(path.delimiter).filter(Boolean);
  const exts = process.platform === "win32" ? String(process.env.PATHEXT || ".EXE;.CMD;.BAT;.COM").split(";") : [""];
  for (const dir of dirs) {
    for (const ext of exts) {
      try {
        if (fs.existsSync(path.join(dir, cmd + ext))) return true;
      } catch {
        /* 跳过不可读目录 */
      }
    }
  }
  return false;
}
function requiredKeyNames(text) {
  const names = new Set();
  for (const m of String(text || "").matchAll(KEY_ENV_RE)) {
    const n = m[0];
    if (/^(YOUR_|EXAMPLE|XXX)/.test(n)) continue;
    if (KEY_ENV_SKIP.has(n)) continue;
    names.add(n);
  }
  return [...names];
}
/** 给一条 skill 结果判 availability；返回 {availability, evidence}。 */
export function availabilityOf(skill) {
  if (skill.needsExplicit) {
    return { availability: "disabled-auto", evidence: "作者关了自动调用（SKILL.md frontmatter）" };
  }
  let text = "";
  try {
    text = readHead(skill.file, 65536);
  } catch {
    return { availability: "unknown", evidence: "读不到 SKILL.md" };
  }
  for (const p of DEP_PROBES) {
    if (!p.test(text)) continue;
    if (p.bins.every(hasBinary)) {
      return { availability: "available", evidence: `依赖 ${p.bins.join(" / ")} 在 PATH 上` };
    }
    if (p.envs.length && p.envs.every(envSet)) {
      return { availability: "unknown", evidence: `要 ${p.label}：环境变量已设但未检出 ${p.bins.join(" / ")} 命令，MCP 未确认` };
    }
    const envNote = p.envs.length ? `、${p.envs.join(" / ")} 未设` : "";
    return { availability: "missing", evidence: `SKILL.md 要 ${p.label}；本机无 ${p.bins.join(" / ")} 命令${envNote}` };
  }
  const keys = requiredKeyNames(text);
  if (keys.length) {
    const missing = keys.filter((k) => !envSet(k));
    const okKeys = keys.filter(envSet);
    if (missing.length) {
      return {
        availability: "needs-key",
        evidence: `SKILL.md 要环境变量 ${missing.join(" / ")}（未设置${okKeys.length ? `；${okKeys.join(" / ")} 已设` : ""}）`,
      };
    }
    return { availability: "available", evidence: `SKILL.md 要的环境变量 ${keys.join(" / ")} 已设置` };
  }
  return { availability: "unknown", evidence: "没查到明确的 key / 依赖要求，不能确认可直接调" };
}

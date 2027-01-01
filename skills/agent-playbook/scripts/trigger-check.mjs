#!/usr/bin/env node
/**
 * 触发配置检测（默认只读）：Skill 命中后，自查「本技能自己的触发配置」。
 *
 *   node <skill目录>/scripts/trigger-check.mjs [--file <全局指令文件>]... [--data <数据目录>] [--json]
 *   node <skill目录>/scripts/trigger-check.mjs --print-block
 *   node <skill目录>/scripts/trigger-check.mjs --refuse <全局指令文件> [--data <数据目录>] [--json]
 *
 * 查四件事：
 *   1) 全局指令文件里有没有带可见标记的常驻指令段（查内容，不查文件在不在）；
 *      状态：current（已配好）/ outdated（版本旧、缺结束行、内容被删或多段）/ unmarked（有文件没这段）/
 *            refused（用户拒绝过）/ missing（--file 指的文件不存在；或默认候选都没有、但 Claude 宿主在时
 *            给的「可新建」候选，kind=new，表示文件还没有、同意才新建）；
 *   2) skill 装在哪、数据目录在哪、在不在。
 *   3) 检索脚本 list.mjs 能不能跑、列不列得出共享手册。
 *   4) 写入落点提示：magpie 托管的文件会被同步覆盖，要改它的源文件。
 *
 * 默认只读：检测不改任何文件（写入 / 备份 / 回滚按 references/检测提示与面板.md「触发配置自检细则」、经用户确认后由 agent 做）。
 * 唯一例外是显式 --refuse <文件>：只往数据目录的 触发配置状态.md 追加一行拒绝记录（目录不存在会自动建）。
 * 退出码：检测正常一律 0（结果看输出，不是门禁）；参数错误 2；--refuse 写失败 1。
 *
 * 模块用法：list.mjs 每次检索会调用 detectTrigger() 做同一套只读检测（不含下面的检索脚本自检），
 * 只有结论是「需要提议」时才把提议带进检索输出（输出末尾一行 `[触发配置]` / JSON 的 trigger_config 字段）。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { spawnSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { CANONICAL_DATA_DIR, defaultDataDir, toPosix } from "./lib.mjs";

/** 常驻指令段的当前版本；改这段内容时 +1，检测据此识别旧版并提议升级。 */
export const CURRENT_VERSION = 28;

// 行首允许可选 BOM（U+FEFF）：magpie sync 会把源文件的 BOM 带到目标文件的块首——
// 当这段不在文件第一行时，BOM 就落在行首而不是文件开头，只剥文件开头那个 BOM 是不够的
// （实测：目标文件明明有 v4 段却被判「没有这段」，一直重复提议）。
export const BLOCK_START_RE = /^\uFEFF?[ \t>*-]*【agent-playbook 常驻指令 v(\d+) · 开始】/m;
export const BLOCK_END_RE = /^\uFEFF?[ \t>*-]*【agent-playbook 常驻指令 · 结束】/m;
const BLOCK_START_RE_G = new RegExp(BLOCK_START_RE.source, "gm");
const BLOCK_END_RE_G = new RegExp(BLOCK_END_RE.source, "gm");

/**
 * 判「已有同类旧规则」：认我们各版本常驻指令的特征句，避免误伤无关提及。
 * v3：「先理解需求，再跑 list.mjs」/「调 agent-playbook 跑」；
 * v4（2026-12-16 定稿）：开头那句 `agent-playbook（工作手册` + 特有的
 *   `list.mjs --search` 或「选了谁就这一轮真的用起来」——这三句任一条命中就判同类，
 *   升级时原地替换，不叠第二份。
 * v6/v7：`magpie tools` / `ToolSearch`；
 * v8（2026-12-17）：第 1 条改成「要交东西（…）之前先跑一次 list.mjs」——
 *   新句式「要交东西（」「通用同名 skill」「别凭有把握跳过」也是特征。
 * v9（2026-12-17）：第 1 条补 list.mjs 定位提示——
 *   新特征「list.mjs 不在 PATH」「scripts/list.mjs」。
 * v10（2026-12-20）：正文重写为 7 行（正文 4 条；预算：正文 ≤5 条 / ≤650 字符，含头尾 ≤820 字符）——
 *   新特征「agent-playbook-data」「没出弱信号提示」「--top 5」；旧 v10 措辞「没出「疑似没有对口」提示」保留识别。
 * v11（2026-12-22）：第 2 条路径括注收紧（把 ~/.claude 换成 ~/.codex / ~/.agents）+ 新增第 4 条
 *   「自己写、自己造之前先看有没有现成的工具 / skill / 模板」——新特征「自己写、自己造」「为什么不用现成的」；
 *   正文 624、含头尾 801（与 v10 基本持平）。
 * v12（2026-12-23）：第 4 条改成点名动作——手搓（自己写脚本 / 代码）前先查现成：
 *   `list.mjs --search` 扫已装 + find-skills 查可复用 SKILL，有对口停下问装不装，查无或一次性临时脚本才手搓；
 *   新特征「手搓」「find-skills」「查可复用 SKILL」；正文 667、含头尾 844（预算 ≤680 / ≤860）。
 * v13（2026-12-23）：第 3 条由「能力/范围变了或阶段交接时再查一次」改成「每个阶段开工都先查一遍武器库」
 *   （旧《AI剪辑》改版前写法恢复为全局规则：阶段变了 / 换手册 / 用新工具 / 自己连做时重跑 --weapons；
 *   上下文候选块只算发消息开头那次）；新特征「每个阶段开工都先查」；正文 757、含头尾 934（预算 ≤760 / ≤940）。
 * v14（2026-12-23）：第 3 条补「选了工具先读配套 SKILL、过升级配件（合适的装来用，不用写理由）」——把
 *   武器库工具块里的配套 SKILL / 升级配件绑到动作上（来自《AI剪辑》实做复盘：Remotion 的配套 skill 没读、
 *   升级配件整段跳过）；新特征「配套 SKILL」「升级配件」；正文 776、含头尾 953（预算 ≤780 / ≤960）。
 * v15（2026-12-25）：开头新增「先分问题 / 任务」——只是提问 / 讨论 / 要看法先直接回答（可只读核查）、
 *   不改文件 / 不跑会改状态的命令 / 不派活建任务、答完就停；明确要你做才动手，分不清按问题处理、先答再问；
 *   新特征「先分问题」「先答再问要不要做」；正文 868、含头尾 1046（预算 ≤900 / ≤1080）。
 * v16（2026-12-25）：新增第 5 条「编排触发」——活能拆成互不依赖的几块且并行明显省时间、要分给不同 bot、
 *   需人盯 worker 时用 Orca 编排（先读 `orca skills get orchestration`）；串行活、Claude Code 自己的子智能体
 *   能搞定的别套编排；新特征「编排触发」「Orca 编排」；正文 1000、含头尾 1179（预算 ≤1020 / ≤1200）。
 * v17（2026-12-26）：新增「语言」一条（原「语言补充」本机试用转正）——任务标题、子代理说明、命令说明、进度汇报
 *   一律用简体中文；代码、文件名、报错原文保持英文；正文里全英文的模型名 / 命令 / 技术标识首次出现时，用括号
 *   补一句中文说明或直译；新特征「报错原文保持英文」「括号补一句中文说明」；正文 1089、含头尾 1269（预算 ≤1120 / ≤1300）。
 * v18（2026-12-26）：新增「微方法」一条（原「微方法 · 本机试用」转正）——用户想找专业说法 / 重框需求时，
 *   从原话和现有材料找（可借相邻领域）能改变做法的术语，说清各自指什么，再用它们重述需求；用户想把任务或
 *   提示词做深（不是做大）时，补上专业做法、原始材料和可观察的验收依据；能用小样验证的就先做原型、按观察
 *   推荐，偏好留给用户；新特征「微方法」「重框需求」「可观察的验收依据」；正文 1220、含头尾 1401（预算 ≤1250 / ≤1430）。
 * v19（2026-12-26）：去宿主绑定（通用性 / 兼容性：不是人人都有 Orca，也不是人人都用 Claude Code）——list.mjs 路径
 *   改为 `<skill目录>` 占位 + 按宿主取三个全局安装目录（其它宿主或项目内安装按实际目录）；第 3 条候选块改条件句
 *   （上下文里已有【武器库候选】块才提）；第 4 条 find-skills 改「当前宿主可用时」；第 5 条编排改「宿主有的并行 /
 *   编排能力（子智能体；环境里有 Orca 就用 Orca 编排）」，分给不同 bot / 人盯 worker 改成别的 agent / 后台任务，
 *   补「没有并行能力就串行做、别为编排新装工具」；新特征「宿主有的并行」「其它宿主或项目内安装」「【武器库候选】块」；
 *   正文 1312、含头尾 1493（预算 ≤1350 / ≤1530）。
 * v20（2026-12-26）：删掉「agent-playbook（工作手册，没装就按 … 自动配置）」一行（现在装 SKILL 才写这段指令，
 *   没有「先读到指令再装」的场景）；5) 编排补回 Orca 的优先地位（v19 通用化时说淡了）：「环境里有 Orca 且要跨
 *   agent 协作或人盯后台任务时，优先用 Orca 编排」；行数 11（正文 9 条不变）；正文 1335、含头尾 1437（预算 ≤1360 / ≤1470）。
 *   SIMILAR_RE 不动：旧特征 `agent-playbook（工作手册` 保留，用来认旧版无标记指令。
 * v21（2026-12-28，能力测试回流）：两处补丁——①「先分问题 / 任务」条补「选型咨询（用什么工具 / 怎么选 / 哪家好）也算任务，先跑 list.mjs 查手册再答」（改前：选型咨询被归成「提问」→ 0 次 list.mjs、0 次读手册）；② 第 1) 条「同一轮读 SKILL.md / 手册」补成「同一轮按候选卡「去处」路径读 SKILL.md / 手册」（改前：线程读的是仓库源文件路径而不是安装位）。新特征「选型咨询」「去处」路径」；正文 1391、含头尾 1493（预算 ≤1400 / ≤1510，本轮上调 40）。
 * v22（2026-12-29，老板：以最新的项目定义 / 设计过一遍 + 压缩）：三处——
 *   ① 「先分问题 / 任务」条尾加「只做这次要的：用户 / 手册没要求的审查、评审、打分、调研不加；旧文档、旧决策只是参考，≠ 本次要求；做完即停。」
 *      （实战：AI 在项目目录翻出旧文档的规矩当成本次要求，自己加「合规 / 视觉导演评审」——都属于没被要求的审查）；
 *   ② 第 3) 条补「选武器必读它的卡（武器表「配套卡」列 → 「二、武器配套」同名卡；`--weapons` 的「卡原文：行号」照它读）」+ `--parent <手册id>`（全局维度：用武器 ⇒ 看配套）；
 *   ③ 全文压缩：路径括注 / 1) 2) 5) / 微方法 / 语言 收紧。新特征「只做这次要的」「做完即停」「配套卡」列「卡原文」；
 *   正文 1394、含头尾 1496（预算 ≤1400 / ≤1510 不变）。
 * v23（2026-12-29，全局规则 渐进披露整理，老板点头）：三处——
 *   ① 「微方法」降档 → SKILL.md（常驻指令每条消息都付，它是软方法不是触发规则；腾出 123 字）；
 *   ② 5) 编排触发 加「只交回结论的旁路活（独立评审 / 挑刺、外搜调研、扫库找线索）→ 交子智能体，不占主线」；
 *   ③ list.mjs 路径括注收紧（去掉 agent-playbook-data 一句）。新特征「旁路活」「只交回结论」；
 *   行数 10、正文 8 条（≤9）、正文 1307、含头尾 1408（预算 ≤1400 / ≤1510）；
 * v24（2026-12-30，老板「都听你的」）：语言条尾加「每步 / 每阶段对用户汇报开头用中文组件名（如〔② 找手册〕，对照见 references/组件表.md）」；新特征「中文组件名」；三处同步 + smoke 断言；正文 / 含头尾见 smoke 实跑。
 * v25（2026-12-31，老板「可以」）：第 3 条补中途触发——「或中途新增一类要交的东西时（图、文案、视频、音频、PPT、网页、调研…；顺手做、自己做也算）」；
 *   起因：本地推对话里做商品头图没查《视觉设计》（把做图当顺手活）。为腾字数微压语言 / 1) / 2) / 3) / 5) 几条（语义不变）；新特征「中途新增」。三处同步 + smoke 断言；正文 / 含头尾见 smoke 实跑。
 * v26（2026-12-31）：按创意、耗时与交接成本判断分工，区分工程内依赖和全局安装。
 * v27（2026-12-31）：主动编排，使用现有能力，移除指定工具优先级。
 * v28（2026-12-31，老板拍板「减重 + 细节下沉 SKILL」）：原 1) 2) 删（下沉 SKILL.md / 检索与选用.md）、
 *   原 3) 压成提醒句「1) 每个阶段开工」、原 4) 压成「2) 手搓」、原 5) 留「3) 主动编排」；触发句改成先读
 *   agent-playbook 的 SKILL.md（按里面的流程做），选型咨询也算任务、先查手册再答；新特征「先读 agent-playbook 的 SKILL.md」
 *   「按里面的流程做」「发消息开头的【武器库候选】块只算那次」「宿主可用 find-skills」「细则见 SKILL.md」；
 *   行数 8、正文 6 条、正文 1021、含头尾 1120（预算 ≤1100 / ≤1200，收紧 300 / 310）；SIMILAR_RE 不改（旧特征仍能认旧版）。
 */
const SIMILAR_RE =
  /先理解需求[，,]?\s*再跑\s*`?list\.mjs|先理解需求后\s*直接调用\s*agent-playbook|调\s*agent-playbook\s*跑|agent-playbook（工作手册|list\.mjs\s+--search|选了谁就这一轮真的用起来|disable-model-invocation|magpie\s+tools|ToolSearch|要交东西[（(]|通用同名\s*skill|别凭「有把握」跳过|list\.mjs\s*不在\s*PATH|scripts\/list\.mjs|agent-playbook-data|没出「疑似没有对口」提示|没出弱信号提示|--top\s*5|自己写、自己造|为什么不用现成的|手搓|find-skills|查可复用\s*SKILL|每个阶段开工都先查|配套\s*SKILL|升级配件|先分问题|先答再问要不要做|主动编排|编排触发|Orca\s*编排|报错原文保持英文|括号补一句中文说明|微方法|重框需求|可观察的验收依据|宿主有的并行|其它宿主或项目内安装|【武器库候选】块|选型咨询|去处」路径|只做这次要的|做完即停|配套卡」列|卡原文|旁路活|只交回结论/;

export const BLOCK = [
  "【agent-playbook 常驻指令 v28 · 开始】（由 Agent Playbook 写入；不用时把本行到结束行整段删掉）",
  "先分问题 / 任务：只是提问、讨论、要看法 → 先直接回答（可只读核查），不改文件、不跑会改状态的命令、不派活或建任务，答完就停；选型咨询（用什么工具 / 怎么选 / 哪家好）也算任务，先查手册再答；明确要你做才动手；分不清按问题处理，先答再问要不要做。只做这次要的：用户 / 手册没要求的审查、评审、打分、调研不加；旧文档、旧决策只是参考，≠ 本次要求；做完即停。",
  "语言：任务标题、子代理说明、命令说明、进度汇报一律简体中文；代码、文件名、报错原文保持英文；全英文的模型名 / 命令 / 技术标识首次出现时，括号补一句中文说明或直译；每步 / 每阶段汇报开头用中文组件名（如〔② 找手册〕，见 references/组件表.md）。",
  "要做多步任务、选型咨询，或要交东西前，或中途新增一类要交的东西时（图、文案、视频、音频、PPT、网页、调研…；顺手做、自己做也算），先读 agent-playbook 的 SKILL.md（宿主有 Skill 工具就调它；<skill目录> 常见 ~/.claude、~/.codex、~/.agents 的 skills/agent-playbook，其它宿主或项目内安装按实际目录），按里面的流程做——第一步查手册 / 已装 skill，别凭「有把握」跳过；纯闲聊不用查。",
  "1) 每个阶段开工都先查一遍武器库（阶段变了 / 换手册 / 换工具 / 连做）：重跑 `list.mjs --weapons \"<这一阶段的任务>\" --parent <手册id>`（发消息开头的【武器库候选】块只算那次）。选武器必读它的卡（配套 SKILL 先读、升级配件逐项过：工程内免费小依赖可装并报备，全局安装、大下载或花钱先问）。细则见 SKILL.md。",
  "2) 手搓（自己写脚本 / 代码）前先查现成：`list.mjs --search` 扫已装，宿主可用 find-skills 时再查可装 SKILL；有对口停下问用户装不装，查无 / 一次性临时脚本才手搓并说明原因（细则见 SKILL.md）。",
  "3) 主动编排：积极使用子代理（子智能体），合理拆分和编排任务。根据任务特点、创意需求、时间和资源成本自主决定分工。可独立的任务尽量并行，多方向创作可独立探索，有依赖的任务按顺序推进。分工时交代目标、边界和交付物，主代理同步推进其他工作，负责整体方向、协调与成果整合。充分利用当前环境已有的能力，不支持子代理时自行完成。",
  "【agent-playbook 常驻指令 · 结束】",
].join("\n");

const STATE_FILE = "触发配置状态.md";
const REFUSE_RE = /^-\s*拒绝[:：]\s*(.+)$/;

/** 展开 ~（供 detectTrigger / --refuse 共用）。 */
function expandHome(input, home) {
  const raw = String(input).trim().replace(/^["']|["']$/g, "");
  if (raw === "~") return home;
  if (raw.startsWith("~/") || raw.startsWith("~\\")) return path.join(home, raw.slice(2));
  return raw;
}

function normPath(p, home) {
  const abs = toPosix(path.resolve(expandHome(p, home)));
  return process.platform === "win32" ? abs.toLowerCase() : abs;
}

function entryExists(p) {
  try {
    fs.lstatSync(p);
    return true;
  } catch {
    return false;
  }
}

function dirExists(p) {
  try {
    return fs.statSync(p).isDirectory();
  } catch {
    return false;
  }
}

/** 解析状态文件里的拒绝记录，返回归一化路径集合。优先剥尾部「（vN，日期）」，路径本身带括号也能匹配。 */
function parseRefusalPaths(raw, home) {
  const out = new Set();
  for (const line of String(raw).replace(/^\uFEFF/, "").split(/\r?\n/)) {
    const m = line.match(REFUSE_RE);
    if (!m) continue;
    let value = m[1].trim();
    const tail = value.match(/^(.*?)[（(]\s*v\d+[，,][^（）()]*[）)]\s*$/);
    if (tail) value = tail[1].trim();
    else {
      // 旧记录 / 其他备注：路径取到第一个全角「（」前（半角括号可能是路径本身的一部分）
      const p = value.match(/^(.*?)（/);
      value = (p ? p[1] : value).trim();
    }
    if (value) out.add(normPath(value, home));
  }
  return out;
}

/**
 * 只读检测（不 spawn 任何东西、不写文件）。
 * @param {{ skillDir?: string, dataDir?: string, home?: string, files?: string[] }} opts
 * @returns {{ skillDir: string, dataDir: string, dataDirExists: boolean, currentVersion: string, stateFile: string,
 *            files: object[], verdict: "propose"|"no-target"|"ok"|"nothing-to-check", proposal: string }}
 */
export function detectTrigger(opts = {}) {
  const home = opts.home || os.homedir();
  const skillDir = path.resolve(opts.skillDir || path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));

  const expand = (p) => expandHome(p, home);

  const dataDir = opts.dataDir ? path.resolve(expand(opts.dataDir)) : defaultDataDir(skillDir) || CANONICAL_DATA_DIR;
  const dataDirExists = (() => {
    try {
      return fs.statSync(dataDir).isDirectory();
    } catch {
      return false;
    }
  })();

  const norm = (p) => normPath(p, home);

  /** 读状态文件里的「拒绝」记录，返回归一化路径集合。 */
  function readRefusals() {
    const file = path.join(dataDir, STATE_FILE);
    let raw = "";
    try {
      raw = fs.readFileSync(file, "utf8");
    } catch {
      return new Set();
    }
    return parseRefusalPaths(raw, home);
  }

  const refused = readRefusals();

  const fileState = (file, allowNew = false) => {
    const resolved = path.resolve(expand(file));
    // 拒绝判断放在存在性判断之前：用户拒绝过「新建 ~/.claude/CLAUDE.md」后文件仍不存在，也照样认得拒绝。
    if (refused.has(norm(resolved))) {
      return { path: resolved, state: "refused", note: "用户拒绝过，不再提议（想恢复：删掉状态文件里那一行）" };
    }
    let stat = null;
    try {
      stat = fs.statSync(resolved);
    } catch {
      if (allowNew) {
        return { path: resolved, state: "missing", kind: "new", newFile: true, note: "同意才新建，只写常驻指令这一段" };
      }
      return { path: resolved, state: "missing", note: "文件不存在——不硬造，落点让用户确认" };
    }
    if (!stat.isFile()) {
      return { path: resolved, state: "missing", note: "不是普通文件（目录？）——换一个全局指令文件" };
    }
    let text = "";
    try {
      text = fs.readFileSync(resolved, "utf8").replace(/^\uFEFF/, "");
    } catch (err) {
      return { path: resolved, state: "missing", note: `读不出来：${(err && err.message) || err}` };
    }
    const begins = [...text.matchAll(BLOCK_START_RE_G)];
    const similar = SIMILAR_RE.test(text);
    const magpieManaged = /magpie:begin/.test(text);
    if (!begins.length) {
      return { path: resolved, state: "unmarked", similar, magpieManaged, note: similar ? "已有同类规则但没标记" : undefined };
    }
    if (begins.length > 1) {
      return {
        path: resolved,
        state: "outdated",
        kind: "merge",
        count: begins.length,
        version: Number(begins[0][1]),
        similar,
        magpieManaged,
        note: `出现 ${begins.length} 段常驻指令标记，应该只有一段`,
      };
    }
    const begin = begins[0];
    const after = text.slice(begin.index);
    const end = after.match(BLOCK_END_RE_G);
    if (!end) {
      return { path: resolved, state: "outdated", kind: "repair", version: Number(begin[1]), similar, magpieManaged, note: "有开始行但缺结束行，段落不完整" };
    }
    const section = after.slice(begin[0].length, end.index);
    if (!/list\.mjs/.test(section) || section.replace(/\s/g, "").length < 20) {
      return { path: resolved, state: "outdated", kind: "repair", version: Number(begin[1]), similar, magpieManaged, note: "标记还在，但段落内容被删 / 不完整" };
    }
    const v = Number(begin[1]);
    if (v > CURRENT_VERSION) {
      return { path: resolved, state: "current", similar, magpieManaged, note: `标记版本 v${v} 比本技能（v${CURRENT_VERSION}）新，不动它` };
    }
    if (v === CURRENT_VERSION) return { path: resolved, state: "current", similar, magpieManaged };
    return { path: resolved, state: "outdated", kind: "upgrade", version: v, similar, magpieManaged, note: `当前是 v${v}，技能里是 v${CURRENT_VERSION}` };
  };

  let candidates;
  let allowNew = false;
  let claudeDirExists = false;
  if (opts.files && opts.files.length) {
    candidates = opts.files.filter(Boolean).map((f) => path.resolve(expand(f)));
  } else {
    const defaults = [
      path.join(home, ".claude", "CLAUDE.md"),
      path.join(home, ".codex", "AGENTS.md"),
      path.join(home, ".config", "magpie", "library", "instructions.md"),
    ];
    candidates = defaults.filter((f) => fs.existsSync(f));
    // 三处默认落点都不存在、但 Claude Code 宿主在（~/.claude 目录或 ~/.claude.json 存在）→
    // 目标定为新建 ~/.claude/CLAUDE.md、只写常驻指令这一段。宿主都不在才保持静默。
    // 目标路径上已有条目（目录 / 断软链等）时不提议新建，免得把已有东西当成「没有」。
    const claudeMd = path.join(home, ".claude", "CLAUDE.md");
    claudeDirExists = dirExists(path.join(home, ".claude"));
    if (!candidates.length && (claudeDirExists || entryExists(path.join(home, ".claude.json"))) && !entryExists(claudeMd)) {
      candidates = [claudeMd];
      allowNew = true;
    }
  }

  const files = candidates.map((f) => fileState(f, allowNew));

  const bySource = (f) => /magpie[\\/]library[\\/]instructions\.md$/i.test(f.path);
  const hasSource = files.some(bySource);

  // 选写入落点：magpie 源文件优先（它会同步到各 agent），其次本 agent 的全局指令；
  // 被 magpie 托管但不是源的文件不直接写（有源文件在就只看源文件的状态，免得刚同步好又假警报）。
  const isNewFile = (f) => f.state === "missing" && f.kind === "new";
  const actionable = files.filter((f) => {
    if (f.state !== "outdated" && f.state !== "unmarked" && !isNewFile(f)) return false;
    if (hasSource && f.magpieManaged && !bySource(f)) return false;
    return true;
  });

  const target =
    actionable.find((f) => f.state === "outdated" && bySource(f)) ||
    actionable.find((f) => f.state === "outdated" && !f.magpieManaged) ||
    actionable.find((f) => f.state === "unmarked" && bySource(f)) ||
    actionable.find((f) => f.state === "unmarked" && !f.magpieManaged) ||
    // 只剩被 magpie 托管、又找不到源文件可写：提议时说明要写它的 Instructions 源文件
    actionable.find((f) => f.state === "outdated") ||
    actionable.find((f) => f.state === "unmarked") ||
    actionable.find((f) => isNewFile(f)) ||
    null;

  let proposal = "";
  if (target) {
    const where = target.path;
    const backup = `改前会先备份 ${where}，可回退。`;
    if (target.kind === "new") {
      const dirNote = claudeDirExists ? "" : "（~/.claude 目录也还没有，写的时候会一并新建）";
      proposal = `你在用 Claude Code，但全局指令文件 ${where} 还没有${dirNote}。要不要我新建这个文件，只写一段带标记的「开工先查手册」常驻指令？同意才写；不想要时把这段删掉或整个文件删掉即可。`;
    } else if (target.state === "outdated" && target.kind === "merge") {
      proposal = `文件里出现了 ${target.count} 段常驻指令标记，要不要我合并成一段（内容不变）？${backup}`;
    } else if (target.state === "outdated" && target.kind === "repair") {
      proposal = `文件里那段常驻指令不完整（缺结束行或内容被删），要不要我补回完整版？${backup}`;
    } else if (target.state === "outdated") {
      proposal = `全局指令里的常驻指令还是 v${target.version}（技能里是 ${CURRENT_VERSION}），要不要我原地升级（只换那段，其余内容不动）？${backup}`;
    } else {
      const parts = [];
      if (target.similar) parts.push("检测到你已有同类规则（没标记），我会把那段原地替换成带标记的规范段，只动那部分，不碰文件里其他内容。");
      else parts.push("文件里现在没有这段——我会把它置顶插入（放在文件最前面），原有内容原样不动。");
      if (target.magpieManaged && !bySource(target)) parts.push("这个文件由 magpie 托管，我会把规则加进它的 Instructions 源文件再同步，避免被覆盖。");
      proposal = `要不要我把一段带标记的「开工先查手册」常驻指令加进 ${where}？写入前先备份原文件，随时可整段删掉回退。${parts.join("")}`;
    }
  }

  const verdict = target
    ? "propose"
    : actionable.length > 0
      ? "no-target"
      : files.some((f) => f.state === "current") || files.some((f) => f.state === "refused")
        ? "ok"
        : "nothing-to-check";

  return {
    skillDir,
    dataDir,
    dataDirExists,
    currentVersion: `v${CURRENT_VERSION}`,
    stateFile: path.join(dataDir, STATE_FILE),
    files,
    verdict,
    proposal,
    target: target ? target.path : "",
    newFile: Boolean(target && target.kind === "new"),
    refuseCommand: target
      ? `node "${toPosix(path.join(skillDir, "scripts", "trigger-check.mjs"))}" --refuse "${toPosix(target.path)}" --data "${toPosix(dataDir)}"`
      : "",
  };
}

/**
 * 记一条拒绝（--refuse 用）：只写数据目录的 触发配置状态.md（目录不存在会自动建），幂等；已记过不重复写。
 * @param {{ skillDir?: string, dataDir?: string, home?: string, file: string }} opts
 */
export function recordRefusal(opts = {}) {
  const home = opts.home || os.homedir();
  const skillDir = path.resolve(opts.skillDir || path.resolve(path.dirname(fileURLToPath(import.meta.url)), ".."));
  const dataDir = opts.dataDir ? path.resolve(expandHome(opts.dataDir, home)) : defaultDataDir(skillDir) || CANONICAL_DATA_DIR;
  if (!opts.file || !String(opts.file).trim()) throw new Error("--refuse 需要 <全局指令文件> 路径");
  const file = path.resolve(expandHome(opts.file, home));
  const stateFile = path.join(dataDir, STATE_FILE);

  let raw = "";
  let existed = false;
  try {
    raw = fs.readFileSync(stateFile, "utf8");
    existed = true;
  } catch {
    /* 状态文件或数据目录还不存在：下面会建 */
  }
  if (parseRefusalPaths(raw, home).has(normPath(file, home))) {
    return { file, stateFile, dataDir, dataDirCreated: false, already: true };
  }

  const dataDirCreated = !dirExists(dataDir);
  fs.mkdirSync(dataDir, { recursive: true });
  const d = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  const day = `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
  const line = `- 拒绝：${file}（v${CURRENT_VERSION}，${day}）`;
  const prefix = existed && raw.length > 0 && !/[\r\n]$/.test(raw) ? "\n" : "";
  fs.appendFileSync(stateFile, prefix + line + "\n", "utf8");
  return { file, stateFile, dataDir, dataDirCreated, already: false };
}

/** CLI：检测 + 检索脚本自检 + 人读 / JSON 输出。 */
function main() {
  const home = os.homedir();
  const args = process.argv.slice(2);
  const opt = { files: [], data: "", json: false, printBlock: false, refuse: null };
  const usage = () =>
    "用法：node <skill目录>/scripts/trigger-check.mjs [--file <全局指令文件>]... [--data <数据目录>] [--json] [--print-block]\n" +
    "      检测默认只读；记拒绝：node <skill目录>/scripts/trigger-check.mjs --refuse <全局指令文件> [--data <数据目录>] [--json]";
  const needValue = (i, name) => {
    const v = args[i + 1];
    if (v === undefined || v.startsWith("--")) {
      console.error(`${name} 缺值。${usage()}`);
      process.exit(2);
    }
    return v;
  };
  for (let i = 0; i < args.length; i++) {
    const a = args[i];
    if (a === "--file") opt.files.push(needValue(i++, "--file"));
    else if (a === "--data") opt.data = needValue(i++, "--data");
    else if (a === "--json") opt.json = true;
    else if (a === "--print-block") opt.printBlock = true;
    else if (a === "--refuse") opt.refuse = needValue(i++, "--refuse");
    else if (a === "--help" || a === "-h") {
      console.log(usage());
      process.exit(0);
    } else {
      console.error(`未知参数：${a}。${usage()}`);
      process.exit(2);
    }
  }

  if (opt.refuse !== null) {
    if (opt.printBlock) {
      console.error(`--refuse 不能和 --print-block 一起用。${usage()}`);
      process.exit(2);
    }
    try {
      const rr = recordRefusal({ home, dataDir: opt.data || undefined, file: opt.refuse });
      if (opt.json) {
        console.log(JSON.stringify({ verdict: "refused", already: rr.already, file: rr.file, stateFile: rr.stateFile, dataDir: rr.dataDir, dataDirCreated: rr.dataDirCreated }, null, 2));
      } else if (rr.already) {
        console.log(`已经记过拒绝：${rr.file}（不再提议；想恢复就删掉 ${rr.stateFile} 里那一行）`);
      } else {
        console.log(`已记下拒绝：${rr.file}（之后不再提议；想恢复就删掉 ${rr.stateFile} 里那一行）`);
      }
      process.exit(0);
    } catch (err) {
      console.error(`记拒绝失败：${(err && err.message) || err}`);
      process.exit(1);
    }
  }

  if (opt.printBlock) {
    console.log(BLOCK);
    process.exit(0);
  }

  const r = detectTrigger({
    home,
    dataDir: opt.data || undefined,
    files: opt.files.length ? opt.files : undefined,
  });

  // 检索脚本能不能跑：用当前目录跑一次 list.mjs --catalog；退出 0 且列得出共享手册（ai-editing）才算「能跑」
  const listScript = path.join(r.skillDir, "scripts", "list.mjs");
  let search = { ok: false, code: null, error: "" };
  if (!fs.existsSync(listScript)) {
    search.error = "找不到 scripts/list.mjs（安装不完整？）";
  } else {
    const p = spawnSync(process.execPath, [listScript, "--catalog"], {
      cwd: process.cwd(),
      encoding: "utf8",
      timeout: 20000,
      // 固定指向本技能的共享库：项目自带 manuals/ 时 list.mjs 按设计不挂共享库，不固定会误报「安装坏了」
      env: { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1", AGENT_PLAYBOOK_LIBRARY: path.join(r.skillDir, "library") },
    });
    const out = String(p.stdout || "");
    if (p.status === null) {
      search = { ok: false, code: null, error: `超时或启动失败：${(p.error && p.error.message) || "list.mjs 没跑完"}` };
    } else if (p.status !== 0) {
      search = { ok: false, code: p.status, error: `${p.stderr || p.error || ""}`.split(/\r?\n/).find(Boolean) || "" };
    } else if (!/ai-editing/.test(out)) {
      search = { ok: false, code: 0, error: "list.mjs 能启动但列不出共享手册（library 缺失或安装不完整）" };
    } else {
      search = { ok: true, code: 0, error: "" };
    }
  }

  const result = {
    skillDir: r.skillDir,
    dataDir: r.dataDir,
    dataDirExists: r.dataDirExists,
    search,
    currentVersion: r.currentVersion,
    stateFile: r.stateFile,
    files: r.files,
    verdict: r.verdict,
    proposal: r.proposal,
    target: r.target,
    newFile: r.newFile,
    refuseCommand: r.refuseCommand,
  };

  if (opt.json) {
    console.log(JSON.stringify(result, null, 2));
    process.exit(0);
  }

  const stateText = {
    current: "已配好",
    outdated: "版本旧 / 不完整",
    unmarked: "没有这段",
    refused: "用户拒绝过，不再问",
    missing: "文件不存在或不是文件",
  };
  console.log("Agent Playbook · 触发配置检测（只读）");
  console.log(`skill：${r.skillDir}`);
  console.log(`数据目录：${r.dataDir}（${r.dataDirExists ? "存在" : "不存在"}；拒绝记录写在 ${STATE_FILE}）`);
  console.log(`检索脚本：${search.ok ? "能跑（list.mjs --catalog 退出 0，共享手册列得出）" : `跑不起来${search.code !== null && search.code !== 0 ? `（退出 ${search.code}）` : ""}${search.error ? `：${search.error}` : ""}`}`);
  console.log(`常驻指令当前版：v${CURRENT_VERSION}`);
  if (!r.files.length) {
    console.log("全局指令文件：没找到（常见落点：~/.claude/CLAUDE.md、~/.codex/AGENTS.md、magpie 的 Library › Instructions；其他平台用 --file 指定）");
  } else {
    console.log("全局指令文件：");
    for (const f of r.files) {
      const hints = [f.magpieManaged ? "由 magpie 托管，直接改会被 sync 覆盖，改源文件" : "", f.note || ""].filter(Boolean);
      const label = f.kind === "new" ? "文件还没有（可新建）" : stateText[f.state] || f.state;
      console.log(`  - ${f.path}：${label}${hints.length ? `（${hints.join("；")}）` : ""}`);
    }
  }
  console.log(
    `结论：${
      r.verdict === "propose"
        ? "需要提议"
        : r.verdict === "no-target"
          ? "有缺口，但找不到可直接写入的落点（见上面备注，问用户确认）"
          : r.verdict === "ok"
            ? "已配好或已拒绝，静默"
            : "没有可查的全局指令文件，不提议"
    }`,
  );
  if (r.proposal) console.log(`提议：${r.proposal}`);
  process.exit(0);
}

const isMain = process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url);
if (isMain) main();
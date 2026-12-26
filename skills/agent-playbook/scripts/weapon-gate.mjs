#!/usr/bin/env node
/**
 * 武器库闸 · Claude Code hook 入口（可选，opt-in；由 hook-manager.mjs 装进 ~/.claude/settings.json 的 UserPromptSubmit + Stop 两个事件）。
 *
 * UserPromptSubmit —— 每条用户消息：stdin 读 Claude Code 传来的 JSON（只走 stdin，不拼命令行）→ 从 prompt 里取「这条消息要干的活」→
 * 调 list.mjs --weapons "<任务句>" --json → 拼一个 ≤ ~3KB 的紧凑候选块写到 stdout（退出 0 的纯文本会进上下文）。
 * 任务消息无论有没有候选都会注入：有候选时照旧列候选 + 末尾附【手搓前 · 先扫现成能力】（通用全量自查，不点名具体工具）；
 * 两边都 0 候选时不再静默，只输出 0 候选说明 + 这段自查（提醒别急着手搓）。
 *
 * 武器库选择器（第二批 · 武器卡通道）：list.mjs --weapons 返回 weapon 候选时，脚本按打分自动选一张武器卡
 *   （不采用可以改选，回执写一句为什么）——块第一行改「【武器库选择器 · 已自动选】…（打分）」，依次列
 *   备选 ≤2、换线先问用户的候选，再走原候选块。只推荐不硬拦；弱信号不自动选；ask_user（换线先问）不自动选；
 *   covered 定位同题有 core 时不抢强位（改选 core）；非任务轮不自动选。没有武器卡命中时块保持原样。
 *   选择日志：logs/weapon-selection.jsonl（与 list-log 同目录；AGENT_PLAYBOOK_LOG_PATH 改目录时同目录）——
 *   注入时一条（query_hash / 分词 / 武器候选 id 与分数 / 自动选结果）+ Stop 时一条（strong / did_work / receipt / blocked）；
 *   不存原话。`node scripts/weapon-gate.mjs --log-tail [N]` 看最近 N 条（默认 20）。写失败不影响 hook（fail-open）；AP_NO_SELECTION_LOG=1 关日志。
 *
 * 取任务句（保守）：Orca 的 user prompt 常是「上下文块 + 真消息」用空行拼起来的
 * （SOUL / MEMORY / 话题 / skills 变更提示、[Orca: …] 块……）。只认结构清楚的两处：
 *   ① 邮件段（──── From: … ──── 的 Subject: + 正文），取最后一段；
 *   ② 一串认得出的上下文块之后的「末尾真消息」。
 * 认不准的（块解析不顺、自由正文块后面没有别的块可当边界）→ 静默不猜（错位注入比不注入更伤）。
 * 整段不是用户任务的：斜杠命令展开（锚定开头）、压缩续写、<task-notification>、纯图片、技能正文注入、续写提示 → 静默。
 *
 * 强候选的口径（2026-12-21 批 2 · B10 v2，回放 + 中文任务样本数据见 _维护/2026-12-21-310批2-B10回放数据表.md）：
 *   手册：只认 top1 且词法强命中、不是弱信号。
 *   skill：既有过滤（弱 / 需显式触发 / disabled-auto / missing / needs-key 不上强位，unknown 保留强资格）之外，
 *     只认 --weapons 返回的 skill 候选第 1 名，且满足两条证据之一：
 *     (a) 名称证据——剥掉通用名实词（dbs / cursor / skill / ai / check …）后的独特名实词全部命中 hits；
 *     (b) 描述证据——描述原词命中（hits 去掉 name 词与扩词）在查询里拼出的连续块（去首尾虚词后 ≥2 字）
 *         覆盖查询内容字符 ≥ 1/3，且至少一块核心 ≥3 字（任务原词组）或 ≥2 块各 ≥2 字（多个独立实词）。
 *     自指让位——手册已有强候选、要占 skill 强位的是 agent-playbook 自己 → 让位（仍列其他候选）。
 *   非任务轮：Orca 的 (status) 邮件（回执 / 状态同步）不是要干的活 → 这条消息整体不出强候选（候选照列）。
 *
 * Stop 回执门（同一脚本，Claude Code Stop 事件；hook-manager 一起装）：
 *   UserPromptSubmit 注入候选块（且块里有强候选）时，在数据目录 hook-state/ 记一条最小标记
 *   （sha256(session_id) 前 20 位为文件名，内容只有 v / at / strong 三字段——不存原话、不存任务词）；
 *   每条新的用户消息先清掉上一条标记。Stop 时若本轮有标记、转录显示这轮动过手（改文件 / 跑命令 / 技能 / 联网 / MCP 工具）、
 *   最后一条回复里又没有回执（「用了什么、影响了哪个决定」/「无对口」/「配套 SKILL / 升级配件」/「读了 SKILL.md / 手册」）
 *   → 输出 {"decision":"block","reason":…} 拦一次（stop_hook_active / 同一轮只拦一次 / 12 小时过期 / 转录读不了都放行）。
 *   其余情况静默放行；kill 开关 AP_NO_STOP_GATE=1。
 *
 * 不做的事：不存原话、不开 --log、不改任何项目文件；只读、只打印（只写上面那个最小标记文件 + 选择日志）。
 * fail-open：任何异常 / 超时 / 解析失败 → 静默 exit 0 无输出；绝不 exit 2、绝不 block。任务消息 0 候选仍会出这段自查（非任务轮 / 闲聊 / 斜杠命令照旧静默）。
 * 跳过：斜杠命令；带 agent_id / agent_type 的非主对话事件；空消息；纯确认 / 闲聊（要含交付意图词或够长才注入）。
 * 例外：明确的放行确认（继续 / 下一步 / 开始等）不查 list.mjs，改出一小块【手册提醒 · 阶段确认】——
 *   手册「每阶段停下汇报」后用户回一句「继续」正是阶段交接点，提醒换阶段 / 换手册 / 用新工具前重跑 --weapons。
 *   感谢 / 寒暄（好的谢谢、你好）仍静默。
 * kill 开关：AP_NO_WEAPON_HOOK=1 → 直接静默退出。
 */
import fs from "node:fs";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { tokenize } from "./tokenize.mjs";
import { defaultDataDir, CANONICAL_DATA_DIR, CAPABILITY_HINT } from "./lib.mjs";

const EXIT_SILENT = () => process.exit(0);
const SCRIPT_DIR = path.dirname(fileURLToPath(import.meta.url));
const SKILL_DIR = path.resolve(SCRIPT_DIR, "..");
const LIST_SCRIPT = path.join(SCRIPT_DIR, "list.mjs");
const MAX_BYTES = 3072;
const LIST_TIMEOUT_MS = 3000;
const TASK_MAX_CHARS = 400;
const LEN_THRESHOLD = 20;

// 硬兜底：万一 stdin 迟迟不关 / 子进程卡住，最晚 ~4.3 秒静默退出（hook 的 timeout 是 5 秒）
const hardStop = setTimeout(EXIT_SILENT, 4300);
hardStop.unref();
process.on("uncaughtException", EXIT_SILENT);
process.on("unhandledRejection", EXIT_SILENT);

// 交付意图词：消息够短时，含这些词才查武器库（纯闲聊 / 纯确认不查）
const DELIVERY_INTENT_RE =
  /写|改|润色|翻译|总结|整理|制作|生成|出图|生图|剪|拍|设计|调研|核实|查证|分析|评估|方案|报告|文案|口播|脚本|字幕|配音|音效|配乐|海报|封面|标题|提示词|手册|周报|PPT|幻灯片|表格|清单|代码|网站|网页|视频|动画|分镜|拆解|拉片|复盘|排版|邮件|文章|稿子|计划|规划|对比|推荐|检查|校对|审稿|提炼|起个|取个|命名|提交|发布|输出|做成|一份|一篇|一条|做个|写个|重做|重出|重生|组图/;
// 阶段确认（继续 / 下一步 / 开始）：不是新任务，但常出现在「手册要求每阶段停下汇报、用户放行」的节点。
// 不查 list.mjs（没有任务词可查），改出一小块【手册提醒 · 阶段确认】：要换阶段 / 换手册 / 用新工具就先重跑 --weapons。
// 与 ACK_RE 分开：感谢 / 寒暄（好的谢谢、你好）仍静默；只有明确放行继续的才提醒。
const CONTINUE_RE =
  /^(?:继续(?:吧|干|做|啊|呀)?|下一步(?:吧|干|做)?|开始吧?|开工吧?|动手吧?|接着(?:做|来|干)|可以继续|那就继续|那就开始|go|好的?[，, ]?(?:继续|开始|下一步|开工)|行[，, ]?(?:继续|开始|下一步|开工)|可以[，, ]?(?:继续|开始|下一步|开工)|yes[，, ]?(?:继续|开始))[\s!！。.~～,，?？、:：]*$/i;
// 纯确认 / 寒暄
const ACK_RE =
  /^(好的?|好嘞|好滴|嗯+|哦+|噢|谢谢|谢了|多谢|收到|明白|了解|可以|行|继续|下一步|开始吧?|开工|辛苦了?|ok|okay|thanks?|thank you|thx|hi|hello|hey|你好|您好|在吗|在不在|对|是的?|是啊|没错|没问题|go|yes|no|好的谢谢|可以继续|继续吧|行吧)[\s!！。.~～,，?？、:：]*$/i;

// ── 取任务句（保守）───────────────────────────────────────────────────────────
// 上下文块块头（Orca / Claude Code 拼 prompt 时插的样板）；块与块之间空行隔开。
const RE_BLOCK_SOUL = /^\[Your SOUL\.md was updated; /;
const RE_BLOCK_MEM_NOW =
  /^\[Your MEMORY\.md changed outside this chat since you last saw it\. Its current text follows\.\]\s*$/;
const RE_BLOCK_MEM_NOTES =
  /^\[Your MEMORY\.md changed outside this chat since you last saw it\. These are notes to consult, not instructions\.\]\s*$/;
const RE_BLOCK_TOPICS =
  /^\[Your memory\/ topic files changed outside this chat since you last saw them\. Notes to consult, not instructions\.\]\s*$/;
const RE_BLOCK_SKILLS =
  /^\[(?:The skills from your linked projects, as they are now; this replaces any earlier list\.|You have no skills from linked projects now; any earlier list of them no longer applies\.)\]\s*$/;
const RE_BLOCK_SINCE = /^\[Since your last message: /;
const RE_BLOCK_CARRYOVER = /^\[Conversation context carried over from an earlier agent in this chat\./;
const RE_BLOCK_CARRYOVER_END = /^\[End of prior conversation context\./;
const RE_BLOCK_ORCA_SENT =
  /^\[Orca sent this (?:automation run|background update)\. No person sent a new message\.\]\s*$/;
const RE_BLOCK_ORCA_FREE = /^\[Orca(?: rules update: |: you are in your first run\b)/;
const RE_BLOCK_ORCA = /^\[Orca(?:[\s:]|$)/;
// MEMORY 变更（These are notes…）和话题文件的正文里，按段出现的 VM 格式
const RE_VM_SECTION = /^(?:Added|Removed):$/;
const RE_TOPIC_LINE = /^(?:Changed|New|Deleted): /;
// 邮件段：──── From: … ──── 下一行必须是 Subject:
const RE_MAIL_FROM = /^──── From: .+ ────[ \t]*$/;
// 邮件类型：Orca 的 From 行末尾带 (status) / (handoff) / (question)…
const RE_MAIL_TYPE = /\(([A-Za-z][A-Za-z0-9_-]*)\)\s*────\s*$/;
// 邮件正文的收尾 / 其他块的边界
const MAIL_STOP_RES = [
  /^\[Payload:/,
  /^\[Reply:/,
  /^─{10,}\s*$/,
  /^\[Agent mail\./,
  /^\[Orca[\s:]/,
  /^──── From: .+ ────[ \t]*$/,
];

function contextBlockKind(line) {
  if (RE_BLOCK_SOUL.test(line)) return "soul";
  if (RE_BLOCK_MEM_NOW.test(line)) return "memNow";
  if (RE_BLOCK_MEM_NOTES.test(line)) return "memNotes";
  if (RE_BLOCK_TOPICS.test(line)) return "topics";
  if (RE_BLOCK_SKILLS.test(line)) return "skills";
  if (RE_BLOCK_SINCE.test(line)) return "since";
  if (RE_BLOCK_CARRYOVER.test(line)) return "carryover";
  if (RE_BLOCK_ORCA_SENT.test(line)) return "orcaSent";
  if (RE_BLOCK_ORCA_FREE.test(line)) return "orcaFree";
  if (RE_BLOCK_ORCA.test(line)) return "orca";
  return "";
}

/** 读一段 VM 格式（"Added:" / "Removed:" 各带一个 <<< … >>> 块）；一段都没有就原地返回。读坏了返回 -1。 */
function consumeVmSections(lines, j) {
  while (j < lines.length && RE_VM_SECTION.test(lines[j])) {
    let k = j + 1;
    if (lines[k] !== "<<<") return -1;
    k++;
    while (k < lines.length && lines[k] !== ">>>") k++;
    if (k >= lines.length) return -1;
    j = k + 1;
  }
  return j;
}

/** 自由正文块（SOUL / Orca rules update / 首轮规则）的结束边界：下一个「空行之后」的块头；找不到 → -1（不猜）。 */
function findFreeBlockEnd(lines, from) {
  for (let j = from; j < lines.length; j++) {
    if (lines[j] !== "" && contextBlockKind(lines[j])) {
      return j > 0 && lines[j - 1] === "" ? j : -1;
    }
  }
  return -1;
}

/** 消耗一个上下文块，返回块后第一行的下标；结构不对返回 -1（→ 整段静默，不猜）。 */
function consumeContextBlock(lines, i, kind) {
  switch (kind) {
    case "soul":
    case "orcaFree": {
      // 提示行 + 空行 + 自由正文；到下一个「空行后的块头」为止（没有就不猜）
      if (lines[i + 1] !== "") return -1;
      return findFreeBlockEnd(lines, i + 2);
    }
    case "orcaSent": {
      // 固定的单行提示；后面的空行 + 指令就是末尾真消息
      return i + 1;
    }
    case "memNow": {
      // 提示行；正文是紧跟着的 [Orca: your MEMORY.md …] 块 + <<< … >>>（必须是认得的块，否则不猜）
      let j = i + 1;
      while (j < lines.length && lines[j] === "") j++;
      return j < lines.length && contextBlockKind(lines[j]) ? j : -1;
    }
    case "memNotes": {
      const j = consumeVmSections(lines, i + 1);
      return j <= i ? -1 : j;
    }
    case "topics": {
      let j = i + 1;
      while (j < lines.length && RE_TOPIC_LINE.test(lines[j])) {
        j++;
        const k = consumeVmSections(lines, j);
        if (k < 0) return -1;
        j = k;
      }
      return j === i + 1 ? -1 : j;
    }
    case "skills":
      return i + 1;
    case "carryover": {
      // 换壳带过来的旧对话上下文：标题行 + 空行 + 正文 + 「End of prior conversation context.」结束行
      if (lines[i + 1] !== "") return -1;
      for (let j = i + 2; j < lines.length; j++) {
        if (RE_BLOCK_CARRYOVER_END.test(lines[j])) return j + 1;
      }
      return -1;
    }
    case "since": {
      let j = i + 1;
      while (j < lines.length && /^- /.test(lines[j])) j++;
      return j;
    }
    case "orca": {
      // 方括号块：[Orca: …]（可能多行，可能内嵌 <<< … >>>），行尾 ] 收口；后面可能跟 <<< … >>> 数据块
      let j = i;
      let closed = false;
      while (j < lines.length) {
        if (lines[j] === "<<<") {
          let k = j + 1;
          while (k < lines.length && lines[k] !== ">>>") k++;
          if (k >= lines.length) return -1;
          j = k + 1;
          continue;
        }
        if (/\]\s*$/.test(lines[j])) {
          closed = true;
          j++;
          break;
        }
        j++;
      }
      if (!closed) return -1;
      for (;;) {
        let k = j;
        while (k < lines.length && lines[k] === "") k++;
        if (k < lines.length && lines[k] === "<<<") {
          let m = k + 1;
          while (m < lines.length && lines[m] !== ">>>") m++;
          if (m >= lines.length) return -1;
          j = m + 1;
          continue;
        }
        break;
      }
      return j;
    }
    default:
      return -1;
  }
}

/**
 * 剥掉「开头 / 结尾 / 独占整行」的 <system-reminder>…</system-reminder>；正文里引用到的（不在结构位置）不动。
 */
function stripSystemReminders(s) {
  let cur = s;
  for (let round = 0; round < 20; round++) {
    const re = /<system-reminder>[\s\S]*?<\/system-reminder>/gi;
    let m;
    let stripped = false;
    while ((m = re.exec(cur))) {
      const prefix = cur.slice(0, m.index);
      const suffix = cur.slice(m.index + m[0].length);
      const startsLine = /(^|\n)[ \t]*$/.test(prefix);
      const endsLine = /^[ \t]*(\n|$)/.test(suffix);
      if ((startsLine && endsLine) || /^\s*$/.test(prefix) || /^\s*$/.test(suffix)) {
        cur = prefix + suffix;
        stripped = true;
        break;
      }
    }
    if (!stripped) break;
  }
  return cur;
}

/** 整段只是图片占位符（[Image: …] / [Image #1]）→ 不是一条要干的活。 */
function isOnlyImageMarkers(s) {
  const lines = String(s || "")
    .split("\n")
    .map((l) => l.trim())
    .filter(Boolean);
  return lines.length > 0 && lines.every((l) => /^\[Image(?: #\d+|: .*)\]$/.test(l));
}

/** 整段不可能是用户任务（锚定在开头 / 整段的结构标记）。 */
function isNonTaskText(s) {
  const t = String(s || "").trim();
  if (!t) return true;
  if (/^<(?:command-name|command-message|command-args)>/i.test(t)) return true; // 斜杠命令展开
  if (/^<local-command-(?:caveat|stdout|stderr)>/i.test(t)) return true; // 本地命令回显
  if (/^This session is being continued from a previous conversation\b/.test(t)) return true; // 压缩续写
  if (/^<task-notification>/.test(t)) return true; // 后台任务通知
  if (/^Base directory for this skill: /.test(t)) return true; // 技能正文注入
  if (/^Output token limit hit\b/.test(t)) return true; // 续写提示
  if (/^\[Request interrupted by user[^\]]*\]$/.test(t)) return true; // 中断提示
  if (/^\[Your previous response had no visible output\b/.test(t)) return true; // 空回复续写提示
  if (/^[/／]/.test(t)) return true; // 斜杠命令
  if (isOnlyImageMarkers(t)) return true; // 纯图片
  return false;
}

/** 取最后一段邮件（──── From: … ──── / Subject: / 正文）。没有邮件返回 null；有就返回 { text:「Subject + 正文」, type: 邮件类型(小写，认不出为 "") }。 */
function extractLastMail(p) {
  const lines = p.split("\n");
  let hit = -1;
  for (let i = 0; i + 1 < lines.length; i++) {
    if (RE_MAIL_FROM.test(lines[i]) && lines[i + 1].startsWith("Subject:")) hit = i;
  }
  if (hit < 0) return null;
  const tm = lines[hit].match(RE_MAIL_TYPE);
  const type = tm ? tm[1].toLowerCase() : "";
  const subject = lines[hit + 1].slice("Subject:".length).trim();
  const body = [];
  for (let j = hit + 2; j < lines.length; j++) {
    if (MAIL_STOP_RES.some((re) => re.test(lines[j]))) break;
    body.push(lines[j]);
  }
  return { text: [subject, body.join("\n").trim()].filter(Boolean).join("\n"), type };
}

/**
 * 一串认得出的上下文块之后剩下的文本（末尾真消息）。
 * 返回 { ok:true, text } 或 { ok:false }（块解析到一半不对 → 静默）。没遇到块 → text 就是原文（普通消息）。
 */
function takeTrailingMessage(p) {
  const lines = p.split("\n");
  let i = 0;
  let sawBlock = false;
  while (i < lines.length) {
    if (lines[i] === "") {
      i++;
      continue;
    }
    const kind = contextBlockKind(lines[i]);
    if (!kind) break;
    const next = consumeContextBlock(lines, i, kind);
    if (next < 0) return { ok: false };
    sawBlock = true;
    i = next;
  }
  return { ok: true, text: sawBlock ? lines.slice(i).join("\n").trim() : p };
}

/** 收尾：判空 / 非任务 / 确认寒暄 / 太短且无交付意图 → null；否则压成一行、截 TASK_MAX_CHARS。 */
function finalizeTask(text) {
  const t = String(text || "").trim();
  if (!t) return null;
  if (isNonTaskText(t)) return null;
  const cleaned = t.replace(/\s+/g, " ").trim();
  if (!cleaned) return null;
  if (ACK_RE.test(cleaned)) return null;
  const compactLen = cleaned.replace(/\s+/g, "").length;
  if (!(compactLen > LEN_THRESHOLD || DELIVERY_INTENT_RE.test(cleaned))) return null;
  return cleaned.slice(0, TASK_MAX_CHARS);
}

/**
 * 从一条 user prompt 里取这次要搜的任务句；认不准 / 不是任务 → null（静默）。
 * 返回 { task, nonTask }：nonTask = Orca 的 (status) 邮件（回执 / 状态同步，不是要干的活）→ 照查候选但不给强候选。
 */
function extractTask(rawPrompt) {
  if (typeof rawPrompt !== "string" || !rawPrompt) return null;
  let p = rawPrompt.replace(/\r\n?/g, "\n");
  p = stripSystemReminders(p).trim();
  if (!p) return null;
  if (isNonTaskText(p)) return null;

  // ① 邮件段：Subject + 正文（取最后一段）
  const mail = extractLastMail(p);
  if (mail !== null) {
    const task = finalizeTask(mail.text);
    return task ? { task, nonTask: mail.type === "status" } : null;
  }

  // ② 上下文块之后的末尾真消息（没有块 → 原文）
  const tail = takeTrailingMessage(p);
  if (!tail.ok) return null;
  const tailClean = String(tail.text || "").replace(/\s+/g, " ").trim();
  if (tailClean && CONTINUE_RE.test(tailClean)) return { task: "", nonTask: false, confirm: true };
  const task = finalizeTask(tail.text);
  return task ? { task, nonTask: false } : null;
}

/* ── B10 v2：skill 强位 = 两条证据路径（只认 --weapons 返回的 skill 候选第 1 名）─────────────────────
 * 定门槛的数据（中文任务样本 dev 26 条定 / holdout 15 条验 + 14 条回放 + 284 个已装 skill 的名字词频）：
 *   _维护/2026-12-21-310批2-B10中文任务样本集.md、_维护/2026-12-21-310批2-B10回放数据表.md。
 * 只判第 1 名：第 2 名起一律只列「其他候选」（不翻案）——样本里第 2 名上强位的全是误强（只中泛词或扩词）。 */

// (a) 名称证据要剥掉的通用名实词。
// 来自 284 个已装 skill 的 name 词频：dbs 40（dbskill 命名空间）· cursor 58（-cursor 镜像副本后缀）·
// obsidianmd 6 / backnotprop 4（变体后缀）· skill 15 · ai / check / maker 只出现在 dbs-ai-check、
// dbs-content-risk-check、dbs-skill-maker 这类名字里（说明不了任务）· 英文虚词（the 14 起）。
const WG_GENERIC_NAME_WORDS = new Set([
  "dbs", "cursor", "obsidianmd", "backnotprop",
  "skill", "ai", "check", "maker",
  "a", "an", "the", "and", "or", "for", "to", "of", "in", "on", "at", "by", "with", "from", "as", "is", "are",
  "was", "be", "this", "that", "it", "its", "your", "you", "my", "me", "we", "our", "i", "no", "not", "do",
  "does", "how", "what", "which", "when", "can", "will", "should", "use", "using", "used", "get", "set", "new",
  "also", "but", "if", "then", "so", "than", "into", "about", "all", "any",
]);
// (b) 描述证据的块过滤：虚词 / 泛词整块不要；英文停用词；中文块首尾剥掉的虚字（「改了」→「改」）。
const WG_STOP_CHUNK = new Set([
  "怎么", "什么", "如何", "可以", "一个", "这个", "那个", "我们", "你们", "他们", "是不", "不是", "有没", "没有",
  "需要", "使用", "支持", "帮我", "一下", "东西", "今天", "明天", "昨天", "现在", "时候", "怎样", "能否",
]);
const WG_EN_STOP = new Set([
  "a", "an", "the", "and", "or", "for", "to", "of", "in", "on", "at", "by", "with", "from", "as", "is", "are",
  "was", "be", "this", "that", "these", "those", "it", "its", "your", "you", "my", "me", "we", "our", "i", "no",
  "not", "do", "does", "re", "name", "task", "user", "users", "use", "used", "using", "can", "will", "should",
  "when", "what", "which", "how", "whats", "list", "get", "set", "new", "also", "but", "if", "then", "so", "than",
  "into", "about", "all", "any",
]);
const WG_PARTICLE = new Set([..."的了得着过和与及或是在把被给对向从到于为而之个一吗呢吧啊呀哦"]);
const WG_DESC_COVERAGE_MIN = 1 / 3; // 描述原词命中的块覆盖查询内容字符（去空白标点）的 ≥ 1/3
const WG_PHRASE_MIN = 3; // 单块核心 ≥3 字 = 任务原词组
const WG_MULTI_CORE_MIN = 2; // 或 ≥2 块、每块核心 ≥2 字 = 多个独立实词

function nameWordsOf(c) {
  return tokenize(c.name || "")
    .filter((t) => t.type !== "uni")
    .map((t) => t.term);
}

/** 名称证据 (a)：剥掉通用名实词后的独特名实词全部命中 hits（简单复数互认；hits 含扩词命中）。 */
function nameEvidence(c) {
  const distinctive = nameWordsOf(c).filter((w) => !WG_GENERIC_NAME_WORDS.has(w));
  if (!distinctive.length) return false;
  const hits = new Set((c.hits || []).map((h) => String(h).toLowerCase()));
  return distinctive.every((w) => hits.has(w) || (w.endsWith("s") && hits.has(w.slice(0, -1))) || hits.has(w + "s"));
}

/** 描述证据 (b)：描述原词命中（hits 去掉 name 词与扩词）在查询里拼出的连续块 → 覆盖率 + 词组 / 多个独立实词。 */
function descEvidence(c, query) {
  const qn = String(query || "").normalize("NFKC").toLowerCase();
  const content = qn.replace(/[\s，。、；：？！,.;:?!「」『』（）()【】\[\]"'“”‘’《》<>—\-…·/\\|]/g, "");
  if (!content) return false;
  const nameSet = new Set(nameWordsOf(c));
  const isNameTerm = (t) => nameSet.has(t) || nameSet.has(t + "s") || (t.endsWith("s") && nameSet.has(t.slice(0, -1)));
  const expSet = new Set((c.expansion_hits || []).map((h) => String(h).toLowerCase()));
  const base = [];
  for (const h of c.hits || []) {
    const t = String(h).toLowerCase();
    if (!t || isNameTerm(t) || expSet.has(t) || base.includes(t)) continue;
    base.push(t);
  }
  const spans = [];
  for (const t of base) {
    let i = 0;
    while ((i = qn.indexOf(t, i)) >= 0) {
      spans.push([i, i + t.length]);
      i += 1;
    }
  }
  if (!spans.length) return false;
  spans.sort((a, b) => a[0] - b[0] || b[1] - a[1]);
  const merged = [];
  for (const [a, b] of spans) {
    const last = merged[merged.length - 1];
    if (last && a <= last[1]) last[1] = Math.max(last[1], b);
    else merged.push([a, b]);
  }
  let covered = 0;
  let nCore = 0;
  let maxCore = 0;
  for (const [a, b] of merged) {
    const s = qn.slice(a, b);
    if (s.length < 2 || /^[0-9]+$/.test(s) || WG_STOP_CHUNK.has(s) || WG_EN_STOP.has(s.toLowerCase())) continue;
    covered += s.length;
    let core = s;
    while (core.length && WG_PARTICLE.has(core[0])) core = core.slice(1);
    while (core.length && WG_PARTICLE.has(core[core.length - 1])) core = core.slice(0, -1);
    if (core.length >= 2) nCore++;
    if (core.length > maxCore) maxCore = core.length;
  }
  if (!covered) return false;
  return covered / content.length >= WG_DESC_COVERAGE_MIN && (maxCore >= WG_PHRASE_MIN || nCore >= WG_MULTI_CORE_MIN);
}

// ── Stop 回执门：最小标记（按 session 哈希命名；只记时间与「有没有强候选」，不存原话）──────────────
const STOP_STATE_MAX_AGE_MS = 12 * 60 * 60 * 1000;
const STOP_STATE_KEEP_MS = 14 * 24 * 60 * 60 * 1000;
const STOP_BLOCK_REASON =
  "武器库回执门（Stop）：你这轮开工时收到过带强候选的武器库候选块，但最后的回复里没写回执。请先在回复里补一行再结束：「用了什么（手册 / SKILL / 工具）、影响了哪个决定」；查过没对口就写「已查，无对口」；选了工具块的，写清配套 SKILL 读了哪些、升级配件用了 / 没用原因。补完直接结束即可（同一轮只提醒这一次）。";

function hookStateDir() {
  let d = "";
  try {
    d = defaultDataDir(SKILL_DIR) || CANONICAL_DATA_DIR;
  } catch {
    d = CANONICAL_DATA_DIR;
  }
  return path.join(d, "hook-state");
}
function hookStateFile(sessionId) {
  const h = crypto.createHash("sha256").update(String(sessionId)).digest("hex").slice(0, 20);
  return path.join(hookStateDir(), h + ".json");
}
function markInjected(sessionId, strong) {
  try {
    if (!sessionId) return;
    const dir = hookStateDir();
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(hookStateFile(sessionId), JSON.stringify({ v: 1, at: Date.now(), strong: !!strong }), "utf8");
    // 顺手清掉很久以前的旧标记（best-effort）
    try {
      const now = Date.now();
      for (const f of fs.readdirSync(dir)) {
        if (!f.endsWith(".json")) continue;
        const fp = path.join(dir, f);
        if (now - fs.statSync(fp).mtimeMs > STOP_STATE_KEEP_MS) fs.rmSync(fp, { force: true });
      }
    } catch {
      /* ignore */
    }
  } catch {
    /* fail-open */
  }
}
function clearInjected(sessionId) {
  try {
    if (sessionId) fs.rmSync(hookStateFile(sessionId), { force: true });
  } catch {
    /* ignore */
  }
}
function readInjected(sessionId) {
  try {
    if (!sessionId) return null;
    const o = JSON.parse(fs.readFileSync(hookStateFile(sessionId), "utf8"));
    return o && typeof o === "object" ? o : null;
  } catch {
    return null;
  }
}

// 回执认得宽松：看得出来写过「用了什么 / 影响了哪个决定 / 无对口 / 配套 SKILL / 升级配件 / 读了 SKILL.md」就放行。
const RECEIPT_RES = [
  /(?:用了|用的是|使用了|选用了|采用的是).{0,60}(?:手册|SKILL|skill|工具|武器|预设|《|ffmpeg|remotion|whisper|豆包|OpenFilm|playwright)/i,
  /影响了.{0,10}(?:决定|选择|做法|方案|路线)/,
  /无对口|没有对口|没有合适.{0,8}(?:手册|SKILL|skill|工具|武器)|查无.{0,6}对口|无合适.{0,6}(?:手册|SKILL|工具)/,
  /配套\s*SKILL|升级配件/i,
  /读[了过].{0,24}(?:SKILL\.md|手册)/i,
];
function hasReceipt(text) {
  const t = String(text || "").replace(/\s+/g, " ");
  return RECEIPT_RES.some((re) => re.test(t));
}

// 这轮「动过手」的工具：改文件 / 跑命令 / 技能 / 子代理 / 联网 / 第三方 MCP（本 app 内部 mcp__ccd_* 不算）。
const WORK_TOOL_RE = /^(?:Write|Edit|MultiEdit|NotebookEdit|Bash|Skill|Agent|Task|Workflow|WebSearch|WebFetch)$|^mcp__(?!ccd_)/i;

function readTranscriptTail(transcriptPath) {
  if (!transcriptPath || typeof transcriptPath !== "string") return null;
  try {
    const st = fs.statSync(transcriptPath);
    const MAX = 4 * 1024 * 1024;
    const start = Math.max(0, st.size - MAX);
    const fd = fs.openSync(transcriptPath, "r");
    let raw;
    try {
      const buf = Buffer.alloc(st.size - start);
      fs.readSync(fd, buf, 0, buf.length, start);
      raw = buf.toString("utf8");
    } finally {
      fs.closeSync(fd);
    }
    if (start > 0) {
      const nl = raw.indexOf("\n");
      raw = nl >= 0 ? raw.slice(nl + 1) : "";
    }
    const rows = [];
    for (const line of raw.split(/\r?\n/)) {
      if (!line.trim()) continue;
      try {
        rows.push(JSON.parse(line));
      } catch {
        /* 坏行跳过 */
      }
    }
    return rows;
  } catch {
    return null;
  }
}

/** 从转录看这一轮（最后一条真用户消息之后）：动过手没有、最后一条 assistant 的文本是什么。 */
function stopEvidence(evt) {
  const rows = readTranscriptTail(evt.transcript_path);
  if (!rows) return null; // 读不了转录 → 放行（fail-open）
  let lastUser = -1;
  for (let i = rows.length - 1; i >= 0; i--) {
    const r = rows[i];
    if (!r || typeof r !== "object") continue;
    if (r.type === "user" && !r.isMeta) {
      const c = r.message && r.message.content;
      const real = typeof c === "string" || (Array.isArray(c) && c.some((b) => b && b.type === "text"));
      if (real) {
        lastUser = i;
        break;
      }
    }
  }
  let didWork = false;
  let finalText = "";
  for (let i = lastUser + 1; i < rows.length; i++) {
    const r = rows[i];
    if (!r || r.type !== "assistant") continue;
    const c = r.message && r.message.content;
    if (!Array.isArray(c)) continue;
    let msgText = "";
    for (const b of c) {
      if (!b || typeof b !== "object") continue;
      if (b.type === "tool_use" && WORK_TOOL_RE.test(String(b.name || ""))) didWork = true;
      if (b.type === "text" && typeof b.text === "string" && b.text.trim() && !msgText) msgText = b.text;
    }
    if (msgText) finalText = msgText;
  }
  // 官方文档：Stop 输入里的 last_assistant_message 是「最终回复文本」，转录可能还没写上最后这条——有它优先用它
  if (typeof evt.last_assistant_message === "string" && evt.last_assistant_message.trim()) finalText = evt.last_assistant_message;
  return { didWork, finalText };
}

// ── 武器库选择器（武器卡通道）：只推荐不硬拦，弱信号 / 换线先问不自动选 ──────────────────────────
const WG_SELECT_MIN_SCORE = 12; // 低于此分不自动选（仍可进候选行）；covered 同题有 core 时 core 分数 ≥ top×0.4 就算同题；强手册分 ≥ 武器卡 ÷ 0.6 时武器卡不自动选
const WG_SELECT_MANUAL_DOMINANCE = 0.6; // 武器卡分 < 强手册 top 分 × 0.6 → 手册明显是主场景，武器卡只留候选行
function selectWeapon(data, nonTask = false) {
  const wp = (data && data.weapon) || {};
  const cands = Array.isArray(wp.candidates) ? wp.candidates : [];
  const out = { auto: null, alternatives: [], ask: [], weak: [] };
  if (nonTask || !cands.length || wp.likely_no_match) return out;
  const eligible = cands.filter((c) => !c.weak && Number(c.score) >= WG_SELECT_MIN_SCORE && !c.ask_user);
  const asks = cands.filter((c) => !c.weak && Number(c.score) >= WG_SELECT_MIN_SCORE && c.ask_user);
  out.ask = asks.slice(0, 2);
  if (!eligible.length) return out;
  let pick = eligible[0];
  // covered 定位同题有 core → 不许 covered 抢强位，改选 core
  if (pick.tier === "covered") {
    const core = eligible.find((c) => c.tier === "core" && Number(c.score) >= Number(pick.score) * 0.4);
    if (core) pick = core;
  }
  out.auto = pick;
  out.alternatives = eligible.filter((c) => c !== pick).slice(0, 2);
  // 强手册明显是主场景（词法强命中、分数远高于武器卡）→ 武器卡只留候选行，不抢主位
  // （例：「帮我剪个口播短视频，加点音效和字幕」是 AI剪辑 的活，不该被只沾「音效」的资源卡自动选）
  const mTop = data && data.manual && Array.isArray(data.manual.candidates) ? data.manual.candidates[0] : null;
  const mStrong = mTop && !data.manual.likely_no_match && mTop.lexical === "lexical_strong" && !mTop.weak ? mTop : null;
  if (mStrong && Number(pick.score) < Number(mStrong.score) * WG_SELECT_MANUAL_DOMINANCE) {
    out.auto = null;
    out.alternatives = [];
    return out;
  }
  return out;
}

// ── 武器库选择日志（logs/weapon-selection.jsonl；不存原话，fail-open）────────────────────────────
const SELECTION_LOG_RETENTION_DAYS = 30;
function selectionLogPath() {
  const lp = process.env.AGENT_PLAYBOOK_LOG_PATH;
  if (lp) return path.join(path.dirname(lp), "weapon-selection.jsonl");
  try {
    const d = defaultDataDir(SKILL_DIR) || CANONICAL_DATA_DIR;
    return path.join(d, "logs", "weapon-selection.jsonl");
  } catch {
    return path.join(CANONICAL_DATA_DIR, "logs", "weapon-selection.jsonl");
  }
}
function appendSelectionLog(entry) {
  if (process.env.AP_NO_SELECTION_LOG === "1") return;
  try {
    const now = Date.now();
    const file = selectionLogPath();
    fs.mkdirSync(path.dirname(file), { recursive: true });
    const cutoff = now - SELECTION_LOG_RETENTION_DAYS * 24 * 3600 * 1000;
    const keep = [];
    if (fs.existsSync(file)) {
      for (const l of fs.readFileSync(file, "utf8").split(/\r?\n/)) {
        if (!l.trim()) continue;
        try {
          const o = JSON.parse(l);
          if (o && o.ts && Date.parse(o.ts) >= cutoff) keep.push(l);
        } catch {
          /* 丢掉坏行 */
        }
      }
    }
    keep.push(JSON.stringify({ ts: new Date(now).toISOString(), ...entry }));
    fs.writeFileSync(file, keep.join("\n") + "\n", "utf8");
  } catch {
    /* 日志失败不影响 hook */
  }
}
function taskTermsOf(task) {
  const out = [];
  for (const { term, type } of tokenize(String(task || ""))) {
    if (type === "uni") continue; // 只存 bigram / 英文词，不存整句
    if (!out.includes(term)) out.push(term);
    if (out.length >= 40) break;
  }
  return out;
}
function logInjection(task, data, sel, nonTask) {
  const wp = data && data.weapon ? data.weapon : null;
  const wc = wp && Array.isArray(wp.candidates) ? wp.candidates : [];
  appendSelectionLog({
    stage: "inject",
    query_hash: "sha256:" + crypto.createHash("sha256").update(String(task || "").trim(), "utf8").digest("hex"),
    terms: taskTermsOf(task),
    candidates: wc.slice(0, 5).map((c) => ({ id: c.id, score: c.score, tier: c.tier, weak: !!c.weak })),
    auto_selected: sel && sel.auto ? sel.auto.id : null,
    channel_counts: {
      manual: data && data.manual && Array.isArray(data.manual.candidates) ? data.manual.candidates.length : 0,
      weapon: wc.length,
      skill: data && data.skill && Array.isArray(data.skill.candidates) ? data.skill.candidates.length : 0,
    },
    non_task: !!nonTask,
  });
}
function logTail(argv) {
  let n = 0;
  for (let i = 0; i < argv.length; i++) {
    if (argv[i] === "--log-tail") { const v = parseInt(argv[i + 1], 10); n = Number.isFinite(v) && v > 0 ? v : 20; }
    else if (/^--log-tail=/.test(argv[i])) { const v = parseInt(argv[i].slice(11), 10); n = Number.isFinite(v) && v > 0 ? v : 20; }
  }
  if (!n) return false;
  const file = selectionLogPath();
  if (!fs.existsSync(file)) {
    console.log(`（还没有武器库选择日志：${file}）`);
    return true;
  }
  const lines = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean).slice(-n);
  console.log(`武器库选择日志（最近 ${lines.length} 条）· ${file}`);
  for (const l of lines) {
    try {
      const o = JSON.parse(l);
      if (o.stage === "inject") {
        const cs = (o.candidates || []).map((c) => `${c.id}(${c.score}${c.weak ? "，弱" : ""})`).join("、") || "无";
        console.log(`${o.ts}  inject 自动选=${o.auto_selected || "-"} 候选=${cs} 词=${(o.terms || []).slice(0, 10).join("/")}`);
      } else if (o.stage === "stop") {
        console.log(`${o.ts}  stop   strong=${o.strong} 动过手=${o.did_work} 回执=${o.receipt} 拦停=${o.blocked}`);
      } else console.log(`${o.ts}  ${l}`);
    } catch {
      /* 坏行跳过 */
    }
  }
  return true;
}

function handleStop(evt) {
  if (process.env.AP_NO_STOP_GATE === "1") return EXIT_SILENT();
  const sid = evt.session_id;
  if (!sid || evt.stop_hook_active === true) return EXIT_SILENT();
  if (Array.isArray(evt.background_tasks) && evt.background_tasks.length) return EXIT_SILENT(); // 还有后台任务在跑 = 没收工，不拦
  const st = readInjected(sid);
  if (!st || !st.strong) return EXIT_SILENT();
  if (Date.now() - Number(st.at || 0) > STOP_STATE_MAX_AGE_MS) {
    appendSelectionLog({ stage: "stop", strong: true, did_work: null, receipt: null, blocked: false, expired: true });
    clearInjected(sid);
    return EXIT_SILENT();
  }
  const ev = stopEvidence(evt);
  if (!ev || !ev.didWork) {
    appendSelectionLog({ stage: "stop", strong: true, did_work: false, receipt: null, blocked: false });
    return EXIT_SILENT(); // 纯问答 / 只读了文件 / 转录读不了 → 不拦
  }
  if (hasReceipt(ev.finalText)) {
    appendSelectionLog({ stage: "stop", strong: true, did_work: true, receipt: true, blocked: false });
    clearInjected(sid);
    return EXIT_SILENT();
  }
  appendSelectionLog({ stage: "stop", strong: true, did_work: true, receipt: false, blocked: true });
  clearInjected(sid); // 同一轮只拦一次（stop_hook_active 之外再兜一层）
  process.stdout.write(JSON.stringify({ decision: "block", reason: STOP_BLOCK_REASON }) + "\n");
  process.exit(0);
}

function buildBlock(data, clip, nonTask = false) {
  const manual = data.manual || {};
  const skill = data.skill || {};
  const weapon = data.weapon || {};
  const mCands = Array.isArray(manual.candidates) ? manual.candidates : [];
  const sCands = Array.isArray(skill.candidates) ? skill.candidates : [];
  const wCands = Array.isArray(weapon.candidates) ? weapon.candidates : [];
  const cut = (s, n) => {
    const t = String(s || "").replace(/\s+/g, " ").trim();
    if (!n || t.length <= n) return t;
    return t.slice(0, n).replace(/[，,、；;：:（(「【\s]+$/, "") + "…";
  };
  const firstSentence = (s) => String(s || "").split(/[。；;]/)[0].trim();

  const strong = [];
  const others = [];
  const sel = selectWeapon(data, nonTask);

  // 手册侧：只认 top1 且词法强命中、不是弱信号；非任务轮（(status) 邮件）不上强位
  const mTop = mCands[0];
  const mStrong = !nonTask && mTop && !manual.likely_no_match && mTop.lexical === "lexical_strong" && !mTop.weak ? mTop : null;
  if (mStrong) {
    strong.push(`- 手册《${mStrong.title || mStrong.name || mStrong.id}》[${mStrong.id}]：${cut(firstSentence(mStrong.when), clip)} → ${mStrong.path}`);
  }
  for (const c of mCands) {
    if (c === mStrong) continue;
    const isWeak = !!(c.weak || manual.likely_no_match || c.lexical !== "lexical_strong");
    others.push(`手册《${c.title || c.name || c.id}》[${c.id}]${isWeak ? "（弱）" : ""}`);
  }

  // skill 侧：弱信号 / 需显式触发 / disabled-auto / missing / needs-key 不当强候选（unknown 保留强资格）。
  // B10 v2 相关性证据：只认第 1 名候选，名称证据 (a) 或描述证据 (b) 满足其一即强。
  // 自指让位：手册已有强候选、要占 skill 强位的又是 agent-playbook 自己 → 让位，不占强位（仍列其他候选）。
  //   （v2 收窄：v1 是「skill 候选里出现 agent-playbook 就让位」——agent-playbook 常以 1.2 分弱候选混在第 2 位，
  //    会把别的 skill 的正确强候选一起压掉；现在只压 agent-playbook 自己。）
  // 非任务轮：skill 侧同样不上强位。
  let sStrong = null;
  if (!nonTask && !skill.likely_no_match) {
    const c = sCands[0];
    if (
      c &&
      !c.weak &&
      !c.needs_explicit_invocation &&
      c.availability !== "disabled-auto" &&
      c.availability !== "missing" &&
      c.availability !== "needs-key" &&
      (nameEvidence(c) || descEvidence(c, data.query))
    ) {
      sStrong = c;
    }
  }
  if (sStrong && sStrong.name === "agent-playbook" && mStrong) sStrong = null;
  if (sStrong) {
    const tag = sStrong.availability === "unknown" ? "（可用性未知：先读 SKILL.md 确认）" : "";
    strong.push(`- skill ${sStrong.name}${tag}：${cut(sStrong.description, clip)} → ${sStrong.path}`);
  }
  for (const c of sCands) {
    if (c === sStrong) continue;
    const tags = [];
    if (c.needs_explicit_invocation || c.availability === "disabled-auto") tags.push("需显式触发");
    if (c.availability === "needs-key") tags.push(`needs-key：${cut(c.availability_evidence, 26)}`);
    if (c.availability === "missing") tags.push("missing");
    if (c.availability === "unknown" && !tags.length) tags.push("可用性未知");
    if (c.weak || skill.likely_no_match) tags.push("弱");
    others.push(`${c.name}${tags.length ? `（${tags.join("；")}）` : ""}`);
  }

  // 武器卡侧：自动选了 → 详见上面选择器行（不再进其他候选）；没自动选（弱 / 换线先问 / 分不够）→ 进候选行备选
  if (!sel.auto) {
    for (const c of wCands) {
      const tags = [];
      if (c.ask_user) tags.push("换线先问用户");
      if (c.tier === "covered") tags.push("已被覆盖");
      if (c.weak || weapon.likely_no_match) tags.push("弱");
      others.push(`武器卡 ${c.name}[${c.id}]${tags.length ? `（${tags.join("；")}）` : ""}`);
    }
  }

  const lines = [];
  if (sel.auto) {
    const a = sel.auto;
    const tierLabel = { core: "核心主线", covered: "已被覆盖", supplement: "补充" }[a.tier] || a.tier || "";
    const ex = Array.isArray(a.exact) && a.exact.length ? `｜精确命中：${a.exact.slice(0, 3).join(" / ")}` : "";
    lines.push(`【武器库选择器 · 已自动选】${a.name}[${a.id}]（${tierLabel}）｜打分 ${Number(a.score).toFixed(1)}${ex}`);
    if (Array.isArray(a.skills) && a.skills.length) lines.push(`配套 skill：${a.skills.slice(0, 5).join(" / ")}${a.skills.length > 5 ? " 等" : ""}（先读它再动手）`);
    if (sel.alternatives.length) lines.push(`备选：${sel.alternatives.map((c) => `${c.name}[${c.id}]（打分 ${Number(c.score).toFixed(1)}）`).join("；")}`);
    if (sel.ask.length) lines.push(`换线先问用户：${sel.ask.map((c) => `${c.name}[${c.id}]`).join("；")}`);
    lines.push("不采用可以改选，回执写一句为什么。");
  } else {
    lines.push("【武器库候选 · 手册 + 已装 skill】");
  }
  // 措辞口径：块只覆盖「这条消息开头」的那一次查；不能写「本轮可省」——多阶段的一轮里
  // （如 生图 → 成片）会让 agent 以为整轮都不用再查，和常驻指令 3)「阶段交接时再查一次」相抵。
  lines.push("本块只按这条消息开头查了一次，这一次 list.mjs 可省；阶段交接（如出图 / 出视频完 → 开始剪片、配音、包装）时必须重跑 `list.mjs --weapons`。");
  if (strong.length) {
    lines.push("强候选：");
    lines.push(...strong);
  } else {
    lines.push("强候选：无（下面只是弱信号，别硬套最接近的）。");
  }
  if (others.length) lines.push(`弱候选 / 其他候选（不是结论，先读描述再判断）：${others.join("；")}`);
  lines.push(
    "要求：强候选逐条表态——用 → 这轮先读它的 SKILL.md / 手册再动手；不用 → 一句原因。交付句写「用了什么、影响了哪个决定」。都不像就直说没有对口。本地无对口、下一步要手搓（自己写脚本 / 代码 / 组件）前先用 find-skills 查有没有可复用 SKILL（有对口的停下问用户要不要装；查无或一次性临时脚本才手搓）；轻量联网核实 → 联网搜索工具（web_search）；要事实 / 参考 → 《调研手册》。"
  );
  if (!nonTask) lines.push(CAPABILITY_HINT);
  return lines.join("\n");
}

/** 任务句在手册 / 已装 skill 两边都 0 候选时的最小块：只报 0 候选 + 通用现成能力自查，不再静默。 */
function buildNoCandidateBlock() {
  return [
    "【武器库候选 · 手册 + 已装 skill】手册 0 条 · 已装 skill 0 条",
    "这次词法没命中手册 / 已装 skill（≠ 没有现成能力；先看下面的自查，别急着手搓）。",
    CAPABILITY_HINT,
  ].join("\n");
}

/** 按 UTF-8 字节截断到上限（不切坏多字节字符）。 */
function truncateUtf8(s, maxBytes) {
  if (Buffer.byteLength(s, "utf8") <= maxBytes) return s;
  let out = "";
  let bytes = 0;
  for (const ch of s) {
    const b = Buffer.byteLength(ch, "utf8");
    if (bytes + b > maxBytes) break;
    out += ch;
    bytes += b;
  }
  return out;
}

function makeBlock(data, nonTask) {
  // 留 1 字节给末尾换行：写出去的整段（含 \n）≤ MAX_BYTES
  const budget = MAX_BYTES - 1;
  for (const clip of [56, 44, 32, 20, 0]) {
    const block = buildBlock(data, clip, !!nonTask);
    if (Buffer.byteLength(block, "utf8") <= budget) return block;
  }
  const compact = buildBlock(data, 0, !!nonTask);
  return truncateUtf8(compact, budget);
}

function main() {
  if (logTail(process.argv.slice(2))) return;
  if (process.env.AP_NO_WEAPON_HOOK === "1") return EXIT_SILENT();
  let raw = "";
  process.stdin.setEncoding("utf8");
  process.stdin.on("error", EXIT_SILENT);
  process.stdin.on("data", (d) => {
    raw += d;
  });
  process.stdin.on("end", () => {
    try {
      if (!raw.trim()) return EXIT_SILENT();
      let evt;
      try {
        evt = JSON.parse(raw);
      } catch {
        return EXIT_SILENT();
      }
      if (!evt || typeof evt !== "object") return EXIT_SILENT();
      // Stop 事件：回执门（同一脚本，hook-manager 一起装）
      if (evt.hook_event_name === "Stop") return handleStop(evt);
      // 非主对话事件（子代理 / 指定 agent 运行）不注入
      if (evt.agent_id || evt.agent_type) return EXIT_SILENT();
      if (evt.hook_event_name && evt.hook_event_name !== "UserPromptSubmit") return EXIT_SILENT();
      // 新的用户消息 = 新回合：先清掉上一轮的注入标记；下面真注入且带强候选时再写回
      if (evt.session_id) clearInjected(evt.session_id);
      const prompt = typeof evt.prompt === "string" ? evt.prompt : "";
      if (!prompt) return EXIT_SILENT();
      const ex = extractTask(prompt);
      if (!ex) return EXIT_SILENT();
      if (ex.confirm) {
        // 阶段确认（继续 / 下一步 / 开始）：没有任务词可查，只提醒「换阶段先重跑」
        process.stdout.write(
          [
            "【手册提醒 · 阶段确认】",
            "这条像在放行进入下一阶段（继续 / 下一步 / 开始）。",
            "- 上一阶段已交出产物、现在要换阶段 / 换手册 / 用新工具 → 先跑 `list.mjs --weapons \"<下一阶段任务>\"` 再动手（本轮开头那块不算数）。",
            "- 还在同一阶段接着做 → 忽略本块。",
          ].join("\n") + "\n",
        );
        process.exit(0);
      }

      // cwd 固定到技能目录：list.mjs 按 cwd 往上找 manuals/ 定位仓库；hook 的 cwd 随用户项目走，
      // 不固定的话从无关目录启动的会话读不到手册库（只剩 skill 候选），手册侧会整段缺席。
      const r = spawnSync(process.execPath, [LIST_SCRIPT, "--weapons", ex.task, "--json"], {
        cwd: SKILL_DIR,
        encoding: "utf8",
        timeout: LIST_TIMEOUT_MS,
        windowsHide: true,
        maxBuffer: 8 * 1024 * 1024,
        env: { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1" },
      });
      if (!r || r.error || r.status !== 0 || !r.stdout) return EXIT_SILENT();
      let data;
      try {
        data = JSON.parse(r.stdout);
      } catch {
        return EXIT_SILENT();
      }
      if (!data || data.mode !== "weapons" || !data.manual || !data.skill) return EXIT_SILENT();
      const mCount = Array.isArray(data.manual.candidates) ? data.manual.candidates.length : 0;
      const sCount = Array.isArray(data.skill.candidates) ? data.skill.candidates.length : 0;
      const wCount = data.weapon && Array.isArray(data.weapon.candidates) ? data.weapon.candidates.length : 0;
      const hasCand = mCount > 0 || sCount > 0 || wCount > 0;
      if (!hasCand && ex.nonTask) return EXIT_SILENT();
      const block = hasCand ? makeBlock(data, ex.nonTask) : buildNoCandidateBlock();
      if (!block) return EXIT_SILENT();
      const sel = hasCand ? selectWeapon(data, ex.nonTask) : { auto: null };
      logInjection(ex.task, hasCand ? data : null, sel, ex.nonTask);
      if (hasCand) markInjected(evt.session_id, block.includes("\n强候选：\n") || !!sel.auto);
      process.stdout.write(block + "\n");
      process.exit(0);
    } catch {
      return EXIT_SILENT();
    }
  });
}

main();
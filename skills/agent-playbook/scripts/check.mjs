#!/usr/bin/env node
/**
 * 自检：跑一遍就知道手册库是否健康。
 *
 *   node scripts/check.mjs          只检查
 *   node scripts/check.mjs --fix    顺手把能修的修掉（重建看板）
 *
 * 退出码 0 = 正常，1 = 有需要处理的问题。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { fileURLToPath } from "node:url";
import { NAME_RE, REF_RE, asList, assessBilingual, fillRulesBlock, findCatalogPath, governanceIssues, parseContractCards, readManuals, readManualsFrom, readRulesBlock, resolveLibraryDir, resolveRoot, skillVersion, toPosix } from "./lib.mjs";
import { checkSnapshotConsistency } from "./build-catalog.mjs";
import { tokenize } from "./tokenize.mjs";

const root = resolveRoot();
const fix = process.argv.includes("--fix");
const problems = [];
const notes = [];

const manualsDir = path.join(root, "manuals");
const books = readManuals(root);
const isExp = (b) => String(b.kind || "").toLowerCase() === "experience";

const scriptDir = path.dirname(fileURLToPath(import.meta.url));
const skillDir = path.resolve(scriptDir, "..");
const libDir = resolveLibraryDir(skillDir, root);
const packagedLib = path.join(skillDir, "library");
const libIsPackaged = !!libDir && path.resolve(libDir) === path.resolve(packagedLib);
/** 共享手册库：只读、不校验内容（由 PR 审核把关），只用来统计和提示同名 */
const shared = libDir ? readManualsFrom(libDir, libDir, { skipTopLevelFiles: true }).filter((b) => !b.error) : [];
/** 打印一条能直接粘去跑的脚本命令（相对当前目录，带空格时加引号） */
const cmd = (name) => {
  let rel = toPosix(path.relative(process.cwd(), path.join(scriptDir, name)));
  if (/^[\w./-]+$/.test(rel)) return `node ${rel}`;
  return `node "${rel}"`;
};

const sharedByName = new Map(shared.map((b) => [String(b.name || "").toLowerCase(), b]));
const isShadowed = (b) => sharedByName.has(String(b.name || "").toLowerCase());
const activeBooks = books.filter((b) => !b.error && !isShadowed(b));

if (!fs.existsSync(manualsDir)) {
  notes.push(`还没有 manuals/ 目录，用 \`${cmd("new.mjs")} <场景名> --id <英文id>\` 建第一本`);
} else if (books.length === 0) {
  notes.push("manuals/ 里还没有手册");
}

const seen = new Map();
for (const book of books) {
  const { rel, name, description, body, mtime } = book;

  if (book.error) {
    problems.push(`${rel}：读不出来 → ${book.error}`);
    continue;
  }

  if (isShadowed(book)) {
    const hit = sharedByName.get(String(name || "").toLowerCase());
    notes.push(`${rel}：与共享手册同名（${toPosix(path.join(libDir, hit.rel))}）——同名时共享优先，私有这本不生效（删掉或改名）`);
    continue;
  }

  if (book.format === "legacy") {
    notes.push(`${rel}：还是旧格式 SKILL.md，建议改名为 <id>.md（或 MANUAL.md）（这样平台不会把它当独立技能）`);
  }

  if (!name) problems.push(`${rel}：frontmatter 缺 name`);
  else if (!NAME_RE.test(name)) problems.push(`${rel}：name 只能用小写字母/数字/连字符 → ${name}`);
  else if (name.startsWith("todo-")) problems.push(`${rel}：name 还是占位值 ${name}，改成有意义的英文 id`);
  else if (seen.has(name)) problems.push(`${rel}：name 与 ${seen.get(name)} 重复 → ${name}`);
  else seen.set(name, rel);
  if (name && /-\d+$/.test(name)) {
    notes.push(`${rel}：name 以数字结尾（${name}），可能是副本——考虑合并或删掉一份`);
  }

  if (!description) problems.push(`${rel}：frontmatter 缺 description（机器列表和检索要用）`);
  else if (description.includes("【") || /TODO/.test(description))
    notes.push(`${rel}：description 还是占位文字，建议写清场景、用户会怎么说（不卡交付）`);
  else if (description.length < 10) notes.push(`${rel}：description 太短，机器可能匹配不上`);

  // 双语 lint（决策 C）：私有手册只警告，不卡交付；武器库豁免
  if (!isExp(book)) {
    const bi = assessBilingual(book);
    if (!bi.ok) for (const p of bi.problems) notes.push(`${rel}：${p}（私有手册只警告；建议补中英双语 keywords + 任务情境 when）`);
  }

  // 武器库：附属资源，轻检查（parent 在、被附属的作业手册存在），不查做法/交付要求/体量
  if (isExp(book)) {
    if (!book.parent) problems.push(`${rel}：武器库（kind: experience）缺 parent（要写它附属的作业手册 id）`);
    else {
      const known = new Set([...activeBooks, ...shared].filter((b) => !isExp(b)).map((b) => String(b.name || "").toLowerCase()));
      if (!known.has(String(book.parent).toLowerCase())) {
        notes.push(`${rel}：parent「${book.parent}」没找到对应的作业手册（共享库还没更新时也会这样；确认一下 id）`);
      }
    }
    if (!/^#{1,6}\s/m.test(body)) notes.push(`${rel}：正文没分类型块（建议按类型「## 海报」分组，一条经验一个三级标题）`);
    // 索引区间软提示：目录 / 摘要 / 开头写的「G01–G10」等区间，与正文实际标题编号对不上时提醒（不阻断）
    checkExpIndexRange(rel, body, notes);
    checkExpMatrix(rel, body, notes);
    continue;
  }
  if (book.kind && !isExp(book)) notes.push(`${rel}：kind=${book.kind} 不认识（目前只认 experience，其余按作业手册处理）`);

  // 新模板：何时用 + SOP（四步）/ 步骤 / 做法 任一；旧模板（前置条件）也认
  const missing = ["何时用"].filter((s) => !body.includes(s));
  if (!/步骤|SOP|做法|前置条件/.test(body)) missing.push("步骤/SOP");
  if (missing.length >= 1) notes.push(`${rel}：正文少了 ${missing.map((s) => `「${s}」`).join("")}（若是工具类 / 维护参考手册可忽略）`);

  if (/^#{1,6}\s.*步骤/m.test(body) && !/交付|成品|结果|怎么算成功/.test(body)) {
    notes.push(`${rel}：步骤里没说做完交付什么（成品 / 路径 / 结果），下一个 agent 不知道做到哪交`);
  }

  // 体量上限：只提示，不卡交付（实测主手册 35–123 行、武器库 137–139 行，才把早期 60 行的口子放到 150）
  const bodyLines = body.split(/\r?\n/).filter((l) => l.trim() !== "").length;
  if (bodyLines > 150) {
    notes.push(`${rel}：正文 ${bodyLines} 行，超过 150 行上限——先压缩，或拆成多本手册`);
  }
  const stepCount = countSteps(body);
  if (stepCount > 7) {
    notes.push(`${rel}：步骤 ${stepCount} 步，超过 7 步上限——先合并，或拆成多本手册`);
  }

  if (/⚠️\s*(未验证|状态：未验证)/.test(body) && !description.includes("未验证")) {
    notes.push(`${rel}：正文标了「未验证」，description 末尾也该加「（未验证）」，免得下一个 agent 直接照做`);
  }
  checkV3Slots(rel, body, notes, book);
  REF_RE.lastIndex = 0;
  let m;
  while ((m = REF_RE.exec(body))) {
    let ref = m[1].trim();
    // 反引号里常见「命令 + 路径」写法（如 node tools/install.mjs）：先剥命令行前缀，只查路径本身
    ref = ref.replace(/^(?:(?:node|npx|python3?|npm|pnpm|yarn|bun|deno|uv)\s+)+/i, "").trim();
    if (!ref || /^(https?:)?\/\//.test(ref) || ref.startsWith("mailto:")) continue;
    const shown = ref; // 提示里打印手册里原来的写法
    // `~/…` 是用户主目录写法（如 ~/.codex/skills/...）：按当前用户主目录展开再核
    if (ref === "~" || /^~[\\/]/.test(ref)) ref = path.join(os.homedir(), ref.slice(1));
    // 占位符/通配符不算真引用（如 data/<日期>/x.json、assets/*.mp4）
    if (/[<>*{}…$]/.test(ref)) continue;
    // 只由扩展名组成的串（如 `.mjs/.md/.json`）是列举，不是文件路径
    if (ref.split(/[\\/]+/).every((seg) => /^\.[A-Za-z0-9]+$/.test(seg))) continue;
    // 引用可能相对手册自己、项目根，或 skill 安装目录（共享手册里的 references/…、scripts/…），任一存在就算对
    const candidates = [path.resolve(path.dirname(book.file), ref), path.resolve(root, ref), path.resolve(skillDir, ref)];
    if (!candidates.some((p) => fs.existsSync(p))) {
      notes.push(`${rel}：引用的文件不存在（若是示例可写占位符）→ ${shown}`);
    }
  }
  void mtime;
}

// 双语 lint：只对「随技能包发的那份共享库」强制（决策 C）；外部指定的共享库（测试/自定义）不强制，避免误伤
if (libIsPackaged) {
  for (const s of shared) {
    if (isExp(s)) continue;
    const bi = assessBilingual(s);
    if (!bi.ok) for (const p of bi.problems) problems.push(`共享手册 ${s.rel}：${p}（共享库强制中英双语 keywords + 任务情境 when）`);
    checkV3Slots(`共享手册 ${s.rel}`, s.body, notes, s);
  }
}

// 元数据治理：domain / category / status / superseded_by + 关键词撞车 + 疑似重复手册（软提示不卡交付；errors 才拦）
{
  const govDocs = [...activeBooks, ...shared].filter((b) => !isExp(b));
  const knownIds = new Set(govDocs.map((b) => String(b.name || "").toLowerCase()).filter(Boolean));
  const tagOf = (b) => (books.includes(b) ? b.rel : `共享手册 ${b.rel}`);
  for (const b of govDocs) {
    const gi = governanceIssues(b, { knownIds });
    for (const e of gi.errors) problems.push(`${tagOf(b)}：${e}`);
    for (const w of gi.warns) notes.push(`${tagOf(b)}：${w}`);
  }
  // 关键词撞车：同一个词被 ≥2 本共用（只给一行汇总，不逐个刷屏）
  const kwOwners = new Map();
  for (const b of govDocs) {
    for (const kw of new Set(asList(b.keywords).map((x) => String(x).trim().toLowerCase()).filter((x) => x.length >= 2))) {
      if (!kwOwners.has(kw)) kwOwners.set(kw, new Set());
      kwOwners.get(kw).add(String(b.name || b.rel));
    }
  }
  const sharedKw = [...kwOwners.entries()].filter(([, v]) => v.size >= 2).sort((a, b) => b[1].size - a[1].size || a[0].localeCompare(b[0]));
  if (sharedKw.length) {
    const top = sharedKw.slice(0, 8).map(([k, v]) => `「${k}」×${v.size}`).join("、");
    notes.push(`keywords 有 ${sharedKw.length} 个词被 ≥2 本手册共用（如 ${top}）——跨领域词正常；若检索出现选本歧义，把其中一本改成更具体的说法`);
  }
  // 疑似重复手册：描述/场景/关键词的 token Jaccard ≥ 0.45，或两本 keywords 重合占较小一本的比例 ≥ 0.5
  const docTokens = new Map();
  for (const b of govDocs) {
    const text = `${b.title || ""} ${b.description || ""} ${b.when || ""} ${asList(b.keywords).join(" ")}`;
    docTokens.set(b, new Set(tokenize(text).map((t) => t.term)));
  }
  for (let i = 0; i < govDocs.length; i++) {
    for (let j = i + 1; j < govDocs.length; j++) {
      const A = govDocs[i], B = govDocs[j];
      const ta = docTokens.get(A), tb = docTokens.get(B);
      let inter = 0;
      for (const x of ta) if (tb.has(x)) inter++;
      const jac = inter / Math.max(1, ta.size + tb.size - inter);
      const ka = new Set(asList(A.keywords).map((x) => String(x).trim().toLowerCase()).filter(Boolean));
      const kb = new Set(asList(B.keywords).map((x) => String(x).trim().toLowerCase()).filter(Boolean));
      let ki = 0;
      for (const x of ka) if (kb.has(x)) ki++;
      const kr = ki / Math.max(1, Math.min(ka.size, kb.size));
      if (jac >= 0.45 || kr >= 0.5) {
        notes.push(`疑似重复手册：「${A.name}」和「${B.name}」（相似度 ${jac.toFixed(2)}、关键词重合 ${(kr * 100).toFixed(0)}%）——考虑合并，或在 when / 不要用于 里写清边界`);
      }
    }
  }
}

// 武器库合同卡（带「武器 id」的工具块）：id 合法 + 全库唯一（与 build-catalog 同一解析器、同一口径）
{
  const seenWeapon = new Map();
  for (const b of [...activeBooks, ...shared].filter((x) => isExp(x))) {
    for (const c of parseContractCards(b.body, { keepDuplicates: true })) {
      const isTableRow = /^\s*\|/.test(String(b.body.split(/\r?\n/)[c.line - 1] || ""));
      if (!NAME_RE.test(c.id)) problems.push(`${b.rel}：${isTableRow ? "工具表" : "合同卡"}「武器 id」只能是小写字母/数字/连字符 → ${c.id}`);
      if (seenWeapon.has(c.id)) problems.push(`${b.rel}：武器 id 与 ${seenWeapon.get(c.id)} 重复 → ${c.id}`);
      else seenWeapon.set(c.id, b.rel);
    }
    // 模板占位符（parseContractCards 会跳过）：只提示，不卡交付
    for (const ln of b.body.split(/\r?\n/)) {
      const m = /^-\s*武器\s*id\s*[:：]\s*(.+)$/.exec(ln.trim());
      if (m && /[【】<>{}…]/.test(m[1])) {
        notes.push(`${b.rel}：合同卡「武器 id」还是占位值（${m[1].trim()}），填成小写字母/数字/连字符；不卡交付`);
        break;
      }
    }
  }
}

// 武器表「配套卡」列：武器表每行要对得上一张同名卡（合同卡或手册型卡），表头要有「配套卡」列
// （防新增武器忘写卡 / 忘加配套卡列；旧骨架「工具与配套」武器库跳过）
{
  const rawCells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((s) => s.trim());
  for (const b of [...activeBooks, ...shared].filter((x) => isExp(x))) {
    const lines = String(b.body || "").split(/\r?\n/);
    const hi = lines.findIndex((l) => /^\|\s*工具\s*\|/.test(l));
    if (hi < 0 || !/^\s*\|/.test(lines[hi + 1] || "")) continue; // 旧骨架 / 没武器表
    const head = rawCells(lines[hi]).map((s) => s.replace(/\*\*/g, "").replace(/`/g, "").trim());
    if (!head.includes("工具简介")) continue; // 旧骨架（能力×工具矩阵 / 8 列工具表）跳过，只认现行「功能 × 武器」武器表
    if (!head.includes("配套卡")) problems.push(`${b.rel}：「一、武器表」缺「配套卡」列（每行要指到「二、武器配套」同名卡）`);
    const cardNames = new Set();
    for (const c of parseContractCards(b.body)) cardNames.add(c.name.trim().toLowerCase());
    for (const l of lines) { const m = /^\*\*(.+?)\*\*/.exec(l); if (m) cardNames.add(m[1].trim().toLowerCase()); }
    for (let k = hi + 2; k < lines.length && /^\s*\|/.test(lines[k]); k++) {
      const name = rawCells(lines[k])[0].replace(/\*\*/g, "").trim();
      if (!name || /^-+$/.test(name.replace(/\s/g, ""))) continue;
      if (/[【】<>{}…]/.test(name)) continue; // 模板占位行（不卡）
      if (!cardNames.has(name.toLowerCase())) problems.push(`${b.rel}：武器表行「${name}」在「二、武器配套」里没有同名卡`);
    }
  }
}

// 流水线清单（pipelines/*.yaml）引用校验：chapter / artifacts / produces / 武器合同卡 id / stops
for (const b of [...activeBooks, ...shared].filter((x) => !isExp(x))) checkPipelines(b.rel, b, problems, notes);

// 共享目录快照一致性（fresh / stale / invalid）：只查不自动改；过期/损坏提示重建 build-catalog
if (libIsPackaged) {
  const catalogPath = findCatalogPath(skillDir);
  const res = checkSnapshotConsistency({ skillDir, libDir, catalogPath });
  if (res.state === "stale") problems.push(`共享目录快照已过期（${res.problems.slice(0, 3).join("；")}）——跑 ${cmd("build-catalog.mjs")} 重建`);
  else if (res.state === "invalid") problems.push(`共享目录快照损坏/版本不符（${res.problems.slice(0, 3).join("；")}）——跑 ${cmd("build-catalog.mjs")} 重建`);
  else if (res.state === "absent") notes.push(`没有共享目录快照，跑 ${cmd("build-catalog.mjs")} 生成（检索会回退实时扫描共享库）`);
}

// 看板是否过期（--fix 时重建；修好了就不再算问题）
const panel = path.join(root, "看板.html");
if (books.length + shared.length > 0) {
  const newest = Math.max(...[...activeBooks, ...shared].map((b) => b.mtime.getTime()));
  const panelTime = fs.existsSync(panel) ? fs.statSync(panel).mtime.getTime() : 0;
  const stale = !panelTime
    ? ""
    : panelTime < newest
      ? "看板.html 比手册旧（忘了跑 finish.mjs 收尾？）"
      : "";
  if (!panelTime) {
    if (fix) {
      try {
        run("build.mjs");
        notes.push("已生成看板.html");
      } catch (err) {
        problems.push(`看板.html 不存在；生成失败：${err.message}`);
      }
    } else {
      notes.push(`没有看板.html（新装/新克隆常见），需要时跑 ${cmd("build.mjs")} 生成`);
    }
  }
  if (stale) {
    if (fix) {
      try {
        run("build.mjs");
        notes.push(`已重建看板（原来：${stale}）`);
      } catch (err) {
        problems.push(`${stale}；重建失败：${err.message}`);
      }
    } else {
      problems.push(stale);
    }
  }
} else if (fs.existsSync(panel) && fs.readFileSync(panel, "utf8").includes('class="book"')) {
  // 手册删光了，看板里还留着旧卡片
  if (fix) {
    run("build.mjs");
    notes.push("当前没有手册，已清空看板");
  } else {
    notes.push("看板.html 里还有旧手册（当前 0 本），跑 build.mjs 清空");
  }
}

/**
 * 武器库索引区间软提示：正文标题里的编号（如 ### G11、#### A01）实际范围，
 * 与文字里写的区间（如「G01–G10」「G11–G16」）取每个字母最宽的那段比对，不一致就提示（不阻断）。
 */
// 武器库「功能 × 工具矩阵」宽松校验（不阻断；旧骨架的能力 × 工具矩阵也认）：
// - 现行骨架（整本一张：行 = 工具、列 = 功能）：每行工具名要在工具表「工具」列或合同卡标题里找得到，一个工具只占一行
// - 旧骨架（行 = 能力、列 = 工具）：列名同样要在工具表 / 合同卡里找得到
function checkExpMatrix(rel, body, notes) {
  const lines = body.split(/\r?\n/);
  const rawCells = (l) => l.trim().replace(/^\|/, "").replace(/\|$/, "").split("|").map((c) => c.trim());
  const stripMd = (s) => String(s ?? "").replace(/\*\*/g, "").replace(/`/g, "").trim();
  const isSep = (cells) => cells.length > 0 && cells.every((c) => /^:?-{2,}:?$/.test(stripMd(c)));
  const tables = [];
  for (let i = 0; i < lines.length - 1; i++) {
    if (!/^\s*\|/.test(lines[i]) || !/^\s*\|/.test(lines[i + 1])) continue;
    const h = rawCells(lines[i]).map(stripMd);
    if (!(h.length >= 2) || !isSep(rawCells(lines[i + 1]))) continue;
    const headLine = i + 1;
    const rows = [];
    let k = i + 2;
    for (; k < lines.length && /^\s*\|/.test(lines[k]); k++) rows.push(rawCells(lines[k]));
    i = k - 1;
    const headNorm = h.map((x) => x.replace(/\s+/g, "").toLowerCase());
    if (/能力|需求/.test(h[0])) tables.push({ line: headLine, kind: "legacy", head: h, rows });
    else if (headNorm[0] === "工具" && !headNorm.includes("武器id")) tables.push({ line: headLine, kind: "grid", head: h, rows });
  }
  if (!tables.length) return; // 没有矩阵：不管
  const tokensOf = (s) => String(s).split("/").map((x) => stripMd(x).replace(/[（(].*$/, "").trim().toLowerCase()).filter(Boolean);
  const cards = parseContractCards(body);
  const allowed = new Set();
  for (const c of cards) for (const x of tokensOf(c.name)) allowed.add(x);
  if (!allowed.size) {
    notes.push(`${rel}：有武器矩阵但没找到工具表 / 合同卡（矩阵的行名 / 列名要和它们一字不差——工具表「工具」列写工具名，或在「各工具配套」写合同卡）`);
    return;
  }
  const matched = (name) => tokensOf(name).some((x) => allowed.has(x));
  // 跨手册入口行：行名写「《手册名》手册」只指路，不要求工具表 / 合同卡同名条（口径见 手册规范.md「跨手册入口」）
  const isHandbookRow = (name) => /^《[^》]+》手册$/.test(String(name || "").trim());
  for (const tbl of tables) {
    if (tbl.kind === "legacy") {
      for (const c of tbl.head.slice(1).filter(Boolean)) {
        if (matched(c)) continue;
        notes.push(`${rel}：第 ${tbl.line} 行矩阵列「${c}」在工具表 / 合同卡里没找到同名条（列名与工具表「工具」列或合同卡标题要一字不差，带 / 的按其中任一段匹配）`);
      }
      continue;
    }
    const seen = new Set();
    for (const r of tbl.rows) {
      const name = stripMd(r[0] || "");
      if (!name) continue;
      const key = name.toLowerCase();
      if (seen.has(key)) notes.push(`${rel}：第 ${tbl.line} 行矩阵里工具「${name}」占了不止一行（一个工具只占一行）`);
      seen.add(key);
      if (isHandbookRow(name) || matched(name)) continue;
      notes.push(`${rel}：第 ${tbl.line} 行矩阵里「${name}」这一行在工具表 / 合同卡里没找到同名条（行名与工具表「工具」列或合同卡标题要一字不差，带 / 的按其中任一段匹配）`);
    }
  }
}

function checkExpIndexRange(rel, body, notes) {
  const actual = new Map();
  for (const line of body.split(/\r?\n/)) {
    const hm = /^#{1,6}\s+([A-Z])(\d{1,2})\b/.exec(line);
    if (!hm) continue;
    const letter = hm[1];
    const n = Number(hm[2]);
    const cur = actual.get(letter);
    if (!cur) actual.set(letter, { min: n, max: n });
    else {
      cur.min = Math.min(cur.min, n);
      cur.max = Math.max(cur.max, n);
    }
  }
  if (!actual.size) return;
  const declared = new Map();
  const re = /\b([A-Z])(\d{1,2})\s*[–—~～-]\s*(?:\1)?(\d{1,2})\b/g;
  let m;
  while ((m = re.exec(body))) {
    const letter = m[1];
    const a = Number(m[2]);
    const b = Number(m[3]);
    if (b < a || !actual.has(letter)) continue;
    const cur = declared.get(letter);
    if (!cur) declared.set(letter, { min: a, max: b });
    else {
      cur.min = Math.min(cur.min, a);
      cur.max = Math.max(cur.max, b);
    }
  }
  for (const [letter, d] of declared) {
    const act = actual.get(letter);
    if (d.min !== act.min || d.max !== act.max) {
      const fmt = (x) => `${letter}${String(x).padStart(2, "0")}`;
      notes.push(`${rel}：索引区间写 ${fmt(d.min)}–${fmt(d.max)}，正文实际 ${fmt(act.min)}–${fmt(act.max)}（软提示：核对目录 / 摘要的编号区间）`);
    }
  }
}

/**
 * 流水线清单（<手册目录>/pipelines/*.yaml）引用校验：只解析我们用到的子集（顶层 id / stages / artifacts / stops / extensions），零依赖。
 * 校验：id 与文件名一致、stage 的 chapter 文件存在、produces 在 artifacts 里、artifact 文件存在、weapons 是武器库里合同卡的武器 id、
 * stops 与 stages 里 stop: confirm 的列表一致。
 */
function parsePipelineYaml(text) {
  const out = { id: "", stages: [], artifacts: {}, stops: [], extensionsWeapons: "" };
  const scalar = (v) => {
    let s = String(v || "").replace(/\s+#.*$/, "").trim();
    if ((s.startsWith('"') && s.endsWith('"')) || (s.startsWith("'") && s.endsWith("'"))) s = s.slice(1, -1);
    return s;
  };
  const list = (v) => {
    const s = scalar(v);
    if (!s) return [];
    if (/^\[.*\]$/.test(s)) return s.slice(1, -1).split(",").map((x) => scalar(x)).filter(Boolean);
    return [s];
  };
  let section = "";
  let cur = null;
  for (const raw of String(text || "").replace(/\r\n?/g, "\n").split("\n")) {
    if (!raw.trim() || /^\s*#/.test(raw)) continue;
    const indent = raw.match(/^ */)[0].length;
    const line = raw.trim();
    if (indent === 0) {
      const m = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
      if (!m) continue;
      const key = m[1];
      if (key === "id") { out.id = scalar(m[2]); section = ""; }
      else if (key === "stops") { out.stops = list(m[2]); section = ""; }
      else if (["stages", "artifacts", "extensions"].includes(key)) section = key;
      else section = "";
      continue;
    }
    if (section === "stages") {
      const sm = /^-\s+([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
      if (sm && indent <= 2) {
        cur = { id: "", chapter: "", produces: "", weapons: [], skills: [], stop: "none" };
        out.stages.push(cur);
        cur[sm[1]] = sm[1] === "weapons" || sm[1] === "skills" ? list(sm[2]) : scalar(sm[2]);
        continue;
      }
      if (cur && indent >= 4) {
        const kv = /^([A-Za-z0-9_]+):\s*(.*)$/.exec(line);
        if (kv) cur[kv[1]] = kv[1] === "weapons" || kv[1] === "skills" ? list(kv[2]) : scalar(kv[2]);
      }
    } else if (section === "artifacts") {
      const am = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
      if (am) out.artifacts[am[1]] = scalar(am[2]);
    } else if (section === "extensions") {
      const em = /^([A-Za-z0-9_-]+):\s*(.*)$/.exec(line);
      if (em && em[1] === "weapons") out.extensionsWeapons = scalar(em[2]);
    }
  }
  return out;
}

function checkPipelines(rel, book, problems, notes) {
  const dir = path.dirname(book.file);
  const pdir = path.join(dir, "pipelines");
  if (!fs.existsSync(pdir)) return;
  let files = [];
  try {
    files = fs.readdirSync(pdir).filter((f) => /\.ya?ml$/i.test(f) && !/^_/.test(f)).sort();
  } catch {
    return;
  }
  if (!files.length) return;
  const dirExps = [...activeBooks, ...shared].filter((b) => isExp(b) && path.resolve(path.dirname(b.file)) === path.resolve(dir));
  const cards = dirExps.flatMap((e) => parseContractCards(e.body));
  const cardIds = new Set(cards.map((c) => c.id.toLowerCase()));
  if (!cards.length && dirExps.length) notes.push(`${rel}：武器库还没有带「武器 id」的合同卡 / 工具表行，pipelines 的 weapons 引用暂不核对（新武器库按合同卡或工具表写）`);
  for (const f of files) {
    const fp = path.join(pdir, f);
    let p;
    try {
      p = parsePipelineYaml(fs.readFileSync(fp, "utf8"));
    } catch (err) {
      problems.push(`${rel}：pipelines/${f} 读不出来 → ${err.message}`);
      continue;
    }
    const base = f.replace(/\.ya?ml$/i, "");
    if (p.id && p.id !== base) problems.push(`${rel}：pipelines/${f} 的 id「${p.id}」与文件名不一致`);
    if (!p.stages.length) {
      problems.push(`${rel}：pipelines/${f} 没有 stages`);
      continue;
    }
    const seen = new Set();
    for (const st of p.stages) {
      const sid = st.id || "(缺 id)";
      if (!st.id) problems.push(`${rel}：pipelines/${f} 有 stage 缺 id`);
      else if (seen.has(st.id)) problems.push(`${rel}：pipelines/${f} stage id 重复 → ${st.id}`);
      seen.add(st.id);
      if (!st.chapter) problems.push(`${rel}：pipelines/${f} stage ${sid} 缺 chapter`);
      else if (!fs.existsSync(path.resolve(dir, st.chapter))) problems.push(`${rel}：pipelines/${f} stage ${sid} 的 chapter 不存在 → ${st.chapter}`);
      if (!st.produces) problems.push(`${rel}：pipelines/${f} stage ${sid} 缺 produces`);
      else if (!(st.produces in p.artifacts)) problems.push(`${rel}：pipelines/${f} stage ${sid} 的 produces「${st.produces}」不在 artifacts 里`);
      if (!["confirm", "report", "none"].includes(st.stop || "none")) problems.push(`${rel}：pipelines/${f} stage ${sid} 的 stop 只能是 confirm / report / none → ${st.stop}`);
      for (const wid of st.weapons || []) {
        if (cardIds.size && !cardIds.has(String(wid).toLowerCase())) problems.push(`${rel}：pipelines/${f} stage ${sid} 的武器「${wid}」在武器库合同卡 / 工具表里找不到（要对上武器 id）`);
      }
    }
    for (const [k, relPath] of Object.entries(p.artifacts)) {
      if (!relPath) { problems.push(`${rel}：pipelines/${f} artifacts.${k} 没写文件`); continue; }
      if (/[<>*{}…$]/.test(relPath)) continue;
      if (!fs.existsSync(path.resolve(dir, relPath))) problems.push(`${rel}：pipelines/${f} artifacts.${k} 的文件不存在 → ${relPath}`);
    }
    const expectStops = p.stages.filter((s) => s.stop === "confirm").map((s) => s.id);
    const gotStops = p.stops || [];
    const same = expectStops.length === gotStops.length && expectStops.every((x) => gotStops.includes(x));
    if (!same) problems.push(`${rel}：pipelines/${f} 的 stops（${gotStops.join(", ") || "空"}）与 stages 里 stop: confirm 的（${expectStops.join(", ") || "空"}）不一致`);
  }
}

/**
 * 模板 v3 槽位软校验（只查标题为「… · 作业手册」的主手册；参考 / 维护手册不套）：
 * 头部「本手册的交付」、通用规则块（且与 SKILL.md 单源一致）、每步「做什么 / 交付」、回执带「检索词」、§四 对表 3–7 条。
 * 只提示、不卡交付；共享书库由 test/smoke.mjs 硬断言全过。
 */
function checkV3Slots(rel, body, notes, book) {
  if (!/^#\s+.+·\s*作业手册\s*$/m.test(body)) return;
  if (String(book?.category || "").trim() === "项目维护") return; // 维护 / 参考手册不套任务模板
  const missing = [];
  if (!body.includes("本手册的交付")) missing.push("头部「**本手册的交付**」");
  if (!/^>\s*\*\*通用规则/m.test(body)) missing.push("§二「通用规则」块（引用块）");
  else {
    const canon = readRulesBlock(skillDir);
    if (!canon) notes.push(`${rel}：通用规则块无法校验——SKILL.md 里找不到「通用规则」单源块`);
    else if (book?.name) {
      const ls = body.replace(/\r\n/g, "\n").split("\n");
      const st = ls.findIndex((l) => /^>\s*\*\*通用规则/.test(l));
      let en = st;
      while (en < ls.length && /^>/.test(ls[en])) en++;
      if (ls.slice(st, en).join("\n") !== fillRulesBlock(canon, String(book.name)))
        notes.push(`${rel}：通用规则块与 SKILL.md 单源不一致（跑 finish.mjs 自动同步）`);
    }
  }
  if (!body.includes("检索词：")) missing.push("回执里的「检索词：」");
  const lines = body.split(/\r?\n/);
  const sopStart = lines.findIndex((l) => /^##\s+.*\bSOP\b/.test(l));
  if (sopStart >= 0) {
    const blocks = [];
    let cur = null;
    for (let i = sopStart + 1; i < lines.length; i++) {
      if (/^##\s/.test(lines[i])) break;
      if (/^\d+\.\s/.test(lines[i])) {
        cur = { line: i + 1, text: lines[i] };
        blocks.push(cur);
      } else if (cur) cur.text += "\n" + lines[i];
    }
    const bad = blocks.filter((b) => !/做什么/.test(b.text) || !/交付/.test(b.text));
    if (blocks.length && bad.length) missing.push(`每步「做什么 / 交付」（缺 ${bad.length}/${blocks.length} 步，如第 ${bad[0].line} 行）`);
  }
  const tStart = lines.findIndex((l) => /^##\s+.*交付前对表/.test(l));
  if (tStart >= 0) {
    let n = 0;
    for (let i = tStart + 1; i < lines.length && !/^##\s/.test(lines[i]); i++) if (/^\d+\.\s/.test(lines[i])) n++;
    if (n < 3 || n > 7) notes.push(`${rel}：§四 交付前对表有 ${n} 条（模板口径 3–7 条）`);
  }
  if (missing.length) notes.push(`${rel}：模板 v3 槽位缺 ${missing.join("、")}（软提示，不卡交付）`);
}

/** 数「步骤 / SOP」节里的顶层编号条目；没有就返回 0 */
function countSteps(body) {
  const lines = body.split(/\r?\n/);
  const start = lines.findIndex((l) => /^#{1,6}\s.*(步骤|SOP)/.test(l));
  if (start < 0) return 0;
  let n = 0;
  for (let i = start + 1; i < lines.length; i++) {
    if (/^#{1,6}\s/.test(lines[i])) break;
    if (/^\d+\.\s/.test(lines[i])) n++;
  }
  return n;
}

function run(script) {
  const here = path.dirname(fileURLToPath(import.meta.url));
  execFileSync(process.execPath, [path.join(here, script)], { cwd: root, stdio: "inherit" });
}

const stamp = new Date().toLocaleString("zh-CN", { hour12: false });
console.log(`Agent Playbook 自检  ${stamp}${skillVersion(scriptDir) ? `  (v${skillVersion(scriptDir)})` : ""}`);
console.log(`项目：${toPosix(root)}`);
const expCount = [...activeBooks, ...shared].filter(isExp).length;
const docBooks = activeBooks.filter((b) => !isExp(b)).length;
const docShared = shared.filter((b) => !isExp(b)).length;
const allDocs = [...activeBooks, ...shared].filter((b) => !isExp(b));
const nBundle = allDocs.filter((b) => String(b.type || "").trim() === "整包手册").length;
const nBasic = allDocs.filter((b) => String(b.type || "").trim() === "基础功能手册").length;
const typePart = nBundle + nBasic ? `（整包 ${nBundle} · 基础功能 ${nBasic}）` : "";
console.log(`手册：私有 ${docBooks} 本 · 共享 ${docShared} 本${typePart}${expCount ? ` · 武器库 ${expCount} 本` : ""}${libDir ? `（${toPosix(libDir)}）` : "（未挂共享库）"}`);
for (const p of problems) console.log(`  [!!] ${p}`);
for (const n of notes) console.log(`  [..] ${n}`);
if (problems.length === 0) console.log("  [OK] 结构、frontmatter、引用、看板均正常");
console.log("-".repeat(48));
console.log(`结论：${problems.length === 0 ? "正常" : `有 ${problems.length} 处需要处理`}`);

process.exit(problems.length === 0 ? 0 : 1);

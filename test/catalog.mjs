#!/usr/bin/env node
/**
 * 共享目录快照 + 安装/更新 的自动化测试（方案 §9 步骤7 / 任务步骤6）。
 *
 *   node test/catalog.mjs
 *
 * 覆盖：
 *   ① magpie 全包复制 → 快照存在、list 能读到
 *   ③ 软链接安装（.agents/skills 软链到 .config/magpie 真实包）能读快照
 *   ④ copy 安装（.claude/skills 真实目录）能读快照
 *   ⑤ 更新技能包：旧快照过期→回退扫描（不崩）；重打包后快照替换为新的→fresh
 *   ⑥ 更新技能包不动私有数据目录
 *   ⑦ 任意项目目录（无 manuals）调用能读到技能目录里的快照
 *   ⑧ 删快照 → 明确降级告警、不崩、不清空
 *   外加：build-catalog 幂等；共享双语 lint（缺 keywords 报错）vs 私有（只警告）
 *
 * ② Vercel `npx skills add` 是否过滤 generated/：需要联网，默认跳过。
 *    设置 AP_TEST_NPX=1 才跑；实测结论（v1.10.1，2026-12-10）：不过滤，generated 随包复制。
 *
 * 纯 Node、零依赖；除 AP_TEST_NPX=1 外不联网。退出码 0 = 全过。
 */
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { parseContractCards } from "../skills/agent-playbook/scripts/lib.mjs";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const skillSrc = path.join(repo, "skills", "agent-playbook");

let passed = 0;
const failures = [];
function ok(name, cond, detail = "") {
  if (cond) { passed++; console.log(`  ok   ${name}`); }
  else { failures.push(`${name}${detail ? ` — ${detail}` : ""}`); console.log(`  FAIL ${name}${detail ? ` — ${detail}` : ""}`); }
}

/** 跑一个脚本，捕获 stdout/stderr。home 用 USERPROFILE+HOME 模拟不同的「家目录」。 */
function runNode(scriptPath, args = [], { cwd, home, env = {} } = {}) {
  const e = { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1", ...env };
  if (home) { e.USERPROFILE = home; e.HOME = home; }
  const r = spawnSync(process.execPath, [scriptPath, ...args], { cwd, encoding: "utf8", env: e });
  return { code: r.status ?? 1, out: r.stdout || "", err: r.stderr || "" };
}
function runList(installDir, args, opts) {
  return runNode(path.join(installDir, "scripts", "list.mjs"), args, opts);
}
function parseListJson(r) {
  try { return JSON.parse(r.out); } catch { return null; }
}

/** 复制整包技能到目标目录（模拟 magpie 全包复制 / 安装）。 */
function copySkill(dest) {
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.cpSync(skillSrc, dest, { recursive: true });
}

const fm = (name, desc, extra = "") => `---\nname: ${name}\ndescription: ${desc}\n${extra}---\n\n# 标题\n\n## 何时用\n\n- 测试\n\n## 前置条件\n\n- 无\n\n## 步骤\n\n1. 做一件事\n   - 交付：成功\n`;

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ap-catalog-"));
try {
  // ---------- 0. 仓库里就有快照，且幂等 ----------
  console.log("快照就绪与幂等");
  const repoCatalog = path.join(skillSrc, "generated", "catalog.shared.json");
  let r = runNode(path.join(skillSrc, "scripts", "build-catalog.mjs"), [], { cwd: repo });
  ok("build-catalog 成功", r.code === 0, r.err.split("\n")[0]);
  ok("生成 generated/catalog.shared.json", fs.existsSync(repoCatalog));
  let cat = null;
  try { cat = JSON.parse(fs.readFileSync(repoCatalog, "utf8")); } catch { /* ignore */ }
  ok("快照字段齐全（版本 + documents 数组）", !!cat && cat.catalog_version && cat.retriever_version && cat.schema_version && Array.isArray(cat.documents));
  ok(
    "快照文档带 type，共享 9 本都有类型（整包 2 · 基础功能 7）",
    !!cat && cat.documents.every((d) => typeof d.type === "string") && cat.documents.filter((d) => d.type === "整包手册").length === 2 && cat.documents.filter((d) => d.type === "基础功能手册").length === 7,
    JSON.stringify(cat?.documents?.map((d) => `${d.id}:${d.type}`)),
  );
  ok("快照文档含相对路径、无绝对路径", !!cat && cat.documents.every((d) => d.path && !/[A-Za-z]:[\\/]/.test(d.path) && !d.path.startsWith("/")));
  const ffWeapon = cat?.weapons?.find((w) => w.id === "ffmpeg");
  const thWeapon = cat?.weapons?.find((w) => w.id === "threejs");
  ok(
    "快照武器含 matrix_cols（矩阵功能列名）：ffmpeg 含「剪辑」列、threejs 含「GLTF」列",
    !!ffWeapon && Array.isArray(ffWeapon.matrix_cols) && ffWeapon.matrix_cols.some((c) => String(c).startsWith("剪辑")) &&
      !!thWeapon && Array.isArray(thWeapon.matrix_cols) && thWeapon.matrix_cols.some((c) => String(c).includes("GLTF")),
    JSON.stringify([ffWeapon?.matrix_cols?.slice(0, 2), thWeapon?.matrix_cols])
  );
  ok(
    "已删除的 OpenFilm 不在快照武器里",
    !cat?.weapons?.some((w) => /openfilm/i.test(`${w.id || ""} ${w.name || ""} ${w.parent || ""}`)),
    JSON.stringify((cat?.weapons || []).map((w) => w.id).filter((id) => /film/i.test(String(id))))
  );
  const remotionWeapon = cat?.weapons?.find((w) => w.id === "remotion");
  const cineticWeapon = cat?.weapons?.find((w) => w.id === "cinetic-studio");
  const shotWeapon = cat?.weapons?.find((w) => w.id === "video-shotcraft");
  const azureWeapon = cat?.weapons?.find((w) => w.id === "azure-tts");
  ok(
    "快照武器含 matrix_marks（格子档位）：Remotion 总装 ★ / 纯动效 ○、Cinetic Studio 纯动效 / 知识讲解 ★、video-shotcraft 镜头语言 ★、同级列云端转写 ○",
    remotionWeapon?.matrix_marks?.["整条实拍信息流 / 总装"] === "★" &&
      remotionWeapon?.matrix_marks?.["纯动效 / 知识讲解"] === "○" &&
      cineticWeapon?.matrix_marks?.["纯动效 / 知识讲解"] === "★" &&
      shotWeapon?.matrix_marks?.["电影感产品片 / 镜头语言"] === "★" &&
      azureWeapon?.matrix_marks?.["云端转写"] === "○",
    JSON.stringify([remotionWeapon?.matrix_marks, cineticWeapon?.matrix_marks, shotWeapon?.matrix_marks, azureWeapon?.matrix_marks])
  );
  const parsedMarks = parseContractCards([
    "| 工具 | 工具简介 | 功能 A | 功能 B | 功能 C |",
    "|---|---|---|---|---|",
    "| 工具甲 | 简介甲 | ★ 首选活 | ○ 同级活 | — |",
    "| 工具乙 | 简介乙 | △ 换线活 | — | 无标活 |",
    "",
    "**工具甲** ○（补充）",
    "- 武器 id：tool-a",
    "- 干什么：甲",
    "",
    "**工具乙** △（补充）",
    "- 武器 id：tool-b",
    "- 干什么：乙",
  ].join("\n"));
  const markA = parsedMarks.find((c) => c.id === "tool-a");
  const markB = parsedMarks.find((c) => c.id === "tool-b");
  ok(
    "解析器：matrixMarks 按列名收格首档位（★ / ○ / △）；无标格不进 matrixMarks，列名仍在 matrixCols",
    JSON.stringify(markA?.matrixMarks) === JSON.stringify({ "功能 A": "★", "功能 B": "○" }) &&
      JSON.stringify(markB?.matrixMarks) === JSON.stringify({ "功能 A": "△" }) &&
      markB?.matrixCols?.includes("功能 C"),
    JSON.stringify([markA?.matrixMarks, markB?.matrixMarks, markB?.matrixCols])
  );
  const before = fs.readFileSync(repoCatalog, "utf8");
  r = runNode(path.join(skillSrc, "scripts", "build-catalog.mjs"), [], { cwd: repo });
  ok("幂等：第二遍无变化", r.code === 0 && fs.readFileSync(repoCatalog, "utf8") === before && /无变化/.test(r.out));

  // ---------- ① magpie 全包复制 ----------
  console.log("① magpie 全包复制 → 快照随包落地");
  const magHome = path.join(tmp, "maghome");
  const magSkill = path.join(magHome, ".config", "magpie", "library", "skills", "agent-playbook");
  copySkill(magSkill);
  ok("全包复制后 generated/catalog.shared.json 存在", fs.existsSync(path.join(magSkill, "generated", "catalog.shared.json")));
  const magProj = path.join(tmp, "magproj");
  fs.mkdirSync(magProj, { recursive: true });
  fs.writeFileSync(path.join(magProj, "package.json"), "{}\n");
  r = runList(magSkill, ["剪个片", "--json"], { cwd: magProj, home: magHome });
  let j = parseListJson(r);
  ok("magpie 安装：list 读到快照(fresh)并召回 ai-editing", r.code === 0 && j && j.catalog_state === "fresh" && j.candidates.some((c) => c.id === "ai-editing"), (j && j.catalog_state) || r.err.split("\n")[0]);

  // ---------- ③ 软链接安装 ----------
  console.log("③ 软链接安装（.agents/skills → .config/magpie 真实包）");
  const linkHome = path.join(tmp, "linkhome");
  const linkTarget = path.join(linkHome, ".config", "magpie", "library", "skills", "agent-playbook");
  copySkill(linkTarget);
  const linkParent = path.join(linkHome, ".agents", "skills");
  fs.mkdirSync(linkParent, { recursive: true });
  const linkPath = path.join(linkParent, "agent-playbook");
  let symlinkOk = true;
  try {
    fs.symlinkSync(linkTarget, linkPath, process.platform === "win32" ? "junction" : "dir");
  } catch (e) {
    symlinkOk = false;
    console.log(`  (skip) 无法创建软链接：${e.code || e.message}`);
  }
  if (symlinkOk) {
    const linkProj = path.join(tmp, "linkproj");
    fs.mkdirSync(linkProj, { recursive: true });
    r = runList(linkPath, ["写条口播文案", "--json"], { cwd: linkProj, home: linkHome });
    j = parseListJson(r);
    ok("软链安装：通过软链调用能读快照并召回 writing", r.code === 0 && j && j.catalog_state === "fresh" && j.candidates.some((c) => c.id === "writing"), (j && j.catalog_state) || r.err.split("\n")[0]);
  }

  // ---------- ④ copy 安装 + ⑦ 任意项目目录 ----------
  console.log("④ copy 安装（.claude/skills 真实目录）＋ ⑦ 任意项目目录调用");
  const copyHome = path.join(tmp, "copyhome");
  const copySkillDir = path.join(copyHome, ".claude", "skills", "agent-playbook");
  copySkill(copySkillDir);
  const anyProj = path.join(tmp, "任意项目 有空格");
  fs.mkdirSync(anyProj, { recursive: true });
  fs.writeFileSync(path.join(anyProj, "package.json"), "{}\n");
  r = runList(copySkillDir, ["生图提示词怎么写", "--json"], { cwd: anyProj, home: copyHome });
  j = parseListJson(r);
  ok("copy 安装：能读快照并召回 ai-gen", r.code === 0 && j && j.catalog_state === "fresh" && j.candidates.some((c) => c.id === "ai-gen"), (j && j.catalog_state) || r.err.split("\n")[0]);
  ok("⑦ 任意项目目录（含空格）能读到技能目录里的快照", r.code === 0 && j && j.catalog_state === "fresh");

  // ---------- ⑤ 更新技能包：旧快照过期 → 回退扫描；重打包 → 新快照替换 ----------
  console.log("⑤ 更新技能包：旧快照过期→回退扫描不崩；重打包后快照替换为新的");
  const upHome = path.join(tmp, "uphome");
  const upSkill = path.join(upHome, ".claude", "skills", "agent-playbook");
  copySkill(upSkill);
  const upProj = path.join(tmp, "upproj");
  fs.mkdirSync(upProj, { recursive: true });
  fs.writeFileSync(path.join(upProj, "package.json"), "{}\n");
  // 模拟「更新把版本号提了、但快照没跟着重建」→ 运行时按版本判 stale，回退实时扫描（不静默用旧）
  const upVersionJson = path.join(upSkill, "version.json");
  const upVersion = JSON.parse(fs.readFileSync(upVersionJson, "utf8"));
  upVersion.version = "0.99.0";
  fs.writeFileSync(upVersionJson, JSON.stringify(upVersion, null, 2) + "\n", "utf8");
  r = runList(upSkill, ["剪个片", "--json"], { cwd: upProj, home: upHome });
  j = parseListJson(r);
  ok("版本变了但快照没重建 → stale，回退实时扫描仍召回 ai-editing 不崩", r.code === 0 && j && j.catalog_state === "stale" && j.candidates.some((c) => c.id === "ai-editing"), (j && j.catalog_state) || r.err.split("\n")[0]);
  ok("stale 时有明确告警（catalog:stale）", /catalog:stale/.test(r.err));
  // 重打包 = 更新时把新快照替换旧的
  r = runNode(path.join(upSkill, "scripts", "build-catalog.mjs"), [], { cwd: upProj, home: upHome });
  ok("重打包（build-catalog）成功", r.code === 0, r.err.split("\n")[0]);
  r = runList(upSkill, ["剪个片", "--json"], { cwd: upProj, home: upHome });
  j = parseListJson(r);
  ok("重建后快照 fresh（新快照替换旧的）", j && j.catalog_state === "fresh", (j && j.catalog_state) || "");

  // 内容漂移（改了共享 md 但没重建）→ 由构建期一致性检查（build-catalog --check）抓，不是运行时重 hash
  const driftMd = path.join(upSkill, "library", "AI剪辑", "ai-editing.md");
  fs.appendFileSync(driftMd, "\n模拟：共享手册内容被改动（这一行只为制造内容漂移）\n", "utf8");
  r = runNode(path.join(upSkill, "scripts", "build-catalog.mjs"), ["--check"], { cwd: upProj, home: upHome });
  ok("共享手册内容改动后 build-catalog --check 判 stale（构建期一致性兜底）", r.code === 1 && /stale/.test(r.out), r.out.split("\n")[0]);

  // ---------- ⑥ 更新不动私有数据目录 ----------
  console.log("⑥ 更新技能包不动私有数据目录");
  const dataDir = path.join(upHome, ".agents", "skills", "agent-playbook-data");
  const privFile = path.join(dataDir, "manuals", "我的活", "my-task.md");
  fs.mkdirSync(path.dirname(privFile), { recursive: true });
  fs.writeFileSync(privFile, fm("my-task", "我自己项目里的私有手册，更新不该动它。"), "utf8");
  const privBefore = fs.readFileSync(privFile, "utf8");
  // 模拟更新：整包替换技能目录
  fs.rmSync(upSkill, { recursive: true, force: true });
  copySkill(upSkill);
  ok("更新技能包后，私有数据目录里的手册还在、内容没变", fs.existsSync(privFile) && fs.readFileSync(privFile, "utf8") === privBefore);
  r = runList(upSkill, ["私有手册 任务", "--json"], { cwd: upProj, home: upHome });
  j = parseListJson(r);
  ok("更新后私有手册仍可被检索到", r.code === 0 && j && j.candidates.some((c) => c.id === "my-task"), (j ? j.candidates.map((c) => c.id).join(",") : ""));

  // ---------- ⑧ 删快照 → 降级告警、不崩、不清空 ----------
  console.log("⑧ 删快照 → 明确降级、不崩、不返回空库");
  const delHome = path.join(tmp, "delhome");
  const delSkill = path.join(delHome, ".claude", "skills", "agent-playbook");
  copySkill(delSkill);
  fs.rmSync(path.join(delSkill, "generated", "catalog.shared.json"), { force: true });
  const delProj = path.join(tmp, "delproj");
  fs.mkdirSync(delProj, { recursive: true });
  fs.writeFileSync(path.join(delProj, "package.json"), "{}\n");
  r = runList(delSkill, ["调研竞品", "--json"], { cwd: delProj, home: delHome });
  j = parseListJson(r);
  ok("删快照后 list 不崩、回退实时扫描仍召回 research-manual", r.code === 0 && j && j.candidates.some((c) => c.id === "research-manual"), (j ? j.catalog_state : "") || r.err.split("\n")[0]);
  ok("删快照有明确告警（catalog:absent）", /catalog:absent/.test(r.err));
  ok("删快照后不是空库（候选数 > 0）", j && j.count > 0);

  // ---------- 双语 lint：共享 error / 私有 warning ----------
  console.log("双语 lint（决策 C）：共享缺 keywords 报错，私有只警告");
  const lintHome = path.join(tmp, "linthome");
  const lintSkill = path.join(lintHome, ".claude", "skills", "agent-playbook");
  copySkill(lintSkill);
  // 往共享库塞一本缺 keywords 的手册 → check 应判 error（退出码 1）
  const badShared = path.join(lintSkill, "library", "违规场景", "bad-shared.md");
  fs.mkdirSync(path.dirname(badShared), { recursive: true });
  fs.writeFileSync(badShared, fm("bad-shared", "只有描述没有关键词的共享手册，用来测双语 lint。"), "utf8");
  const lintProj = path.join(tmp, "lintproj");
  fs.mkdirSync(lintProj, { recursive: true });
  fs.writeFileSync(path.join(lintProj, "package.json"), "{}\n");
  // 同时放一本缺 keywords 的私有手册 → 只警告
  const dataDir2 = path.join(lintHome, ".agents", "skills", "agent-playbook-data");
  const privBad = path.join(dataDir2, "manuals", "私有场景", "bad-priv.md");
  fs.mkdirSync(path.dirname(privBad), { recursive: true });
  fs.writeFileSync(privBad, fm("bad-priv", "只有描述没有关键词的私有手册，用来测只警告。"), "utf8");
  r = runNode(path.join(lintSkill, "scripts", "check.mjs"), [], { cwd: lintProj, home: lintHome });
  ok("共享手册缺 keywords → check 报错（退出码 1）", r.code === 1 && /共享手册.*keywords/.test(r.out + r.err), (r.out + r.err).split("\n").filter((l) => /共享|keywords/.test(l)).slice(0, 2).join(" | "));
  ok("私有手册缺 keywords → 只警告不报错（[..] 而非 [!!]）", /bad-priv\.md：.*keywords|\[\.\.\].*bad-priv/.test(r.out) && !/\[!!\].*bad-priv/.test(r.out), (r.out || "").split("\n").filter((l) => /bad-priv/.test(l)).slice(0, 2).join(" | "));

  // ---------- ② Vercel npx skills add（联网，默认跳过） ----------
  console.log("② Vercel npx skills add 是否过滤 generated/（联网，默认跳过）");
  if (process.env.AP_TEST_NPX === "1") {
    const npxHome = path.join(tmp, "npxhome");
    const npxProj = path.join(tmp, "npxproj");
    fs.mkdirSync(npxHome, { recursive: true });
    fs.mkdirSync(npxProj, { recursive: true });
    const rr = spawnSync("npx", ["--no-install", "skills", "add", repo, "-a", "claude-code", "--yes"], {
      cwd: npxProj, encoding: "utf8", shell: process.platform === "win32", env: { ...process.env, USERPROFILE: npxHome, HOME: npxHome },
    });
    const inst = path.join(npxProj, ".claude", "skills", "agent-playbook", "generated", "catalog.shared.json");
    ok("npx skills add 后 generated/catalog.shared.json 存在（未被过滤）", fs.existsSync(inst), (rr.stdout || rr.stderr || "").split("\n").slice(-3).join(" "));
  } else {
    console.log("  (skip) 设 AP_TEST_NPX=1 才跑；实测结论：v1.10.1 不过滤 generated/，随包复制");
  }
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

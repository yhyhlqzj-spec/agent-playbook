#!/usr/bin/env node
/**
 * 把仓库里的 agent-playbook 装到本机 / 让本机安装副本跟上仓库。
 *
 *   node tools/install.mjs            # 新机器第一次装（缺的目录会建）
 *   node tools/install.mjs --sync     # 日常同步（改完代码 / pull 之后跑）
 *
 * 做的事：
 *   1. 仓库 skills/agent-playbook/  → 四个安装位（magpie 库 / .claude / .codex / .agents 软链）
 *   2. 仓库 manuals/                → 数据目录 ~/.agents/skills/agent-playbook-data/manuals
 *      （只增改不删；数据目录里多出来的手册会回存到仓库 manuals/ 并提示提交）
 *   3. 用仓库脚本重建 看板.html（仓库一份 + 数据目录一份）
 *   4. 核对：四处 version.json 一致、build.mjs 哈希一致、看板存在、安装副本能列出手册
 *
 * 参数：--home <目录>（默认家目录） --repo <目录>（默认本脚本所在仓库） --skip-board --quiet
 * 退出码：0 全好；1 有核对项没过。
 */
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import crypto from "node:crypto";
import { spawnSync } from "node:child_process";
import { fileURLToPath, pathToFileURL } from "node:url";

const HOME = process.env.USERPROFILE || os.homedir();

/** 安装位：relative 路径相对家目录；kind=symlink 的装成指向 library 的目录链接。 */
export const TARGETS = [
  { id: "library", rel: [".config", "magpie", "library", "skills", "agent-playbook"], kind: "copy", always: true },
  { id: "claude", rel: [".claude", "skills", "agent-playbook"], kind: "copy" },
  { id: "codex", rel: [".codex", "skills", "agent-playbook"], kind: "copy" },
  { id: "agents", rel: [".agents", "skills", "agent-playbook"], kind: "symlink", to: "library" },
];
export const DATA_DIR_REL = [".agents", "skills", "agent-playbook-data"];

const say = (s) => console.log(s);
const ok = (s) => console.log(`  ok   ${s}`);
const warn = (s) => console.log(`  warn ${s}`);

function relFiles(dir, base = dir, out = []) {
  if (!fs.existsSync(dir)) return out;
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    if (e.name === "node_modules" || e.name === ".git") continue;
    const full = path.join(dir, e.name);
    const rel = path.relative(base, full);
    if (e.isDirectory()) relFiles(full, base, out);
    else if (e.isFile()) out.push(rel);
  }
  return out;
}

/** 真实目录：目标若是链接/软链，写到它指向的真实目录（别把链接本身换掉）。 */
function realDir(p) {
  try {
    return fs.realpathSync.native(p);
  } catch {
    return p;
  }
}

function copyFileInto(srcRoot, destRoot, rel) {
  const dest = path.join(destRoot, rel);
  fs.mkdirSync(path.dirname(dest), { recursive: true });
  fs.copyFileSync(path.join(srcRoot, rel), dest);
}

/** 技能本体：镜像复制（多出来的旧文件删掉，免得旧脚本残留）。 */
function syncSkill(srcRoot, destRoot) {
  const dest = realDir(destRoot);
  fs.mkdirSync(dest, { recursive: true });
  const src = new Set(relFiles(srcRoot));
  let copied = 0;
  for (const rel of src) {
    copyFileInto(srcRoot, dest, rel);
    copied++;
  }
  let removed = 0;
  for (const rel of relFiles(dest)) {
    // 安装位自己的隐藏标记（magpie 的 .magpie-library 之类）不归仓库管，别删
    if (String(rel).split(path.sep)[0].startsWith(".")) continue;
    if (!src.has(rel)) {
      fs.rmSync(path.join(dest, rel), { force: true });
      removed++;
    }
  }
  return { copied, removed };
}

/** 手册：只增改、不删；返回数据目录里多出来的（仓库没有的）手册，交给调用方回存。 */
function syncManuals(srcRoot, destRoot) {
  const skipArchived = (rel) => String(rel).split(path.sep).some((seg) => seg.startsWith("_"));
  const src = relFiles(srcRoot).filter((rel) => !skipArchived(rel));
  fs.mkdirSync(destRoot, { recursive: true });
  for (const rel of src) copyFileInto(srcRoot, destRoot, rel);
  const srcSet = new Set(src);
  const extra = relFiles(destRoot).filter((rel) => !srcSet.has(rel) && /\.md$/i.test(rel) && !skipArchived(rel));
  return { copied: src.length, extra };
}

const normHash = (p) => {
  try {
    return crypto.createHash("sha256").update(fs.readFileSync(p, "utf8").replace(/\r\n/g, "\n")).digest("hex").toUpperCase();
  } catch {
    return "";
  }
};
const readVersion = (dir) => {
  try {
    return JSON.parse(fs.readFileSync(path.join(dir, "version.json"), "utf8")).version;
  } catch {
    return "";
  }
};

function run(cmd, args, cwd, env = {}) {
  return spawnSync(cmd, args, {
    cwd,
    encoding: "utf8",
    // 不用 shell：process.execPath 带空格（C:\Program Files\nodejs）会被拆开
    shell: false,
    env: { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1", ...env },
  });
}
const brief = (r, n = 3) =>
  `${r.stdout || ""}${r.stderr || ""}`.trim().split(/\r?\n/).filter(Boolean).slice(-n).join(" | ");

export function runInstall(options = {}) {
  const opts = { mode: "install", skipBoard: false, quiet: false, ...options };
  const repo = path.resolve(opts.repo || path.join(path.dirname(fileURLToPath(import.meta.url)), ".."));
  const home = path.resolve(opts.home || HOME);
  const skillSrc = path.join(repo, "skills", "agent-playbook");
  const dataDir = path.join(home, ...DATA_DIR_REL);
  const targets = TARGETS.map((t) => ({ ...t, dir: path.join(home, ...t.rel) }));

  let failed = 0;
  const bad = (s) => {
    failed++;
    console.log(`  FAIL ${s}`);
  };
  const exists = (p) => fs.existsSync(p);

  if (!exists(skillSrc)) {
    console.error(`找不到 ${skillSrc}——--repo 指到仓库根了吗？`);
    process.exit(1);
  }

  say(`agent-playbook ${opts.mode === "sync" ? "本机同步" : "安装"}  ${new Date().toLocaleString("zh-CN", { hour12: false })}`);
  say(`仓库：${repo}`);
  say(`家目录：${home}`);

  // 安装位：install 模式把父目录建出来，sync 模式只用已有安装位（不往新地方乱装）
  const active = [];
  for (const t of targets) {
    const parent = path.dirname(t.dir);
    if (t.kind === "symlink") {
      const linkTarget = targets.find((x) => x.id === t.to).dir;
      if (exists(t.dir)) {
        active.push(t);
        continue;
      }
      if (opts.mode === "install" && exists(linkTarget)) {
        fs.mkdirSync(parent, { recursive: true });
        fs.symlinkSync(linkTarget, t.dir, "junction");
        active.push(t);
      } else if (opts.mode === "install") {
        warn(`${t.id}：先装好 library 才会建软链，跳过`);
      }
      continue;
    }
    if (exists(t.dir) || (opts.mode === "install" && (t.always || exists(parent)))) {
      if (!exists(t.dir)) fs.mkdirSync(t.dir, { recursive: true });
      active.push(t);
    } else {
      warn(`${t.id}：${t.dir} 不存在且父目录也没有，跳过（这台机器没装这个 agent）`);
    }
  }

  if (!opts.quiet) say(`\n[1/4] 技能本体 → ${active.length} 个安装位`);
  for (const t of active) {
    const { copied, removed } = syncSkill(skillSrc, t.dir);
    if (!opts.quiet) ok(`${t.id}：${t.dir.replace(home, "~")}${t.kind === "symlink" ? "（链接）" : ""}（写 ${copied}${removed ? ` · 删旧 ${removed}` : ""}）`);
  }
  if (!active.length) bad("一个安装位都没有：新机器先跑 node tools/install.mjs（不带 --sync）");

  // 手册：仓库 → 数据目录；数据目录里多的回存仓库
  if (!opts.quiet) say(`\n[2/4] 私有手册 ↔ ${dataDir.replace(home, "~")}`);
  const { copied: mCopied, extra } = syncManuals(path.join(repo, "manuals"), path.join(dataDir, "manuals"));
  if (!opts.quiet) ok(`仓库 → 数据目录：${mCopied} 个文件`);
  if (extra.length) {
    for (const rel of extra) {
      copyFileInto(path.join(dataDir, "manuals"), path.join(repo, "manuals"), rel);
    }
    warn(`数据目录有 ${extra.length} 个手册不在仓库里，已回存到 manuals/，记得 commit：`);
    for (const rel of extra) console.log(`         manuals/${rel.split(path.sep).join("/")}`);
  }

  // 看板：用仓库脚本生成（仓库一份），再送到数据目录
  if (!opts.skipBoard) {
    if (!opts.quiet) say("\n[3/4] 重建看板");
    const r = run(process.execPath, [path.join(skillSrc, "scripts", "build.mjs")], repo);
    if (r.status === 0) {
      if (!opts.quiet) ok(brief(r, 1));
      try {
        fs.mkdirSync(dataDir, { recursive: true });
        fs.copyFileSync(path.join(repo, "看板.html"), path.join(dataDir, "看板.html"));
      } catch (err) {
        bad(`看板复制到数据目录失败：${String(err.message).split("\n")[0]}`);
      }
    } else bad(`重建看板失败（退出码 ${r.status}）：${brief(r)}`);
  }

  // 核对
  if (!opts.quiet) say(`\n[4/4] 核对`);
  const repoVersion = readVersion(skillSrc);
  for (const t of active) {
    const v = readVersion(t.dir);
    if (!v) bad(`${t.id}：读不到 version.json`);
    else if (repoVersion && v !== repoVersion) bad(`${t.id}：v${v} ≠ 仓库 v${repoVersion}`);
    else if (!opts.quiet) ok(`${t.id}：v${v}`);
  }
  const repoBuild = normHash(path.join(skillSrc, "scripts", "build.mjs"));
  for (const t of active) {
    const h = normHash(path.join(t.dir, "scripts", "build.mjs"));
    if (!h || h !== repoBuild) bad(`${t.id}：build.mjs 与仓库不一致`);
  }
  const board = path.join(dataDir, "看板.html");
  if (exists(board)) {
    const st = fs.statSync(board);
    if (!opts.quiet) ok(`看板：${board.replace(home, "~")}  ${st.mtime.toLocaleString("zh-CN", { hour12: false })}  ${st.size.toLocaleString()} B`);
  } else bad(`看板不存在：${board}`);

  // 安装副本能不能真读出手册（证明装的是能用的，不是半截）
  if (active.length) {
    const listScript = path.join(active[0].dir, "scripts", "list.mjs");
    const r = run(process.execPath, [listScript, "--all", "--json"], dataDir, { AGENT_PLAYBOOK_ROOT: dataDir });
    if (r.status !== 0) bad(`安装副本 list.mjs 跑不通：${brief(r)}`);
    else {
      const n = (String(r.stdout).match(/"id"\s*:/g) || []).length;
      if (!n) bad("安装副本 list.mjs 一本手册都没列出来");
      else if (!opts.quiet) ok(`安装副本 list.mjs：列出 ${n} 本`);
    }
  }

  say(failed ? `\n结论：${failed} 项没过（看上面 FAIL）` : "\n结论：正常");
  return failed;
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  const argv = process.argv.slice(2);
  const flag = (name) => {
    const i = argv.indexOf(name);
    return i >= 0 ? argv[i + 1] : undefined;
  };
  const failed = runInstall({
    mode: argv.includes("--sync") ? "sync" : "install",
    repo: flag("--repo"),
    home: flag("--home"),
    skipBoard: argv.includes("--skip-board"),
    quiet: argv.includes("--quiet"),
  });
  process.exit(failed ? 1 : 0);
}

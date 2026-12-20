#!/usr/bin/env node
/**
 * 冒烟测试：把脚本当成用户在用，跑一遍关键路径 + 故意写坏的手册。
 *
 *   node test/smoke.mjs
 *
 * 只在临时目录里折腾，不碰当前项目。退出码 0 = 全过。
 */
import { execFileSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repo = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const scripts = path.join(repo, "skills", "agent-playbook", "scripts");

let passed = 0;
const failures = [];

function run(script, args = [], cwd) {
  try {
    const out = execFileSync(process.execPath, [path.join(scripts, script), ...args], {
      cwd,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1" }, // 测试里绝不弹浏览器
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

const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "ap-smoke-"));
const project = path.join(tmp, "项目 有空格");
fs.mkdirSync(project, { recursive: true });
fs.writeFileSync(path.join(project, "package.json"), "{}\n");

const manual = (dir, body) => {
  fs.mkdirSync(path.join(project, "manuals", dir), { recursive: true });
  fs.writeFileSync(path.join(project, "manuals", dir, "MANUAL.md"), body, "utf8");
};

const fm = (name, desc) => `---\nname: ${name}\ndescription: ${desc}\n---\n\n# 标题\n\n## 何时用\n\n- 测试\n\n## 前置条件\n\n- 无\n\n## 步骤\n\n1. 做一件事\n   - 交付：成功\n`;

try {
  console.log("仓库形态");
  const countFiles = (dir, name) => {
    let n = 0;
    (function walk(d) {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (e.name === "node_modules" || e.name.startsWith(".")) continue;
        const full = path.join(d, e.name);
        if (e.isDirectory()) walk(full);
        else if (e.name === name) n++;
      }
    })(dir);
    return n;
  };
  const skillCount = countFiles(path.join(repo, "skills"), "SKILL.md");
  const countMd = (dir) => {
    let n = 0;
    (function walk(d, depth) {
      for (const e of fs.readdirSync(d, { withFileTypes: true })) {
        if (e.name === "node_modules" || e.name.startsWith(".")) continue;
        const full = path.join(d, e.name);
        if (e.isDirectory()) walk(full, depth + 1);
        else if (depth > 0 && /\.md$/i.test(e.name)) n++;
      }
    })(dir, 0);
    return n;
  };
  const libCount = countMd(path.join(repo, "skills", "agent-playbook", "library"));
  ok("仓库里只有 1 个 SKILL.md（单技能）", skillCount === 1, `实际 ${skillCount}`);
  ok("共享书库有 13 本 .md（10 本作业手册 + 3 本经验手册）", libCount === 13, `实际 ${libCount}`);
  ok("示例改用 MANUAL.md", fs.existsSync(path.join(repo, "examples", "每周数据周报", "MANUAL.md")));
  ok("经验手册骨架在模板里", fs.existsSync(path.join(repo, "skills", "agent-playbook", "templates", "EXPERIENCE.template.md")));

  console.log("空项目");
  let r = run("check.mjs", [], project);
  ok("没有 manuals 时自检通过", r.code === 0, r.out.split("\n").slice(-2).join(" "));
  ok("提示怎么建第一本", r.out.includes("new.mjs"));

  r = run("build.mjs", [], project);
  ok("没有 manuals 也能生成看板", r.code === 0 && fs.existsSync(path.join(project, "看板.html")));

  r = run("finish.mjs", [], project);
  ok("没有手册时 finish 判失败", r.code === 1 && r.out.includes("没有找到任何手册"));

  console.log("建手册");
  r = run("new.mjs", ["视频剪辑", "--id", "video-cut"], project);
  ok("中文场景名 + --id 能建", r.code === 0 && fs.existsSync(path.join(project, "manuals", "视频剪辑", "video-cut.md")));
  ok("提示里带真实脚本路径", r.out.includes("finish.mjs") && r.out.includes("agent-playbook"));

  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("模板占位只提示，不卡交付", r.code === 0 && r.out.includes("占位文字"));

  r = run("new.mjs", ["视频剪辑", "--id", "video-cut"], project);
  ok("同名手册不覆盖", r.code === 1 && r.out.includes("已经存在"));

  r = run("new.mjs", ["纯中文"], project);
  ok("不给 --id 也能建但给占位", r.code === 0);
  fs.rmSync(path.join(project, "manuals", "纯中文"), { recursive: true, force: true });

  r = run("new.mjs", ["../跑出去", "--id", "escape"], project);
  ok("场景名带路径分隔符会被拒", r.code === 1 && !fs.existsSync(path.join(project, "跑出去")));

  console.log("正常收尾");
  fs.rmSync(path.join(project, "manuals", "视频剪辑", "video-cut.md"), { force: true });
  manual("视频剪辑", fm("video-cut", "把素材剪成一条能发的片子。当用户说剪片时使用。"));
  r = run("finish.mjs", [], project);
  ok("finish 退出码 0", r.code === 0, r.out.split("\n").slice(-3).join(" "));
  ok("看板里有这本", fs.readFileSync(path.join(project, "看板.html"), "utf8").includes("视频剪辑"));
  ok("看板有「怎么用」使用说明", fs.readFileSync(path.join(project, "看板.html"), "utf8").includes("怎么用") && fs.readFileSync(path.join(project, "看板.html"), "utf8").includes("说这几句"));

  console.log("看板结构（详情抽屉 / 渐进披露）");
  manual(
    "结构检查",
    `---\nname: board-structure\ndescription: 检查看板结构的测试手册。\nwhen: 需要验证看板结构时使用。\n---\n\n# 结构检查\n\n## 一、步骤\n\n1. **第一步**\n   - 交付：通过\n\n## 二、表格\n\n| 列一 | 列二 |\n|---|---|\n| a | b |\n`
  );
  const expBoard = `---\nname: board-structure-exp\nkind: experience\nparent: board-structure\ndescription: 经验手册看板渲染测试夹具。\n---\n\n# 结构检查 · 经验手册\n\n> 头导语文字甲\n\n## 一、没有子节的组\n\n无小节组文字乙\n\n## 二、有子节也有组前引言\n\n> 组前引言文字丙\n\n### 小节一\n\n摘要：一句话摘要。\n\n- 小节正文一行\n`;
  fs.writeFileSync(path.join(project, "manuals", "结构检查", "board-structure-exp.md"), expBoard, "utf8");
  run("build.mjs", [], project);
  {
    const board = fs.readFileSync(path.join(project, "看板.html"), "utf8");
    ok("看板不含 <pre>（正文不再摊源码）", !board.includes("<pre"), (board.match(/<pre/g) || []).length + " 处");
    ok("看板不含「展开原文」", !board.includes("展开原文"));
    ok("详情源用 hidden=\"until-found\"（Ctrl+F 才搜得到）", board.includes('hidden="until-found"'));
    ok("有 beforematch 处理（命中能打开抽屉）", board.includes("beforematch"));
    const targets = [...board.matchAll(/data-target="([A-Za-z0-9_-]+)"/g)].map((m) => m[1]);
    const ids = new Set([...board.matchAll(/id="([^"]+)"/g)].map((m) => m[1]));
    const dangling = targets.filter((t) => !ids.has(t));
    ok("每个 data-target 都指向真实存在的源节点", targets.length > 0 && dangling.length === 0, `targets=${targets.length} 悬空=${dangling.join(",") || "无"}`);
    const srcCount = (board.match(/class="doc-src"/g) || []).length + (board.match(/class="exp-detail-src"/g) || []).length;
    ok("详情按钮与详情源一一对应", targets.length === srcCount, `按钮/源=${targets.length}/${srcCount}`);
    ok("正文表格渲染成 <table>", board.includes("<table>"));
    ok("卡片有「何时用」行", board.includes('class="row-when"'));
    ok("卡片有「大致步骤」骨架", board.includes('class="row-steps"'));
    ok("经验手册 H1 后、## 前的整本导语会渲染", board.includes("头导语文字甲"));
    ok("经验手册没有 ### 的 ## 组不再被静默丢掉", board.includes("无小节组文字乙"));
    ok("经验手册 ## 与第一个 ### 之间的组前引言会渲染", board.includes("组前引言文字丙"));
  }
  fs.rmSync(path.join(project, "manuals", "结构检查"), { recursive: true, force: true });
  run("build.mjs", [], project);

  r = run("list.mjs", ["剪片"], project);
  ok("按关键词能搜到", r.code === 0 && r.out.includes("video-cut"));
  r = run("list.mjs", ["剪个片"], project);
  ok("别名/相关度：换种说法也能命中（剪个片→video-cut）", r.code === 0 && r.out.includes("video-cut"));
  r = run("list.mjs", [], project);
  ok("不带关键词给用法、不 dump 全部", r.code === 0 && r.out.includes("用法"));

  console.log("多手册阶段化与记忆线索");
  const skillDoc = fs.readFileSync(path.join(repo, "skills", "agent-playbook", "SKILL.md"), "utf8");
  const skillLines = skillDoc.split(/\r?\n/).length;
  ok("入口行数压在 80–100 行", skillLines >= 80 && skillLines <= 100, `实际 ${skillLines}`);
  ok("入口写明快速通道 + references 指路 + 共享书库", skillDoc.includes("快速通道") && skillDoc.includes("references/") && skillDoc.includes("library/"));
  ok("命中不再自动开面板（只有用户说打开时才开）", !skillDoc.includes("--auto") && skillDoc.includes("不自动弹"));
  const refDir = path.join(repo, "skills", "agent-playbook", "references");
  const refNames = ["检索与选用", "手册规范", "现场找工具", "收尾与回流"];
  const refAll = refNames.map((n) => fs.readFileSync(path.join(refDir, n + ".md"), "utf8")).join("\n");
  ok("细节文件齐四个、接住旧判据（MANUAL.md / 按阶段用 / 阶段交接 / 回流 / 每轮跑）",
    refNames.every((n) => fs.existsSync(path.join(refDir, n + ".md"))) &&
      refAll.includes("MANUAL.md") && refAll.includes("按阶段用") && refAll.includes("阶段交接") && refAll.includes("回流") && refAll.includes("每轮跑"));
  ok("SKILL.md 无 BOM、以 --- 开头（frontmatter 才认得到）",
    skillDoc.charCodeAt(0) !== 0xfeff && skillDoc.startsWith("---"), `首字符 ${JSON.stringify(skillDoc.slice(0, 3))}`);

  manual("周报", fm("weekly-report", "每周出一份数据周报。当测试时使用。"));
  r = run("list.mjs", ["剪片"], project);
  ok("两本手册按关键词只命中一本", r.code === 0 && r.out.includes("video-cut") && !r.out.includes("weekly-report"));
  fs.rmSync(path.join(project, "manuals", "周报"), { recursive: true, force: true });

  manual("口播稿", fm("koubo", "写口播和短视频脚本。当测试时使用。"));
  r = run("list.mjs", ["口播"], project);
  ok("别名/相关度：口播→命中写作类手册", r.code === 0 && r.out.includes("koubo"));
  fs.rmSync(path.join(project, "manuals", "口播稿"), { recursive: true, force: true });

  manual("提及", fm("ref-mention", "测试正文提到另一本手册名。当测试时使用。") + "\n正文提到另一本手册的名字：视频剪辑。\n");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("正文提到手册名而非路径时不误报引用", r.code === 0, r.out.split("\n").slice(-2).join(" "));
  fs.rmSync(path.join(project, "manuals", "提及"), { recursive: true, force: true });
  run("build.mjs", [], project);

  manual("大写搜索", fm("upper-search", "测大写关键字 HTML 的搜索。当测试时使用。"));
  run("build.mjs", [], project);
  const hays = [...fs.readFileSync(path.join(project, "看板.html"), "utf8").matchAll(/data-hay="([^"]*)"/g)].map((m) => m[1]);
  ok("看板 data-hay 已转小写（大写关键字也能搜到）",
    hays.length > 0 && hays.every((h) => !/[A-Z]/.test(h)) && hays.some((h) => h.includes("html")),
    `${hays.length} 条 data-hay`);
  fs.rmSync(path.join(project, "manuals", "大写搜索"), { recursive: true, force: true });
  run("build.mjs", [], project);

  console.log("坏手册");
  manual("无头", "# 没有 frontmatter\n");
  r = run("check.mjs", [], project);
  ok("缺 frontmatter 会报", r.code === 1 && r.out.includes("缺 name"));
  fs.rmSync(path.join(project, "manuals", "无头"), { recursive: true, force: true });

  manual("重名", fm("video-cut", "重复名字的手册，用来测重名。"));
  r = run("check.mjs", [], project);
  ok("name 重复会报", r.code === 1 && r.out.includes("重复"));
  fs.rmSync(path.join(project, "manuals", "重名"), { recursive: true, force: true });

  manual("坏引用", fm("bad-ref", "测试引用检查。当测试时使用。") + "\n见 `docs/不存在.md`。\n");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("引用不存在只提示，不卡交付", r.code === 0 && r.out.includes("引用的文件不存在"));
  fs.rmSync(path.join(project, "manuals", "坏引用"), { recursive: true, force: true });

  manual("占位引用", fm("placeholder", "测试占位路径不误报。当测试时使用。") + "\n见 `data/<日期>/x.json` 与 `assets/*.mp4`。\n");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("占位路径不误报", r.code === 0, r.out.split("\n").slice(-2).join(" "));
  fs.rmSync(path.join(project, "manuals", "占位引用"), { recursive: true, force: true });

  fs.mkdirSync(path.join(project, "tools"), { recursive: true });
  fs.writeFileSync(path.join(project, "tools", "install.mjs"), "// 测试占位\n", "utf8");
  manual("命令引用", fm("cmd-ref", "测试命令前缀引用检查。当测试时使用。") + "\n见 `node tools/install.mjs` 与 `.mjs/.md/.json`。\n");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("命令前缀与纯扩展名串不算坏引用", r.code === 0 && !r.out.includes("引用的文件不存在"), r.out.split("\n").filter((l) => l.includes("引用")).join(" "));
  fs.rmSync(path.join(project, "manuals", "命令引用"), { recursive: true, force: true });
  fs.rmSync(path.join(project, "tools"), { recursive: true, force: true });

  manual("少两节", `---\nname: few-sections\ndescription: 故意少两节的手册。当测试时使用。\n---\n\n# 少两节\n\n## 何时用\n\n- 测试\n`);
  r = run("check.mjs", [], project);
  ok("少两节会提示、常见坑不再要求", r.out.includes("正文少了") && !r.out.includes("常见坑"));
  fs.rmSync(path.join(project, "manuals", "少两节"), { recursive: true, force: true });

  manual("旧格式", fm("legacy-manual", "测试旧格式兼容。当测试时使用。"));
  fs.renameSync(path.join(project, "manuals", "旧格式", "MANUAL.md"), path.join(project, "manuals", "旧格式", "SKILL.md"));
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("旧格式 SKILL.md 仍能读，并提示改名", r.code === 0 && r.out.includes("旧格式"), r.out.split("\n").slice(-2).join(" "));
  fs.rmSync(path.join(project, "manuals", "旧格式"), { recursive: true, force: true });
  run("build.mjs", [], project);

  console.log("看板新旧");
  fs.utimesSync(path.join(project, "manuals", "视频剪辑", "MANUAL.md"), new Date(), new Date(Date.now() + 5000));
  r = run("check.mjs", [], project);
  ok("看板过期会报", r.code === 1 && r.out.includes("比手册旧"));
  r = run("check.mjs", ["--fix"], project);
  ok("--fix 修好后通过", r.code === 0, r.out.split("\n").slice(-2).join(" "));
  // 把刚才人为推到未来的时间改回来，免得后面的断言被影响
  const past = new Date(Date.now() - 60_000);
  fs.utimesSync(path.join(project, "manuals", "视频剪辑", "MANUAL.md"), past, past);

  console.log("打开面板");
  r = run("open.mjs", ["--print"], project);
  ok("--print 只打印链接不弹窗", r.code === 0 && r.out.includes("file:///") && r.out.includes("--print"), r.out.split("\n")[0]);
  r = run("open.mjs", ["--auto"], project);
  ok("--auto 在没有 Orca 的环境只打印", r.code === 0 && r.out.includes("不自动开浏览器") && !r.out.includes("--print"));

  console.log("子目录");
  const sub = path.join(project, "src", "deep");
  fs.mkdirSync(sub, { recursive: true });
  r = run("new.mjs", ["子目录手册", "--id", "from-sub"], sub);
  ok("从子目录建，落在项目根", fs.existsSync(path.join(project, "manuals", "子目录手册", "from-sub.md")));
  manual("子目录手册", fm("from-sub", "测试从子目录建手册。当测试时使用。"));

  console.log("嵌套 .git");
  const nested = path.join(project, "vendor", "lib");
  fs.mkdirSync(path.join(nested, ".git"), { recursive: true });
  r = run("finish.mjs", [], nested);
  ok("子目录里有别人的 .git 也不会认错根", r.code === 0 && !fs.existsSync(path.join(nested, "manuals")) && !fs.existsSync(path.join(nested, "看板.html")));
  ok("看板仍然写在项目根", fs.readFileSync(path.join(project, "看板.html"), "utf8").includes("子目录手册"));

  console.log("BOM + CRLF");
  const bom = `\uFEFF---\r\nname: bom-test\r\ndescription: 带 BOM 和 CRLF 的手册，测解析。\r\n---\r\n\r\n# BOM\r\n\r\n## 何时用\r\n\r\n- 测试\r\n\r\n## 前置条件\r\n\r\n- 无\r\n\r\n## 步骤\r\n\r\n1. 做\r\n`;
  manual("BOM手册", bom);
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("BOM/CRLF 能正确解析", r.code === 0 && r.out.includes("3 本"), r.out.split("\n").slice(-2).join(" "));

  console.log("手册删光");
  fs.rmSync(path.join(project, "manuals"), { recursive: true, force: true });
  r = run("check.mjs", [], project);
  ok("删光手册后提示看板还有旧内容", r.code === 0 && r.out.includes("还有旧手册"));
  r = run("check.mjs", ["--fix"], project);
  ok("--fix 会把看板清空", r.code === 0 && !fs.readFileSync(path.join(project, "看板.html"), "utf8").includes('class="sheet"'));

  console.log("共享手册库");
  const lib = path.join(tmp, "共享库");
  fs.mkdirSync(path.join(lib, "公共手册"), { recursive: true });
  fs.writeFileSync(path.join(lib, "公共手册", "MANUAL.md"), fm("shared-book", "共享手册库里的公共手册。当测试时使用。"), "utf8");
  const runLib = (script, args, cwd) => {
    try {
      return {
        code: 0,
        out: execFileSync(process.execPath, [path.join(scripts, script), ...args], {
          cwd,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          env: { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1", AGENT_PLAYBOOK_LIBRARY: lib },
        }),
      };
    } catch (err) {
      return { code: err.status ?? 1, out: `${err.stdout ?? ""}${err.stderr ?? ""}` };
    }
  };
  r = runLib("list.mjs", ["公共"], project);
  ok("共享手册出现在 list 里并标共享", r.code === 0 && r.out.includes("shared-book") && r.out.includes("共享"), r.out.split("\n").slice(-2).join(" "));
  r = runLib("build.mjs", [], project);
  ok("看板里有共享手册", r.code === 0 && fs.readFileSync(path.join(project, "看板.html"), "utf8").includes("公共手册"));
  r = runLib("finish.mjs", [], project);
  ok("只有共享手册时 finish 不判失败", r.code === 0 && r.out.includes("共享"), r.out.split("\n").slice(-3).join(" "));

  r = runLib("copy.mjs", ["shared-book"], project);
  ok(
    "copy：共享手册复制到私有（同名）",
    r.code === 0 && fs.existsSync(path.join(project, "manuals", "公共手册", "shared-book.md")),
    r.out.split("\n").slice(-2).join(" "),
  );
  r = runLib("copy.mjs", ["shared-book"], project);
  ok("copy：同名已存在会拒绝", r.code === 1 && r.out.includes("已经有同名手册"));
  fs.rmSync(path.join(project, "manuals", "公共手册"), { recursive: true, force: true });

  manual("同名副本", fm("shared-book", "和共享库同名的私有手册。当测试时使用。"));
  runLib("build.mjs", [], project);
  r = runLib("check.mjs", [], project);
  ok("私有与共享同名只提示不报错", r.code === 0 && r.out.includes("与共享手册同名"), r.out.split("\n").slice(-3).join(" "));
  fs.rmSync(path.join(project, "manuals", "同名副本"), { recursive: true, force: true });

  manual("副本", fm("dup-2", "名字带数字后缀的手册。当测试时使用。"));
  runLib("build.mjs", [], project);
  r = runLib("check.mjs", [], project);
  ok("name 带数字后缀会提示可能是副本", r.code === 0 && r.out.includes("可能是副本"), r.out.split("\n").slice(-3).join(" "));
  fs.rmSync(path.join(project, "manuals", "副本"), { recursive: true, force: true });
  runLib("build.mjs", [], project);

  console.log("经验手册（作业手册的附属资源）");
  const expBody = `---\nname: video-cut-exp\nkind: experience\nparent: video-cut\ndescription: 〈视频剪辑〉的附属经验手册，只放可复用的结构样例。\n---\n\n# 视频剪辑 · 经验手册\n\n## 口播成片\n\n### 字幕分段\n\n- **适用**：口播成片要分字幕时。\n- **结构 / 经验**：一句一条，断在气口。\n`;
  fs.mkdirSync(path.join(project, "manuals", "视频剪辑经验"), { recursive: true });
  fs.writeFileSync(path.join(project, "manuals", "视频剪辑经验", "video-cut-exp.md"), expBody, "utf8");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("经验手册有 kind+parent 就通过，不要求「何时用/前置条件/步骤」", r.code === 0, r.out.split("\n").slice(-2).join(" "));
  ok("自检把经验手册单列、不算进作业手册数", r.out.includes("经验手册 1 本"), r.out.split("\n").slice(3, 5).join(" "));
  r = run("list.mjs", ["剪片"], project);
  ok("常规检索不返回经验手册", r.code === 0 && !r.out.includes("video-cut-exp"), r.out.split("\n").slice(-2).join(" "));
  r = run("list.mjs", ["--kind", "experience"], project);
  ok("--kind experience 能列出经验手册", r.code === 0 && r.out.includes("video-cut-exp"));
  r = run("list.mjs", ["--parent", "video-cut"], project);
  ok("--parent <作业手册id> 能取到它的附属经验", r.code === 0 && r.out.includes("video-cut-exp") && r.out.includes("附属 video-cut"));
  r = run("list.mjs", ["--all"], project);
  ok("--all 里经验手册单列一节、不混进目录计数", r.code === 0 && r.out.includes("经验手册") && r.out.includes("video-cut-exp"));
  const expLong = expBody + Array.from({ length: 80 }, (_, i) => `- 第 ${i} 条补充内容`).join("\n") + "\n";
  fs.writeFileSync(path.join(project, "manuals", "视频剪辑经验", "video-cut-exp.md"), expLong, "utf8");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("经验手册不设条数上限（150 行内不提示超限）", r.code === 0 && !r.out.includes("超过 150 行"), r.out.split("\n").slice(-2).join(" "));
  fs.writeFileSync(path.join(project, "manuals", "视频剪辑经验", "video-cut-exp.md"), expBody.replace("parent: video-cut\n", ""), "utf8");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("经验手册缺 parent 会报", r.code === 1 && r.out.includes("缺 parent"));
  const expIndexBase = `---\nname: video-cut-exp\nkind: experience\nparent: video-cut\ndescription: 索引区间测试夹具。\n---\n\n# 视频剪辑 · 经验手册\n\n> 编号（G11–G12）稳定不重排。\n\n### G11 甲\n\n- 一条经验\n\n### G12 乙\n\n- 一条经验\n`;
  fs.writeFileSync(path.join(project, "manuals", "视频剪辑经验", "video-cut-exp.md"), expIndexBase, "utf8");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("经验手册索引区间与正文一致时不提示", r.code === 0 && !r.out.includes("索引区间写"), r.out.split("\n").slice(-2).join(" "));
  const expIndexBad = expIndexBase.replace("### G12 乙", "### G13 乙");
  fs.writeFileSync(path.join(project, "manuals", "视频剪辑经验", "video-cut-exp.md"), expIndexBad, "utf8");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("经验手册索引区间落后于正文只软提示", r.code === 0 && r.out.includes("索引区间写 G11–G12") && r.out.includes("正文实际 G11–G13"), r.out.split("\n").filter((l) => l.includes("索引区间")).join(" "));
  fs.writeFileSync(path.join(project, "manuals", "视频剪辑经验", "video-cut-exp.md"), expIndexBase.replace("G11–G12", "G10–G12"), "utf8");
  run("build.mjs", [], project);
  r = run("check.mjs", [], project);
  ok("经验手册索引区间起点写错会软提示", r.code === 0 && r.out.includes("索引区间写 G10–G12") && r.out.includes("正文实际 G11–G12"), r.out.split("\n").filter((l) => l.includes("索引区间")).join(" "));
  fs.rmSync(path.join(project, "manuals", "视频剪辑经验"), { recursive: true, force: true });
  run("build.mjs", [], project);

  console.log("触发配置检测（trigger-check）");
  const tcBlock = run("trigger-check.mjs", ["--print-block"]).out.trim();
  const tcVer = (tcBlock.match(/【agent-playbook 常驻指令 v(\d+) · 开始】/) || [])[1];
  ok("--print-block 打印带可见标记的当前版 v10 常驻指令段", tcVer === "10" && tcBlock.includes("【agent-playbook 常驻指令 · 结束】"), tcVer);
  const tcManual = fs.readFileSync(path.join(repo, "skills", "agent-playbook", "library", "触发配置", "trigger-config.md"), "utf8");
  const tcDoc = fs.readFileSync(path.join(repo, "docs", "安装与排错.md"), "utf8");
  const tcNorm = (s) => s.replace(/\r\n/g, "\n");
  const tcExtract = (x) => (tcNorm(x).match(/【agent-playbook 常驻指令 v10 · 开始】[\s\S]*?【agent-playbook 常驻指令 · 结束】/) || [""])[0];
  ok("--print-block 输出与共享手册、安装文档里的整段逐字一致", tcExtract(tcManual) === tcNorm(tcBlock) && tcExtract(tcDoc) === tcNorm(tcBlock));
  const tcLines = tcBlock.split("\n");
  const tcBody = tcLines.slice(2, -1).join("");
  ok("常驻指令 v10 结构：7 行、正文 4 条（≤5 条）", tcLines.length === 7 && tcLines[0].startsWith("【agent-playbook 常驻指令 v10 · 开始】") && tcLines[tcLines.length - 1] === "【agent-playbook 常驻指令 · 结束】");
  ok("常驻指令 v10 长度预算：正文 ≤650 字符 / 含头尾 ≤820 字符", tcBody.length <= 650 && tcBlock.length <= 820, `正文 ${tcBody.length} / 含头尾 ${tcBlock.length}`);
  const tcDir = path.join(tmp, "触发配置夹具");
  fs.mkdirSync(path.join(tcDir, "data"), { recursive: true });
  const tcFile = (name, body) => {
    const p = path.join(tcDir, name);
    fs.writeFileSync(p, body, "utf8");
    return p;
  };
  const tcCur = tcFile("cur.md", tcBlock + "\n");
  const tcOld = tcFile("old.md", tcBlock.replace(/v\d+/, "v0"));
  const tcPlain = tcFile("plain.md", "- 提到 list.mjs 但没有标记\n");
  const tcRef = tcFile("ref.md", "- 普通内容\n");
  const tcNope = path.join(tcDir, "nope.md");
  const tcState = path.join(tcDir, "data", "触发配置状态.md");
  fs.writeFileSync(tcState, `- 拒绝：${tcRef}（v3，2026-12-15）\n`, "utf8");
  r = run("trigger-check.mjs", ["--file", tcCur, "--file", tcOld, "--file", tcPlain, "--file", tcRef, "--file", tcNope, "--data", path.join(tcDir, "data"), "--json"], project);
  const tc = JSON.parse(r.out);
  const tcSt = Object.fromEntries(tc.files.map((f) => [path.basename(f.path), f.state]));
  ok(
    "trigger-check：五态判定（current/outdated/unmarked/refused/missing）",
    tcSt["cur.md"] === "current" && tcSt["old.md"] === "outdated" && tcSt["plain.md"] === "unmarked" && tcSt["ref.md"] === "refused" && tcSt["nope.md"] === "missing",
    JSON.stringify(tcSt),
  );
  ok("trigger-check：缺失或版本旧时给出提议", tc.verdict === "propose" && tc.proposal.includes("old.md"));
  ok("trigger-check：检索检查不受 cwd 影响（共享库固定指技能自己的）", tc.search && tc.search.ok === true);
  r = run("trigger-check.mjs", ["--file", tcCur, "--data", path.join(tcDir, "data"), "--json"], project);
  const tcOk = JSON.parse(r.out);
  ok("trigger-check：已配好就静默（不提议）", tcOk.verdict === "ok" && tcOk.proposal === "");
  const tcBom = tcFile("bom.md", "\uFEFF" + tcBlock);
  r = run("trigger-check.mjs", ["--file", tcBom, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：带 BOM 的文件也能认出标记", JSON.parse(r.out).files[0].state === "current");
  // magpie sync 会把源文件 BOM 带到目标文件的块首：块不在文件第一行时，BOM 落在行首。
  // 只剥「整个文件开头」那个 BOM 是不够的 —— 不认行首 BOM 就会把已配好判成「没有这段」。
  const tcBomMid = tcFile("bom-mid.md", "# 我的全局规则\n\n- 自己写的一条\n\n" + "\uFEFF" + tcBlock + "\n");
  r = run("trigger-check.mjs", ["--file", tcBomMid, "--data", path.join(tcDir, "data"), "--json"], project);
  const tcBomMidState = JSON.parse(r.out).files[0].state;
  ok("trigger-check：块首行带 BOM（块不在文件第一行）也判 current", tcBomMidState === "current", tcBomMidState);
  ok("trigger-check：只读，不写任何文件", !fs.existsSync(tcNope) && fs.readFileSync(tcState, "utf8").trim().split(/\r?\n/).length === 1);
  const tcBracketDir = path.join(tcDir, "My (tools)");
  fs.mkdirSync(tcBracketDir, { recursive: true });
  const tcBracket = path.join(tcBracketDir, "CLAUDE.md");
  fs.writeFileSync(tcBracket, "- 普通内容\n", "utf8");
  fs.writeFileSync(tcState, `- 拒绝：${tcRef}（v3，2026-12-15）\n- 拒绝：${tcBracket}（v3，2026-12-15）\n`, "utf8");
  r = run("trigger-check.mjs", ["--file", tcBracket, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：拒绝记录里的路径含半角括号也能匹配", JSON.parse(r.out).files[0].state === "refused");
  fs.writeFileSync(tcState, `\uFEFF- 拒绝：${tcRef}（v3，2026-12-15）\n`, "utf8");
  r = run("trigger-check.mjs", ["--file", tcRef, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：状态文件带 BOM 也认得拒绝记录", JSON.parse(r.out).files[0].state === "refused");
  const tcV2 = tcFile("v2.md", tcBlock.replace(/v\d+/, "v2") + "\n");
  const tcSlim = tcFile("slim.md", tcBlock.split("\n").slice(1, -1).join("\n") + "\n");
  r = run("trigger-check.mjs", ["--file", tcV2, "--file", tcSlim, "--data", path.join(tcDir, "data"), "--json"], project);
  const tcUp = JSON.parse(r.out).files;
  ok(
    "trigger-check：v2 判旧版待升级、无标记瘦版判同类待替换",
    tcUp[0].state === "outdated" && tcUp[0].kind === "upgrade" && tcUp[0].version === 2 && tcUp[1].state === "unmarked" && tcUp[1].similar === true,
    JSON.stringify(tcUp.map((x) => [x.state, x.kind || "", x.similar || false])),
  );
  // v6 新增的「能力发现阶梯」特征句：无标记的同类文字也要判 similar（升级时原地替换，不叠第二份）
  const tcV6Plain = tcFile("v6plain.md", "- 手册/skill 没写明用什么工具时，按这条查一次：list.mjs --search → magpie tools → 环境自带 → 停下问用户。\n");
  r = run("trigger-check.mjs", ["--file", tcV6Plain, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：无标记的 v6 式文字（含 magpie tools）判同类", JSON.parse(r.out).files[0].state === "unmarked" && JSON.parse(r.out).files[0].similar === true);
  // v7 新增：环境自带那句里的 ToolSearch 也是特征
  const tcV7Plain = tcFile("v7plain.md", "- Claude Code 里延迟 MCP 工具用 ToolSearch 拉 schema 再调。\n");
  r = run("trigger-check.mjs", ["--file", tcV7Plain, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：无标记的 v7 式文字（含 ToolSearch）判同类", JSON.parse(r.out).files[0].state === "unmarked" && JSON.parse(r.out).files[0].similar === true);
  // v8 新增：第 1 条改成「要交东西（…）之前先跑一次 list.mjs」——新句式也是特征
  const tcV8Plain = tcFile("v8plain.md", "- 要交东西（文案、方案、成片等）之前，先跑一次 list.mjs \"<要做的事>\" 看有没有对口手册。\n");
  r = run("trigger-check.mjs", ["--file", tcV8Plain, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：无标记的 v8 式文字（要交东西…先跑 list.mjs）判同类", JSON.parse(r.out).files[0].state === "unmarked" && JSON.parse(r.out).files[0].similar === true);
  // v9 新增：第 1 条补 list.mjs 定位提示（不在 PATH / scripts/list.mjs）——新句式也是特征
  const tcV9Plain = tcFile("v9plain.md", "- 要交东西（文案、方案、成片等）之前，先跑一次 list.mjs 看有没有对口手册（list.mjs 不在 PATH 上：在已装 agent-playbook skill 的 scripts/list.mjs，用 node <路径> 跑）。\n");
  r = run("trigger-check.mjs", ["--file", tcV9Plain, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：无标记的 v9 式文字（list.mjs 不在 PATH / scripts/list.mjs）判同类", JSON.parse(r.out).files[0].state === "unmarked" && JSON.parse(r.out).files[0].similar === true);
  // v10 新增：路径句带 agent-playbook-data 注、--top 5、「没出弱信号提示」——新句式也是特征
  const tcV10Plain = tcFile("v10plain.md", "- 先跑 `node ~/.claude/skills/agent-playbook/scripts/list.mjs \"<用户原话或任务词>\" --top 5`（`agent-playbook-data` 没有 scripts）；没出弱信号提示 ≠ 有对口。\n");
  r = run("trigger-check.mjs", ["--file", tcV10Plain, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：无标记的 v10 式文字（--top 5 / agent-playbook-data / 没出弱信号提示）判同类", JSON.parse(r.out).files[0].state === "unmarked" && JSON.parse(r.out).files[0].similar === true);
  // v10 措辞同步：新短语「没出弱信号提示」是特征；已装旧版 v10 的「没出「疑似没有对口」提示」也保留识别（不叠第二份）
  const tcV10NewPhrase = tcFile("v10newphrase.md", "- 没出弱信号提示 ≠ 有对口，unknown 不能默认可用。\n");
  const tcV10OldPhrase = tcFile("v10oldphrase.md", "- 没出「疑似没有对口」提示 ≠ 有对口，unknown 不能默认可用。\n");
  r = run("trigger-check.mjs", ["--file", tcV10NewPhrase, "--file", tcV10OldPhrase, "--data", path.join(tcDir, "data"), "--json"], project);
  const tcV10Phrase = JSON.parse(r.out).files;
  ok("trigger-check：v10 新措辞「没出弱信号提示」判同类", tcV10Phrase[0].state === "unmarked" && tcV10Phrase[0].similar === true, tcV10Phrase[0].state);
  ok("trigger-check：旧版 v10 措辞「没出「疑似没有对口」提示」仍判同类", tcV10Phrase[1].state === "unmarked" && tcV10Phrase[1].similar === true, tcV10Phrase[1].state);
  const tcV10OldBlock = tcFile("v10oldblock.md", tcBlock.replace("没出弱信号提示", "没出「疑似没有对口」提示") + "\n");
  r = run("trigger-check.mjs", ["--file", tcV10OldBlock, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：已装旧版 v10（标记 v10、旧措辞）仍判 current，不重复提议", JSON.parse(r.out).files[0].state === "current");
  const tcDbl = tcFile("dbl.md", tcBlock + "\n\n" + tcBlock + "\n");
  const tcHollow = tcFile("hollow.md", "【agent-playbook 常驻指令 v3 · 开始】\n\n【agent-playbook 常驻指令 · 结束】\n");
  const tcNoEnd = tcFile("noend.md", "【agent-playbook 常驻指令 v3 · 开始】\n- 提到 list.mjs\n");
  r = run("trigger-check.mjs", ["--file", tcDbl, "--file", tcHollow, "--file", tcNoEnd, "--data", path.join(tcDir, "data"), "--json"], project);
  const tcRepair = JSON.parse(r.out).files.map((f) => f.state + "/" + (f.kind || ""));
  ok("trigger-check：多段 / 空壳 / 缺结束行都判要修", tcRepair.join(",") === "outdated/merge,outdated/repair,outdated/repair", tcRepair.join(","));
  r = run("trigger-check.mjs", ["--file", tcDir, "--data", path.join(tcDir, "data"), "--json"], project);
  ok("trigger-check：--file 指向目录不崩、判 missing", r.code === 0 && JSON.parse(r.out).files[0].state === "missing");
  r = run("trigger-check.mjs", ["--file", "--json"], project);
  ok("trigger-check：--file 缺值报参数错误（exit 2）", r.code === 2);

  console.log("list.mjs 内嵌触发配置检测（首次命中自动检测）");
  const tcRunList = (home, args) =>
    execFileSync(process.execPath, [path.join(scripts, "list.mjs"), ...args], {
      cwd: project,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "pipe"],
      env: { ...process.env, USERPROFILE: home, HOME: home, AGENT_PLAYBOOK_NO_OPEN: "1" },
    });
  const tcHomeRoot = path.join(tmp, "tc-homes");
  const tcHomeMake = (name, content) => {
    const h = path.join(tcHomeRoot, name);
    fs.mkdirSync(path.join(h, ".claude"), { recursive: true });
    const fp = path.join(h, ".claude", "CLAUDE.md");
    if (content !== null) fs.writeFileSync(fp, content, "utf8");
    return { h, f: fp };
  };
  const th1 = tcHomeMake("unmarked", "# my rules\n- be nice\n");
  const lo1 = tcRunList(th1.h, ["剪个片"]);
  const lj1 = JSON.parse(tcRunList(th1.h, ["剪个片", "--json"]));
  ok("list.mjs：未配置 → 输出带 [触发配置] 提议（置顶插入 / 备份 / 回退），JSON 带 trigger_config", lo1.includes("[触发配置]") && !!lj1.trigger_config && lj1.trigger_config.verdict === "propose" && /备份/.test(lj1.trigger_config.proposal) && /回退/.test(lj1.trigger_config.proposal) && /最前面/.test(lj1.trigger_config.proposal));
  ok("list.mjs 检测只读：未改动全局文件", fs.readFileSync(th1.f, "utf8") === "# my rules\n- be nice\n");
  const th2 = tcHomeMake("current", tcBlock + "\n");
  const lo2 = tcRunList(th2.h, ["剪个片"]);
  const lj2 = JSON.parse(tcRunList(th2.h, ["剪个片", "--json"]));
  ok("list.mjs：v3 已配好 → 静默（无 [触发配置]）", !lo2.includes("[触发配置]") && lj2.trigger_config === undefined);
  const th3 = tcHomeMake("old", tcBlock.replace(/v\d+/, "v2") + "\n");
  ok("list.mjs：v2 旧版 → 提示升级", tcRunList(th3.h, ["剪个片"]).includes("升级"));
  const th4 = tcHomeMake("refused", "# rules\n");
  const th4data = path.join(th4.h, ".agents", "skills", "agent-playbook-data");
  fs.mkdirSync(th4data, { recursive: true });
  fs.writeFileSync(path.join(th4data, "触发配置状态.md"), `- 拒绝：${th4.f}（v3，2026-12-15）\n`, "utf8");
  ok("list.mjs：拒绝过 → 静默（不反复骚扰）", !tcRunList(th4.h, ["剪个片"]).includes("[触发配置]") && !tcRunList(th4.h, ["写个口播"]).includes("[触发配置]"));
  ok("list.mjs：触发提示文案不承诺脚本未实现的会话级状态（如实写每次检索都会带）", !lo1.includes("只提一次") && lo1.includes("每次检索") && tcRunList(th1.h, ["剪个片"]).includes("[触发配置]"));
  console.log("默认数据目录（装完不用选工作目录）");
  const installed = path.join(tmp, "home", ".claude", "skills", "agent-playbook");
  fs.cpSync(path.join(repo, "skills", "agent-playbook"), installed, { recursive: true });
  const elsewhere = path.join(tmp, "随便一个项目");
  fs.mkdirSync(elsewhere, { recursive: true });
  const runAt = (script, args, cwd) => {
    try {
      return { code: 0, out: execFileSync(process.execPath, [script, ...args], { cwd, encoding: "utf8", stdio: ["ignore", "pipe", "pipe"], env: { ...process.env, AGENT_PLAYBOOK_NO_OPEN: "1" } }) };
    } catch (err) {
      return { code: err.status ?? 1, out: `${err.stdout ?? ""}${err.stderr ?? ""}` };
    }
  };
  const dataDir = path.join(tmp, "home", ".claude", "skills", "agent-playbook-data");
  const is = path.join(installed, "scripts");
  r = runAt(path.join(is, "new.mjs"), ["默认手册", "--id", "default-manual"], elsewhere);
  const defaultFile = path.join(dataDir, "manuals", "默认手册", "default-manual.md");
  ok("手册落在 skill 旁边的数据目录", r.code === 0 && fs.existsSync(defaultFile), r.out.split("\n")[0]);
  ok("数据目录不在 skill 目录里（更新不会删）", !defaultFile.startsWith(installed + path.sep));
  fs.writeFileSync(defaultFile, fm("default-manual", "测试免选工作目录的默认手册。当测试时使用。"), "utf8");
  r = runAt(path.join(is, "finish.mjs"), [], elsewhere);
  ok("在别的项目里也能收尾", r.code === 0, r.out.split("\n").slice(-2).join(" "));
  ok("看板生成在数据目录", fs.existsSync(path.join(dataDir, "看板.html")));

  console.log("magpie 安装路径");
  const magHome = path.join(tmp, "maghome");
  const magSkill = path.join(magHome, ".config", "magpie", "library", "skills", "agent-playbook");
  fs.cpSync(path.join(repo, "skills", "agent-playbook"), magSkill, { recursive: true });
  const magData = path.join(magHome, ".agents", "skills", "agent-playbook-data");
  fs.mkdirSync(path.join(magData, "manuals", "mag"), { recursive: true });
  fs.writeFileSync(
    path.join(magData, "manuals", "mag", "MANUAL.md"),
    fm("mag-manual", "测试 magpie 安装路径下的手册。当测试时使用。"),
    "utf8",
  );
  const runMag = (script, args) => {
    try {
      return {
        code: 0,
        out: execFileSync(process.execPath, [path.join(magSkill, "scripts", script), ...args], {
          cwd: elsewhere,
          encoding: "utf8",
          stdio: ["ignore", "pipe", "pipe"],
          // 家目录要同时给 USERPROFILE（Windows）和 HOME（POSIX）——lib.mjs 用 os.homedir()，两平台读的不一样。
          env: { ...process.env, USERPROFILE: magHome, HOME: magHome, AGENT_PLAYBOOK_NO_OPEN: "1" },
        }),
      };
    } catch (err) {
      return { code: err.status ?? 1, out: `${err.stdout ?? ""}${err.stderr ?? ""}` };
    }
  };
  r = runMag("check.mjs", ["--fix"]);
  ok(
    "magpie 安装：check 认得私有手册和共享书库",
    r.code === 0 && r.out.includes("私有 1 本") && r.out.includes("共享 10 本") && r.out.includes("经验手册 3 本"),
    r.out.split("\n").slice(-3).join(" "),
  );
  r = runMag("list.mjs", ["mag"]);
  ok("magpie 安装：list 能搜到私有手册", r.code === 0 && r.out.includes("mag-manual"));

  console.log("全局安装了 skill 也不抢项目根");
  const fakeHome = path.join(tmp, "假主目录");
  fs.mkdirSync(path.join(fakeHome, ".agents", "skills", "agent-playbook"), { recursive: true });
  const inFakeHome = path.join(fakeHome, "随便一个项目");
  fs.mkdirSync(inFakeHome, { recursive: true });
  fs.writeFileSync(path.join(inFakeHome, "package.json"), "{}\n");
  r = run("build.mjs", [], inFakeHome);
  ok("项目里有 package.json 就不写回全局 skill 的父目录",
    r.code === 0 && fs.existsSync(path.join(inFakeHome, "看板.html")) && !fs.existsSync(path.join(fakeHome, "看板.html")),
    r.out.split("\n")[0]);

  console.log("对外发布导出（白名单 + 校验）");
  const exportScript = path.join(repo, "tools", "export-public.mjs");
  // 公开仓库的 skills 包里不带 tools/（发布工具只在私有开发源），clone 下来跑 smoke 时跳过这组
  if (!fs.existsSync(exportScript)) console.log("  skip（这份克隆没有 tools/export-public.mjs）");
  else {
  const runExport = (args) => {
    try {
      const out = execFileSync(process.execPath, [exportScript, ...args], {
        cwd: repo,
        encoding: "utf8",
        stdio: ["ignore", "pipe", "pipe"],
      });
      return { code: 0, out };
    } catch (err) {
      return { code: err.status ?? 1, out: `${err.stdout ?? ""}${err.stderr ?? ""}` };
    }
  };
  const exportDir = path.join(tmp, "public-export");
  let er = runExport(["--out", exportDir]);
  ok(
    "导出只含白名单（无 manuals / 看板.html / _维护）",
    er.code === 0 &&
      fs.existsSync(path.join(exportDir, "skills", "agent-playbook", "SKILL.md")) &&
      !fs.existsSync(path.join(exportDir, "manuals")) &&
      !fs.existsSync(path.join(exportDir, "看板.html")) &&
      !fs.existsSync(path.join(exportDir, "_维护")),
    er.out.split("\n").slice(-2).join(" "),
  );
  fs.mkdirSync(path.join(exportDir, "manuals"), { recursive: true });
  fs.writeFileSync(path.join(exportDir, "manuals", "私有.md"), "x\n");
  er = runExport(["--verify-only", "--out", exportDir]);
  ok("私有文件混入时校验失败（退出码 1）", er.code === 1 && er.out.includes("白名单外文件混入"), er.out.split("\n").slice(-2).join(" "));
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

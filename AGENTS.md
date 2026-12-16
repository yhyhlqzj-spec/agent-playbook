# AGENTS.md

这个仓库是 **Agent Playbook 系统本身**（一个 Skill + 几个脚本），你的手册是另一回事。手册文件是 `<英文id>.md`（如 `ai-editing.md`，也认旧 `MANUAL.md`），不是平台技能。

## 只读一份就能接手

**先读 [`docs/系统总览.md`](docs/系统总览.md)**——项目是什么、架构与运行链路、目录地图、脚本表、写手册规矩、测试与 CI、日常一轮、新机器安装、发版流程、为什么是两个仓库、明确不做，全在那一份里。要写 / 改手册的格式细节看 [`docs/手册格式.md`](docs/手册格式.md)，装到哪与排错看 [`docs/安装与排错.md`](docs/安装与排错.md)。

## 仓库角色

- 本仓库（`origin` = 私有开发源仓库，地址找维护者要）是**唯一开发源**：代码、共享手册、私有手册、看板、`tools/` 都在这。日常提交只推这里。
- `public`（公开仓库 `yhyhlqzj-spec/agent-playbook`）**只是发布渠道**，只有发版时才推，且不含 `manuals/`、`看板.html`、`_维护/`。
- 新机器怎么装、日常一轮怎么走、冲突怎么合、怎么发版：**按 `docs/系统总览.md` 第九、十、十一节执行**，不要凭印象 push。

## 最重要的一条

**动过 `manuals/` 里的任何一本，收尾必须跑：**

```bash
node skills/agent-playbook/scripts/finish.mjs
```

它会重建 `看板.html`、自检、列清单。退出码非 0 就是没交付完。

用手册时发现问题：跑不通 / 写错 → 当场改；缺口 / 更好方法 / 拿不准 → 先问用户，或把反馈给维护者。

## 结构约定

| 路径 | 是什么 | 能不能手改 |
|---|---|---|
| `skills/agent-playbook/` | 系统本体 | 可以，改完要同步 README |
| `skills/agent-playbook/library/` | 共享书库（技能内置，公共手册，只读发布） | 可以改，但每本都要过审核门：通用可复用、无内部信息、name 全局唯一、带 `updated` |
| `skills/agent-playbook/scripts/*.mjs` | 七个零依赖脚本（含打开面板、复制） | 可以，改完必须跑通 `node scripts/check.mjs` |
| `skills/agent-playbook/templates/MANUAL.template.md` | 新手册骨架 | 可以 |
| `manuals/` | 维护者自己的私有手册（脚本会优先用仓库里这套） | 可以改，改完跑 `finish.mjs`；**进私有仓库，不进公开仓库** |
| `看板.html` | 生成物（含私有手册内容） | 不要手改，跑 `build.mjs` 或 `tools/install.mjs`；进私有仓库、不进公开仓库 |
| `tools/install.mjs` `tools/sync-install.mjs` | 新机器安装 / 日常同步到本机四个安装位 + 重建看板 | 可以，改完在干净机器上验证一次 |
| `_维护/` | 问题池、使用画像、方案草稿 | 随手改；进私有仓库、不进公开仓库 |
| `_维护/案例/` | 提示词案例卡（《提示词逆向》第十节指定落点） | 可以，不进 library / manuals、不参与检索 |

## 写手册的规矩

1. `description` 必须写清「什么场景、用户会怎么说」，否则列表和检索命不中。
2. 每一步都要写清**做完交付什么**（成品 / 路径 / 结果）。
3. 只写「会再做 + 做过两遍（或机制清楚）+ 说清交付什么」的活；一次性的坑不写。
4. 工具只写「需要哪类能力」，不写具体命令和参数；用户指定或唯一可行的工具可写名字，标出来并保留可替换。
5. 不建第二套结构：没有 `capabilities/`、`knowledge/`、`cases/`。
6. 手册给指引，不压判断：只给方向 + 交付要求，具体怎么做、用什么工具由 agent 决定；不写「关联」。

## 别做的事

- ❌ 不装 Windows 计划任务、不起常驻进程、不挂 git hook。维护 = 人/agent 在收尾时跑一次。
- ❌ 不打包 zip 发布。发布走 GitHub + `npx skills add`。
- ❌ 不把私有手册 / 看板 / `_维护/` 推到**公开仓库**（`public`）；共享书库（`skills/agent-playbook/library/`）只收审核过的公共手册，不收任何人的私有手册。私有手册只进私有仓库（`origin`）。
- ❌ 不加 npm 依赖。脚本只用 `node:` 内置模块。
- ❌ 不对共享分支 force push（规矩见 `docs/系统总览.md` 第九节）。

## 脚本改动后的最低验证

```bash
node test/smoke.mjs                             # 冒烟测试，必须全过
node test/retrieval.mjs                         # 检索回归，必须全过
node skills/agent-playbook/scripts/check.mjs    # 结论必须是「正常」
node skills/agent-playbook/scripts/list.mjs
node skills/agent-playbook/scripts/finish.mjs   # 必须 0 退出
```

CI（GitHub Actions）两组：smoke 六组矩阵（Ubuntu / Windows × Node 18/20/22）；`retrieval + catalog snapshot`（`build-catalog.mjs --check` + `test/retrieval.mjs`）。

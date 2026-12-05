# AGENTS.md

这个仓库是 **Agent Playbook 系统本身**（一个 Skill + 几个脚本），你的手册是另一回事。手册文件是 `MANUAL.md`，不是平台技能。

## 最重要的一条

**动过 `manuals/` 里的任何一本，收尾必须跑：**

```bash
node skills/agent-playbook/scripts/finish.mjs
```

它会重建 `看板.html`、自检、列清单。退出码非 0 就是没交付完。

用手册时发现问题，记一条信号（不改手册）：

```bash
node skills/agent-playbook/scripts/log.mjs --manual <name> --signal gap|wrong|better|missing --note "说明"
```

同一本累计 2 条会提示待升级；改过手册后旧信号自动失效。

## 结构约定

| 路径 | 是什么 | 能不能手改 |
|---|---|---|
| `skills/agent-playbook/` | 系统本体 | 可以，改完要同步 README |
| `skills/agent-playbook/library/` | 共享书库（技能内置，公共手册，只读发布） | 可以改，但每本都要过审核门：通用可复用、无内部信息、name 全局唯一、带 `updated` |
| `skills/agent-playbook/scripts/*.mjs` | 八个零依赖脚本（含打开面板、复制、信号） | 可以，改完必须跑通 `node scripts/check.mjs` |
| `skills/agent-playbook/templates/MANUAL.template.md` | 新手册骨架 | 可以 |
| `manuals/` | 开发者仓库自己的手册（脚本会优先用项目里这套） | 随便改，但**不要提交**（已 gitignore） |
| `看板.html` | 生成物 | 不要手改，跑 `build.mjs` |
| `legacy/` | 旧的 Python 版工具与文档 | 只读，别再往里加东西 |

## 写手册的规矩

1. `description` 必须写清「什么场景、用户会怎么说」，否则列表和检索命不中。
2. 每一步都要有**可验收的标准**。
3. 只写「会再做 + 做过两遍（或机制清楚）+ 能验收」的活；一次性的坑不写。
4. 工具只写「需要哪类能力」，不写具体命令和参数；用户指定或唯一可行的工具可写名字，标出来并保留可替换。
5. 不建第二套结构：没有 `capabilities/`、`knowledge/`、`cases/`。
6. 手册给指引，不压判断：只给方向 + 验收锚，具体怎么做、用什么工具由 agent 决定；不写「关联」。

## 别做的事

- ❌ 不装 Windows 计划任务、不起常驻进程、不挂 git hook。维护 = 人/agent 在收尾时跑一次。
- ❌ 不打包 zip 发布。发布走 GitHub + `npx skills add`。
- ❌ 不把用户手册提交到仓库。共享书库（`skills/agent-playbook/library/`）只收审核过的公共手册，不收任何人的私有手册。
- ❌ 不加 npm 依赖。脚本只用 `node:` 内置模块。

## 脚本改动后的最低验证

```bash
node test/smoke.mjs                             # 冒烟测试，必须全过
node skills/agent-playbook/scripts/list.mjs
node skills/agent-playbook/scripts/finish.mjs   # 必须 0 退出
```

CI（GitHub Actions）会在 Ubuntu + Windows、Node 18/20/22 上跑 `test/smoke.mjs`。

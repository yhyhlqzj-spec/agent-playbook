<p align="center"><img src="docs/logo.svg" width="96" alt="Agent Playbook"></p>

# Agent Playbook

装一个 skill，把重复的活写成手册。下次说「按 XX 手册做」，agent 自己读、照着做、按验收标准验。

**是什么**：一个 Agent Skill + 一堆 `MANUAL.md` 手册 + 内置共享书库。不是 MCP、不是插件、不起服务、零依赖。

**手册只写**：怎么做 + 怎么算做完（方法 + 验收）；坑、参数、用什么工具都不归它。

**怎么用**：装好即用、不用选目录；共享书库只读，想改就复制到私有再改；多手册任务按阶段用，一次读一本。

详细用法（小白向）：[`使用说明`](使用说明.md)。

## 安装

```bash
npx skills add yhyhlqzj-spec/agent-playbook
```

仓库里只有 **1 个 skill** `agent-playbook`；共享书库在它内部的 `library/`，跟着一起装、一起更新。

装完就能用，**不用选工作目录**：手册默认放在 skill 旁边的 `agent-playbook-data/`。**Node 18+，零依赖**；`npx skills update` 只换 skill 本身，不碰你的手册和看板。

想看手册架（离线单文件，双击也能开）：

```bash
node <skill目录>/scripts/open.mjs
```

加 `--print` 只打印链接、不弹窗。

## 长这样

![看板](docs/panel.png)

一本完整手册示例：[`examples/每周数据周报/MANUAL.md`](examples/每周数据周报/MANUAL.md)。

---

## 它到底解决什么问题

同一个活干第二遍时，agent 还是从零摸索：忘了上次的坑、参数、验收标准。你再说一遍，它再踩一遍。

Agent Playbook 让这件事有落点：

| 没有它 | 有它 |
|---|---|
| 每次重讲一遍流程 | 说"按剪辑手册做"，agent 自己读 |
| 坑踩第二遍才想起来 | 坑记进 agent 记忆，下次先避开（手册只写方法+验收） |
| "做完了"但没标准 | 每步有验收，过了才算完 |
| 经验散在聊天记录里 | 沉淀成文件，可 review、可交付、可传承 |

它**不新增能力**（不加工具、不加模型），它加的是**经验**。

---

## 用起来长这样

**第一次做某类活** —— 正常做，不用管它。

**第二次** —— 跟 agent 说：

> 「这活以后还得干，把流程记成手册」

agent 会：

1. `node scripts/new.mjs AI剪辑 --id ai-editing` 建骨架
2. 按「何时用 / 何时不用 / 前置条件 / 步骤(每步验收)」填实（三节必写；坑、工具、参数记到记忆系统，不进手册）
3. `node scripts/finish.mjs` → 自检 + 生成看板 + 自动打开面板

**以后每次** —— 说「按剪辑手册来」，它读手册、照做、按验收标准验。手册只是这类活的**下限**，不是全集：没写的环节它照样可以用其他 skill / MCP / 记忆，手册不把工具写成白名单。

**手册用着用着发现不对** —— 当场改，改完再跑一次 `finish.mjs`。手册是活的。

**用了手册，分开处理** —— 跑不通/写错就当场改；缺口/更好方法/拿不准记一条信号（先不改手册）：

```bash
node <skill目录>/scripts/log.mjs --manual <name> --signal gap|wrong|better|missing --note "一句说明"
```

同一本累计 **2 条**，`finish` 和看板标「待升级」提醒回头处理；修好后关掉信号：`log.mjs --manual <name> --resolve`（或先 `--list` 看 id，再 `--resolve <id>` 按条关），拿不准就问用户。**只对私有手册计数**；共享手册只在开发端升级，用户端记了也不计入待升级。

**用户说「打开手册 / 打开工作手册 / 打开手册面板 / 看板」** —— 跑 `node <skill目录>/scripts/open.mjs`，把面板打开给用户看。agent 命中这个 skill 时也会自动跑一次 `open.mjs --auto`（只在 Orca 里真开标签，别的地方只打印链接，不打扰）。**不用专门建一本「打开手册」手册**——这是系统自带命令，不是一项要沉淀的活。

---

## 目录

**装完不用选工作目录。** 手册默认放在 agent 的 skills 目录旁边：

```
~/.<agent>/skills/                    ← 你的 agent 的 skills 目录，例如
│                                        ~/.agents/skills/（magpie 默认）、
│                                        ~/.claude/skills/、~/.codex/skills/…
├── agent-playbook/                   ← 唯一技能，更新会替换
│   ├── SKILL.md
│   ├── scripts/, templates/, version.json
│   └── library/<场景名>/MANUAL.md    ← 共享书库，只读，跟着技能一起更新
└── agent-playbook-data/              ← 你的手册和看板，更新不会碰
    ├── manuals/视频剪辑/MANUAL.md
    └── 看板.html
```

全局安装时不管装到哪个 agent 目录，手册都统一落在 `~/.agents/skills/agent-playbook-data/`，换 agent / 换分发器不会丢；项目里自带 `skills/` 的则是项目内安装，手册落在项目自己的 skills 旁边。

如果当前项目里本来就有 `manuals/`，会继续用项目里那套（老用法兼容）。

**系统文件和你的手册严格分开。** 更新只动**已安装的 skill 目录**（`.claude/skills/…`、`.agents/skills/…` 或全局），绝不碰 `manuals/` 或 `agent-playbook-data/`。

### 共享书库（技能内置，只读）

- 书库在 `agent-playbook/library/`，跟着唯一技能一起装、一起更新，**不是第二个 skill**。
- **本地只读**；更新走 `npx skills update`，你不用写任何同步脚本。
- 想改共享手册 → **复制到你的 `manuals/` 再改**；改不好把私有那本删掉，就回到共享原版。
- **同名 = 同一本**：用你私有那本，共享版只作参考；面板会提示同名，自检会提示，但系统不自动合并、也不生成 `-2` 副本。
- 你的私有手册永远不上传；想贡献给公共库就提 PR。

---

## 命令

`<skill目录>` = 装好的 skill 目录（就是 `SKILL.md` 所在那层）：

```bash
node <skill目录>/scripts/list.mjs [关键词]        # 有哪些手册（带词按相关度排；不带词列全部）
node <skill目录>/scripts/new.mjs <场景> --id <id> # 建骨架
node <skill目录>/scripts/copy.mjs <手册名>        # 复制共享手册到私有
node <skill目录>/scripts/log.mjs --manual <name> --signal ... --note "..."  # 记信号（--list 列 / --resolve 关）
node <skill目录>/scripts/build.mjs                # 只更新看板
node <skill目录>/scripts/check.mjs [--fix]        # 只自检（退出码 0/1）
node <skill目录>/scripts/finish.mjs               # 收尾标准动作
node <skill目录>/scripts/open.mjs                 # 打开手册面板（看板）
node <skill目录>/scripts/open.mjs --print         # 只打印链接，不弹浏览器
```

例如装在 `.claude/skills/agent-playbook/`，收尾就是：

```bash
node .claude/skills/agent-playbook/scripts/finish.mjs
```

在项目根目录跑（脚本会自己向上找 `manuals/`）。

只依赖 Node 内置模块，**无依赖、无网络、无后台进程、不写系统计划任务**。

---

## 手册格式

```markdown
---
name: ai-editing
description: 把已有素材剪成一条能发的片子。当用户说"剪片/出片/加字幕并导出"时使用。
---

# 视频剪辑 · 作业手册

## 一、何时用           ← 必写
## 二、何时不用         ← 建议
## 三、前置条件         ← 必写
## 四、步骤             ← 必写，每步都要有验收
```

（文件名是 `MANUAL.md`；不写「关联」，也不记录用哪个 SKILL / MCP / CLI。）

三条底线（指引，不是死规则）：

1. **`description` 写清"什么场景、用户会怎么说"** —— 系统列表和检索靠它。
2. **每一步都有验收锚** —— "生成视频"不是验收，"1080×1920、-14 LUFS、抽 3 帧无黑屏"才是。
3. **工具只写能力类型** —— 具体工具、命令、参数不写进手册；用户指定或唯一可行的工具可写名字，但要标出来并保留可替换。

### 什么内容落哪

| 内容 | 落点 | 例子 |
|---|---|---|
| 可复用的作业流程 + 能判对错的验收 | **手册**（`manuals/`，文件是 `MANUAL.md`） | 剪一条片子的步骤和每步验收 |
| 工具怎么装、命令参数怎么用 | **工具自己的 SKILL** | OpenFilm 的 `render` 参数，手册只引用不抄 |
| 坑、报错、实测值、工具选择 | **agent 自己的记忆工具** | 音色、BGM、字幕时间戳语义、交付阈值 |

记忆不在本系统里：各 agent 用自己的记忆工具，手册不记录这些，也不把工具选择写成规定。

一个大任务要用多本手册时按阶段用：开局只用 `list.mjs` 筛候选、只读 frontmatter 和标题；一次只展开当前阶段那本，阶段结束用三行交接（产物路径 / 验收证据 / 下阶段入口）带到下一阶段；上游没过验收不进下一本。纯使用不跑 `finish.mjs`，只有改过手册才跑、整个任务合并跑一次。

---

## 为什么不做成 MCP / 插件

| 形态 | 为什么不做 |
|---|---|
| MCP server | 要配置、要常驻进程。这个系统只是读写 Markdown，不需要协议 |
| 平台插件 | 绑死一家（Claude / OpenCode / Cursor），失去通用性 |
| CLI 工具集 | 命令一多就没人记。8 个命令脚本 + 1 个共享库，已经是上限 |

**Skill 是这里唯一合理的形态**：零配置、零进程、跨平台，而且它本身就在教 agent 怎么用它。

---

## 更新

```bash
npx skills update            # 更新所有已装 skill
npx skills update agent-playbook
```

更新只替换系统文件；`manuals/` 和 `看板.html` 是你的，不动。

关于更新的几个坑（实测）：

| 情况 | 行为 |
|---|---|
| 上游版本号没变 | 安装器不覆盖本地文件（想同步可重装，或直接以仓库为准手动覆盖） |
| 安装时锁了版本（`...@v0.2.0`） | 永远显示 up-to-date，不会更新 |
| 你手改过 skill 里的文件 | 更新会覆盖掉，改动请提到上游 |
| 更新中途被中断 | 安装器可能先删后装，把 skill 目录清空且锁文件停在旧 commit；恢复办法：从仓库复制 `skills/agent-playbook/` 到已装目录，再把安装器的锁文件（skills CLI 的 lock，通常在 `~/.agents/` 下）里的 `commit` 改成最新提交号 |
| 想知道装的是哪版 | `node <skill目录>/scripts/check.mjs`，第一行有 `(vX.Y.Z)` |

---

## 装好了怎么确认

```bash
node <skill目录>/scripts/check.mjs
```

看到 `结论：正常` 就通了；再看 `node <skill目录>/scripts/list.mjs` 能不能列出手册。

---

## 常见问题

**脚本输出的中文在 Windows 控制台里是乱码？**
控制台代码页不是 UTF-8。先在该窗口执行 `chcp 65001` 再跑；文件本身是 UTF-8，没有损坏。

**`check.mjs` 说"引用的文件不存在"？**
正文里用反引号包住、含 `/` 且以 `.md/.mjs/.js/.json/.html/.txt/.yaml/.yml/.sh/.ps1/.bat` 结尾的字符串会被当作文件引用校验。示例路径请用占位符（含 `<` `>` `*` 的会跳过），或确保文件真的存在。

**手册可以放在子目录吗？**
可以，`manuals/` 下任意层级，只要文件名是 `MANUAL.md`。旧的 `SKILL.md` 也还能读，但自检会提示改名（改名后平台才不会把它当独立技能）。

---

## 开发

```bash
node test/smoke.mjs      # 冒烟测试：空项目 / 坏手册 / BOM / 子目录 / 看板过期 …
```

CI 在 Ubuntu + Windows、Node 18/20/22 上跑这套测试。改脚本先跑它。

---

## 边界

- 只做「手册」。不做知识库、不做语义检索、不做台账审批。
- 手册只写**会再做、做过两遍、有验收标准**的活。一次性的坑不写。（用户明确说"先记着"时例外：照写，但没验证的地方必须标 `⚠️ 未验证`。）
- 工具怎么装怎么用，看工具自己的文档，不复述。

## License

MIT

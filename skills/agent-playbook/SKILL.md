---
name: agent-playbook
description: 把重复性的活沉淀成可照着执行的工作手册（Agent Skills 格式），并在收尾时自检和更新看板。当用户说"记成手册 / 沉淀一下 / 固化流程 / 下次还这么干 / 按手册来 / 更新手册"，或同一类任务已经做过两遍以上、值得写成流程时使用。也用于查已有手册并照着执行。
---

# Agent Playbook · 工作手册系统

一套很轻的东西：**把活写成手册，让 agent 下次照着干。**

不建知识库、不做检索、不起服务。手册就是 `manuals/<场景>/SKILL.md`，标准 Agent Skills 格式，任何支持该格式的 agent 都能直接读。

---

## 一、什么时候该写手册

**满足全部三条才写：**

1. 这类活**还会再做**（不是一次性需求）；
2. 已经**至少做过两遍**，或者能说清背后的机制（不是碰巧成功一次）；
3. 有**可验收的标准**（做完能判断对错）。

**不要写进手册的：**

| 内容 | 该去哪 |
|---|---|
| 某个工具怎么装、参数怎么填 | 工具自己的官方文档 / SKILL（别抄一遍） |
| 一次性的踩坑、临时绕路 | 不写。除非同类问题出现两次，再提炼进对应手册的「常见坑」 |
| 通用大道理（"要细心""先沟通"） | 记忆系统（magpie memory 之类），不是手册 |
| 只有你才知道的内部背景 | 项目 README / 记忆，不是手册 |

一句话：**手册只写"下次还能照做、做完能验收"的东西。**

---

## 二、手册标准结构

每本手册 = 一个目录 + 一个 `SKILL.md`：

```
manuals/<场景名>/SKILL.md
```

`SKILL.md` 必须有两部分：

**1. frontmatter**

```yaml
---
name: jian-ji-chu-pian        # 小写字母/数字/连字符，全局唯一，英文
description: 把已有素材剪成一条能发的片子。当用户说"剪片/出片/加字幕并导出"时使用。
---
```

`description` 是 agent 决定"要不要用这本"的唯一依据。必须写清**什么场景、用户会怎么说、产出什么**。写糊了等于没有。

**2. 正文六节**

| 节 | 写什么 |
|---|---|
| 何时用 | 用户会怎么开口、任务长什么样 |
| 何时不用 | 边界。防止 agent 拿锤子看什么都是钉子 |
| 前置条件 | 环境、输入、权限、账号 |
| 步骤 | 每步：做什么 → 用哪条命令 → **怎么算成功（验收）** |
| 常见坑 | 现象 → 原因 → 怎么办。表格最好用 |
| 关联 | 相关手册、工具文档 |

**验收标准是手册的命根子。** "生成视频"不是验收，"时长为正、分辨率 1080×1920、响度 -14 LUFS、抽 3 帧确认无黑屏"才是。

---

## 三、用已有手册

用户说"按 XX 手册做"或任务命中某本手册时：

1. 先列一下有哪些：`node <skill目录>/scripts/list.mjs`（可带关键词，如 `... list.mjs 字幕`）
2. 读中意的那本的全文：`manuals/<场景名>/SKILL.md`
3. **照它的步骤做，按它的验收标准验。** 不要跳过验收。
4. 做完如果发现手册有错 / 缺步骤：**当场改手册**，然后收尾回流（见第五节）。

`<skill目录>` 就是**本 SKILL.md 所在的那个目录**（你是从它读到这些字的）。脚本会自己向上找 `manuals/` 所在的项目根，所以在项目根执行就行。

---

## 四、写一本新手册

```bash
node <skill目录>/scripts/new.mjs <场景名> --id <英文id>
# 例：node .claude/skills/agent-playbook/scripts/new.mjs 视频剪辑 --id video-cut
```

它会建好 `manuals/<场景名>/SKILL.md` 骨架，并打印下一步该跑的完整命令。然后：

1. 把 `description` 改实（最关键）
2. 按六节填内容，**每一步补上验收**
3. 「常见坑」只写真的踩过的，写清现象和原因
4. 收尾：

```bash
node <skill目录>/scripts/finish.mjs
```

---

## 五、收尾回流（硬规矩）

**只要动过手册，结束任务前必须跑：**

```bash
node <skill目录>/scripts/finish.mjs
```

它做三件事：重建 `看板.html` → 自检（结构 / frontmatter / 引用 / 看板是否最新）→ 列出手册清单。

**不跑等于没交付**：看板是旧的，自检没做，下一任 agent 看到的是过期状态。自检退出码非 0 就必须修到 0。

---

## 六、命令表

`<skill目录>` = 本 SKILL.md 所在目录。常见安装位置：

| 装在哪 | 收尾命令长这样 |
|---|---|
| `.claude/skills/agent-playbook/` | `node .claude/skills/agent-playbook/scripts/finish.mjs` |
| `.agents/skills/agent-playbook/` | `node .agents/skills/agent-playbook/scripts/finish.mjs` |
| 全局 `~/.claude/skills/agent-playbook/` | `node ~/.claude/skills/agent-playbook/scripts/finish.mjs` |

| 命令 | 作用 |
|---|---|
| `node <skill目录>/scripts/list.mjs [关键词]` | 列手册（名称 + 描述 + 路径） |
| `node <skill目录>/scripts/new.mjs <场景名> --id <id>` | 建一本新手册的骨架 |
| `node <skill目录>/scripts/build.mjs` | 只重建看板 `看板.html` |
| `node <skill目录>/scripts/check.mjs [--fix]` | 只自检，退出码 0/1；`--fix` 顺手重建看板 |
| `node <skill目录>/scripts/finish.mjs` | **收尾标准动作**：看板 + 自检 + 清单 |

全部只用 Node 内置模块，无依赖、无网络、无后台进程。**不要写 `node scripts/xxx.mjs`**——那是脚本自己的目录，不是项目根，直接跑会找不到文件。

---

## 七、边界（别越线）

- ❌ 不建 `capabilities/`、`knowledge/`、`cases/` 之类的第二套结构。只有 `manuals/`。
- ❌ 不装系统计划任务、不起常驻进程、不挂 git hook 偷偷跑。维护靠**任务收尾时人/agent 主动跑**。
- ❌ 不把手册写成通用框架或大而全的教程。一本手册解决一类活。
- ❌ 不因为一次失败就改手册。同类问题出现两次、或能说清机制，才写进去。
- ✅ 手册里的命令、路径、参数必须是**实际验证过的**。不确定就写"未验证"或先验证。

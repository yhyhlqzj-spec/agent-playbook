# 共享书库（library）

审核过的公共工作手册，放在唯一技能 `agent-playbook` 内部，跟着技能一起装、一起更新。**本地只读。**

## 怎么装、怎么更新

```bash
npx skills add yhyhlqzj-spec/agent-playbook     # 装唯一技能，书库一起装
npx skills update                                # 更新（书库跟着更新）
```

仓库里只有 **1 个 skill**；书库不是第二个技能，所以没有 `-s` 的区分。装完用 `node <skill目录>/scripts/list.mjs`，输出里标「共享」的就是这里的手册。

## 本地只读

- 共享手册在本地**只读**，更新会整目录替换。
- **想改就复制到私有手册再改**：`agent-playbook-data/manuals/<场景名>/MANUAL.md`。改不好把私有那本删掉，就回到共享原版。
- **同名 = 同一本**：私有优先，共享版只作参考；面板会提示同名，但系统不自动合并、也不生成 `-2` 副本。

## 贡献（PR）与审核门

提 PR 前自查：

- 通用可复用，不含内部路径、品牌隐私、公司数据、版权素材（公开仓库，全世界可见）。
- 文件名用 `<英文id>.md`（= frontmatter `name`，如 `ai-editing.md`；兼容旧 `MANUAL.md`）；`name` 全局唯一（小写字母/数字/连字符），英文语义。
- 三节齐全：何时用 / 前置条件 / 做法（步骤、阶段、要点、清单、原则任选）；有能判对错的验收。
- 正文 ≤ 60 行；若用步骤，≤ 7 步。
- 不写「常见坑」；不写「关联」；工具可以写名字，但标「参考 / 用户指定」，保持可替换。
- 同一类活有多个变体时用「类型清单」一节收着（只列与主干的差异），不另起一本、也不另加经验节。
- 可复用的结构 / 样例不往作业手册正文里加，放它的**附属经验手册** `<作业手册id>-exp.md`：frontmatter 要有 `kind: experience` + `parent: <作业手册id>`，正文按类型分块，每条写清**适用** + **结构 / 经验**。经验手册不设条数 / 行数上限，但不收坑 / 参数 / 实测值，也不参与常规检索。
- frontmatter 带 `updated: YYYY-MM-DD`。

## 目录

```
skills/agent-playbook/library/
├── README.md          ← 本文件
├── <场景名>/<英文id>.md      ← 每本一个目录（= frontmatter name；兼容旧 MANUAL.md）
└── <场景名>/<id>-exp.md      ← 作业手册的附属经验手册（kind: experience，不进常规检索）
```

当前共享手册：AI剪辑（ai-editing）、写作（writing）、AI生成（ai-gen）、高级联网搜索（advanced-web-research）、工作计划（work-plan）、收尾与回流（wrap-up）。附属经验手册：AI生成（ai-gen-exp）。

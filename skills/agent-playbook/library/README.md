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
- 正文 ≤ 150 行（非空行）；若用步骤，≤ 7 步。行数只判臃肿，不卡内容（早期 60 行太紧，会把判断依据删掉）。
- 不写「常见坑」；不写「关联」；工具可以写名字，但标「参考 / 用户指定」，保持可替换。
- 同一类活有多个变体时用「类型清单」一节收着（只列与主干的差异），不另起一本、也不另加经验节。
- 可复用的结构 / 预设不往作业手册正文里加，放它的**附属经验手册** `<作业手册id>-exp.md`（主手册 + 它当**一组**，一起复制 / 同步 / 看板展示）：frontmatter 要有 `name: <id>-exp` + `kind: experience` + `parent: <作业手册id>`，正文用**书本目录两层**——① 通用经验（跨类型）② 分类型预设（每类型一节，节内 1/2/3），每个预设写清**核心结构 + 适配规则**，编号稳定不重排。经验手册不设条数 / 行数上限，但不收坑 / 参数 / 实测值，也不参与常规 Top-K（命中主手册时卡片带出）。
- frontmatter 带 `updated: YYYY-MM-DD`。

## 目录

```
skills/agent-playbook/library/
├── README.md          ← 本文件
├── <场景名>/<英文id>.md      ← 每本一个目录（= frontmatter name；兼容旧 MANUAL.md）
└── <场景名>/<id>-exp.md      ← 作业手册的附属经验手册（kind: experience，不进常规检索）
```

当前共享手册：AI剪辑（ai-editing）、写作（writing）、AI生成（ai-gen）、高级搜索（advanced-web-research）、工作计划（work-plan）、触发配置（trigger-config）、收尾与回流（wrap-up）、视频切分（video-cut）、提示词逆向（prompt-splitting）、短视频信息抓取（short-video-extract）、opencode 中文乱码排查与治本（opencode-utf8）。附属经验手册：AI生成（ai-gen-exp）、视频切分（video-cut-exp）、AI剪辑（ai-editing-exp）。

# 共享手册库（agent-playbook-library）

审核过的公共工作手册，和系统本体 `agent-playbook` 放在同一个仓库里，作为**第二个 skill** 发布。

## 怎么装、怎么更新

```bash
npx skills add yhyhlqzj-spec/agent-playbook -s agent-playbook-library   # 只装共享手册库
npx skills add yhyhlqzj-spec/agent-playbook                            # 两个都装（默认）
npx skills update agent-playbook-library
```

已实测：仓库里 2 个 skill，默认全装；`-s` 可只装一个；`-l` 可先列出有哪些。装完用 `node <agent-playbook 的 skill目录>/scripts/list.mjs` 确认输出里有没有「共享」。

## 本地只读

- 共享手册在本地**只读**，更新会整目录替换。
- **想改就复制到私有手册再改**：`agent-playbook-data/manuals/<场景名>/`。改不好把私有那本删掉，就回到共享原版。
- **同名 = 同一本**：私有优先，共享版只作参考；面板会高亮同名、自检会提示，但系统不自动合并、也不生成 `-2` 副本。

## 贡献（PR）与审核门

提 PR 前自查：

- 通用可复用，不含内部路径、品牌隐私、公司数据、版权素材（公开仓库，全世界可见）。
- `name` 全局唯一（小写字母/数字/连字符），英文语义。
- 三节齐全：何时用 / 前置条件 / 步骤；每步有可判对错的验收。
- 正文 ≤ 60 行、步骤 ≤ 7 步；不写「常见坑」（坑进记忆系统）。
- frontmatter 带 `updated: YYYY-MM-DD`。

## 目录

```
skills/agent-playbook-library/
├── SKILL.md          ← 给 agent 的入口（只读说明）
├── version.json
├── README.md
└── <场景名>/SKILL.md  ← 每本一个目录
```

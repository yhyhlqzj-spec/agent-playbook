## 这是什么改动

- [ ] 新增 / 修改共享手册（`skills/agent-playbook/library/<场景>/MANUAL.md`）
- [ ] 改系统（`skills/agent-playbook/`）
- [ ] 只改文档

## 共享手册审核门（改手册必填）

- [ ] 通用可复用，**不含**内部路径、品牌隐私、公司数据、版权素材（公开仓库，全世界可见）
- [ ] `name` 全局唯一（小写字母 / 数字 / 连字符），英文语义
- [ ] 三节齐全：何时用 / 前置条件 / 步骤；每一步有能判对错的验收
- [ ] 正文 ≤ 60 行、步骤 ≤ 7 步
- [ ] 不写「常见坑」（坑和报错进记忆系统）
- [ ] frontmatter 带 `updated: YYYY-MM-DD`

## 自查

- [ ] 跑过 `node test/smoke.mjs`（改系统时必跑，必须全过）
- [ ] 跑过 `node skills/agent-playbook/scripts/check.mjs`

## 说明

一句话说清改了什么、为什么。

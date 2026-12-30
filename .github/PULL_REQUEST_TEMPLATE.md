## 这是什么改动

- [ ] 新增 / 修改共享手册（`skills/agent-playbook/library/<场景名>/<英文id>.md`）
- [ ] 改系统（`skills/agent-playbook/`）
- [ ] 只改文档

## 共享手册准入（改手册必填，标准同 `library/README.md`）

- [ ] **通用可复用**：跨行业、跨机器成立的方法与交付口径
- [ ] **无业务 / 本机信息**：不含品牌 / 产地 / 客户口径 / 本机绝对路径 / 本机版本实测值
- [ ] **无环境坑**：不写只在本机某版本 / 某平台成立的排错与绕坑（坑、报错、实测值进记忆）
- [ ] 文件名用 `<英文id>.md`（= frontmatter `name`，兼容旧 `MANUAL.md`）；`name` 全局唯一（小写字母 / 数字 / 连字符）
- [ ] 主手册按超简易 SOP：何时用 / 何时不用 → SOP 四步（了解需求 → 整理素材和工具 → 定工作方案 → 执行与交付）→ 指路；说清交付什么
- [ ] 体量：主手册建议 ≤100 非空行、上限 150 非空行；步骤 ≤ 7 步
- [ ] 不写「常见坑」、不写「关联」；工具可以写名字，标「参考 / 用户指定」，保持可替换
- [ ] 工具入口 / 整套可选打法放**武器库** `<作业手册id>-exp.md`（功能 × 武器矩阵 + 各工具配套 + 预设；frontmatter 带 `kind: experience` + `parent: <作业手册id>`；骨架见 `skills/agent-playbook/references/手册规范.md`）
- [ ] frontmatter 齐：`name` / `description` / `keywords` / `when` / `domain`（一级大类）/ `category`（二级类目）/ `updated`（受控词表见 `references/手册规范.md`「元数据与渐进披露」）

## 自查

- [ ] 跑过 `node test/smoke.mjs`（改系统时必跑，必须全过）
- [ ] 跑过 `node skills/agent-playbook/scripts/check.mjs`
- [ ] 改了共享手册 → 跑过 `finish.mjs`（重建共享快照，否则 CI 的 `retrieval + catalog snapshot` 组会红）

## 说明

一句话说清改了什么、为什么。
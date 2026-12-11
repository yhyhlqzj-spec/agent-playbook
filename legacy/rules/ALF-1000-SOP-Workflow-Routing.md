# SOP-1000: Workflow Routing

**Applies to:** ALF project (Agent Playbook)
**Last updated:** 2026-12-03
**Last reviewed:** 2026-12-03
**Status:** Active
**Tags:** routing, manual

---

## What Is It?

Agent Playbook 的会话路由表。开新任务时先读它，判断该走哪条手册、按什么顺序、去哪找能力包。

## Why

让任何 agent 一进来就知道：剪辑出片走 `manuals/剪辑出片/SKILL.md`，工具细节查 `capabilities/openfilm/SKILL.md`，不用每次重新摸索。

---

## When to Use

- 每次新任务开始、拿到需求时。
- 不确定该用哪本手册、或找不到能力包时。

## When NOT to Use

- 已明确指定某本手册并在执行中的中途步骤。
- 纯文档维护（改索引、改元数据）。

## Steps

1. **判断需求类型** — 是"剪辑出片"类（素材→成片、配乐卡点、加字幕导出）吗？是，则转第 2 步；否则查 `knowledge/` 或问一句澄清。
2. **读手册** — 打开 `manuals/剪辑出片/SKILL.md`，按其中"步骤+每步验收"执行。
3. **查能力包** — 涉及 openfilm 安装/参数/响度/报错，读 `capabilities/openfilm/SKILL.md`。
4. **生成清单** — 需要逐条打勾时跑 `af plan ALF-1001`。
5. **收尾** — 按手册末节交付归归档。

---

## Change History

| Date | Change | By |
|------|--------|----|
| 2026-12-03 | Initial version | 手册工程 |

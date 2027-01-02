# AGENTS.md

这个仓库的规则只有一份：看 [`docs/系统总览.md`](docs/系统总览.md)。

**接手先读 [`docs/系统总览.md`](docs/系统总览.md)**——项目是什么、架构与运行链路、目录地图、脚本表、写手册规矩、测试与 CI、日常一轮、新机器安装、发版流程、为什么是两个仓库、明确不做，都在那一份里。格式细节看 `skills/agent-playbook/references/手册规范.md`（`docs/手册格式.md` 只是指针），装到哪与排错看 `docs/安装与排错.md`。

回到本仓库改东西时，记住两条：`manuals/` 里的手册改完要跑 `node skills/agent-playbook/scripts/finish.mjs`；日常提交只推私有仓库 `origin`，公开仓库 `public` 只在发版时用。

在私有维护仓库里，给「改这个项目」的对话还有一份导航：`manuals/手册项目维护/_知识库/README.md`（先定性、落点与同步面、按改动类型的步骤、验证门禁、决策与资料地图；公开仓库里没有这个目录）。

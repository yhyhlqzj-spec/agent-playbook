---
name: trigger-config-exp
description: 〈触发配置〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: trigger-config
updated: 2026-12-30
---

# 触发配置 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段摆给用户挑；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 该功能下它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent trigger-config`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。
> 预设 P01–P06 是这套触发配置的详细打法：选触发源、过滤去重、webhook、写运行提示词、配完留痕与排查。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：选触发源 / 配定时 / 事件 / 条件 / webhook → 留痕 / 查运行记录 / 没响怎么证伪 → 检测本技能自身的触发配置）；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换渲染栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少模型 / 模板 / 组件等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：6 行 × 6 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 选触发源 / 配定时 / 事件 / 条件 / webhook | 留痕 / 查运行记录 / 没响怎么证伪 | 检测本技能自身的触发配置（常驻指令 / Skill 老想不起来） | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|
| 平台自带的自动化能力（定时 / 事件 / webhook / 条件过滤） | 当前平台的自动化 / 触发能力（不绑定具体平台） | ★ 平台触发能用就别下沉到机器上（要付费 / 管理员权限先停下问用户） | — | — | 按平台 | → 卡 |
| n8n | 跨平台可视化自动化：cron / webhook / 应用事件触发工作流，带条件过滤与去重 | ○ 平台自带自动化不外连 / 没有该事件 / 要跨多个 SaaS 编排时的跨平台触发：Schedule Trigger（cron / 间隔）+ Webhook + 应用事件 + IF / Switch 条件 + Remove Duplicates 去重（自托管待装；Cloud 要账号、付费） | — | — | 自托管免费（Sustainable Use License）+ 服务器成本；Cloud 付费订阅（以官网为准） | → 卡 |
| 平台运行记录 / 日志 | 触发源同平台的运行记录 / 日志 | — | ★ 留痕、查运行记录、没响怎么证伪；没有运行记录的平台别拿来做触发（看运行记录要登录账号） | — | 随平台（看运行记录要登录账号） | → 卡 |
| Healthchecks | 定时任务「没响」监控：到点没收到 ping 就告警（dead man's switch） | — | ○ 外部「没响」监控：给定时任务配预期周期，到点没 ping 就按通道告警；补平台没有运行记录 / 历史默认关闭的证伪缺口（托管版要账号；自托管待装） | — | 托管版有免费档、付费档以官网为准；自托管免费（BSD-3-Clause）+ 服务器成本 | → 卡 |
| agent-playbook 脚本 trigger-check.mjs / list.mjs | 本技能自身的触发配置检测（默认只读） | — | — | ★ 默认只读；`--print-block` 只打印、不写文件；唯一会写文件的是 `--refuse <文件>`（免 key；要本机 Node.js） | 免 key（本地脚本） | → 卡：agent-playbook |
| 系统计划任务（本机定时） | 平台触发不含这个场景才下沉作兜底的本机定时 | △ 平台触发不含这个场景才考虑；换前先问用户（按本机系统） | — | — | 免费（本机自带）；可能要管理员权限 | → 卡 |

- 选型（选触发源 / 配定时 / 事件 / 条件 / webhook）：能用平台触发就用平台触发 ★；平台自带自动化不外连 / 没有该事件 / 要跨多个 SaaS 编排、要跨执行去重与重试记录 → n8n（○；不想维护服务器就先问用户用 Cloud 或换平台原生）；平台触发不含这个场景才下沉本机（系统计划任务 △，先问用户）。选型前先问清楚：该平台定时是云端常驻还是本机 App / 会话存活才跑、入口在 CLI 还是 App / 网页、最小间隔与套餐门槛以该平台文档为准。
- 选型（留痕 / 查运行记录 / 没响怎么证伪）：配置前先确认平台有没有运行记录 ★（默认开没开、在哪看、保留多久）；平台没有运行记录 / 历史默认关闭、要外部独立视角证伪「没响」→ Healthchecks（○，dead man's switch）；验证与排查都用运行记录证，不猜。
- 选型（检测本技能自身的触发配置（常驻指令 / Skill 老想不起来））：本技能自身触发配置 → `trigger-check.mjs` / `list.mjs` ★（默认只读，只有 `--refuse <文件>` 会写文件）。

**备选（不进武器表，按需取）**

暂无。

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

暂无。

**各工具配套（一工具一卡）**

**平台自带的自动化能力（定时 / 事件 / webhook / 条件过滤）** ★（核心主线）
- 武器 id：platform-automation
- aliases：平台自动化、平台触发、定时触发、事件触发、条件触发、webhook、自动化能力、hooks、scheduled tasks、routines、automations、schedule、定时任务、trigger、事件订阅
- 干什么：选触发源、配定时 / 事件 / 条件 / webhook；平台触发能用就别下沉到机器上
- 最佳用法：能用平台触发就用平台触发；可触发事件清单、提示词字段、手工触发入口看它自己的 skill / 文档，不凭印象。先确认该平台的定时是云端常驻还是本机 App / 会话存活才跑；入口在 CLI 还是 App / 网页；最小间隔、套餐门槛、是否要登录 / 订阅以该平台文档为准。
- 入口：当前平台的自动化 / 触发能力（事件清单、提示词字段、手工触发入口看它自己的 skill / 文档）
- 成本：按平台
- 门槛：按平台（可能涉及：订阅套餐、API 用量、管理员权限、hooks 信任确认）；遇到门槛先停下问用户，以该平台文档为准
- 何时选：要选触发源、配定时 / 事件 / 条件 / webhook 时
- 不适用：平台触发不含这个场景时（才下沉本机定时，先问用户）
- 配套 skill：当前平台的自动化 / 触发 skill（现场查，先读它的 SKILL.md 或文档）；示例：Claude Code 的 `/loop` 是内置 skill，Alma 自带 scheduler skill（yetone/alma 的 electron/skills/bundled/scheduler/SKILL.md）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Claude Code Hooks（官方，https://code.claude.com/docs/en/hooks ，生命周期事件 hooks（PreToolUse / PostToolUse / SessionStart / Stop 等），做事件触发、拦截、回调；不是定时器）；Claude Code 定时任务 / Routines（官方，https://code.claude.com/docs/en/scheduled-tasks 与 https://code.claude.com/docs/en/routines ，会话内 `/loop` 与 CronCreate；云端 routines 支持 schedule / API / GitHub 事件）；Codex Automations / Scheduled tasks（官方，https://learn.chatgpt.com/docs/automations?surface=app ，定时 + Gmail / Slack / GitHub 事件；入口只在 App / 网页，桌面任务要 app 运行，结果进 Triage 收件箱）；Alma 定时任务（官方，https://alma.now/docs/features/scheduled-tasks ，Once / Interval / Cron；`alma cron` CLI；任务要 Alma 运行或 Alma Server）；GitHub Agentic Workflows（gh-aw，https://github.com/github/gh-aw ，MIT；用 on: schedule / 事件把 AI agent 挂到 GitHub Actions，Public Preview）；n8n（https://github.com/n8n-io/n8n ，跨平台自动化平台（Schedule Trigger / Webhook / 应用事件 / 条件 / 去重），平台自带能力不够时用，见本表 n8n 卡）
- 专属资源：按当前平台，以下为示例：GitHub Actions 事件与定时文档（https://docs.github.com/en/actions/reference/events-that-trigger-workflows ，on.schedule（POSIX cron，UTC 默认，只跑默认分支）与 repository_dispatch / workflow_dispatch 等事件清单）；awesome-claude-code（https://github.com/hesreallyhim/awesome-claude-code ，社区整理 Claude Code skills / plugins / hooks / 工具清单）；awesome-n8n-templates（https://github.com/enescingoz/awesome-n8n-templates ，社区 n8n 工作流模板合集，含定时、webhook、应用集成）；awesome-codex-plugins（https://github.com/hashgraph-online/awesome-codex-plugins ，社区整理 Codex 插件 / skills / 资源）
- 文档：（示例，按当前平台）https://code.claude.com/docs/en/hooks ；https://code.claude.com/docs/en/scheduled-tasks ；https://learn.chatgpt.com/docs/automations?surface=app ；https://docs.github.com/en/actions/reference/workflows-and-actions/workflow-syntax ；https://alma.now/docs/features/scheduled-tasks
- 网站：—（类别卡，按当前平台）
- 定位：核心主线（类别卡：平台自带自动化能力，不绑定具体平台）

**n8n** ○（补充·跨平台自动化平台）
- 武器 id：n8n
- aliases：n8n、工作流自动化、workflow automation、schedule trigger、webhook 自动化、跨平台自动化、IF/Switch、去重
- 干什么：用可视化节点把定时（cron / 固定间隔）、webhook、各应用事件触发接到大量服务的动作上；内置 IF / Switch 条件过滤与 Remove Duplicates 跨执行去重，执行记录可查、可重试
- 最佳用法：平台自带自动化不外连 / 没有该事件 / 要跨多个 SaaS 编排时用：先定触发（Schedule Trigger 或 Webhook），再加 IF / Switch 收窄条件、Remove Duplicates 定去重口径；工作流要发布后才生效，Schedule 的间隔从发布时间起算（以官网为准）
- 入口：自托管（Docker / npm，GitHub 仓库 n8n-io/n8n）或 n8n Cloud（官网注册）；文档 https://docs.n8n.io
- 成本：自托管：软件免费（Sustainable Use License，fair-code 非 OSI）+ 服务器成本；n8n Cloud 付费订阅（价格以官网为准）
- 门槛：自托管免 API key，但要服务器 / Docker / Node 环境（待装）；n8n Cloud 要注册账号 + 付费；对外托管或让外部用户自建工作流需商业授权（以官网为准）
- 何时选：平台自带自动化做不了（不外连、没有该事件、要连多个 SaaS、要跨执行去重 / 重试记录）时；可自托管、要 Web 界面
- 不适用：平台自带事件 / 定时已够用（能用平台就用平台）；不想维护服务器（先问用户用 Cloud 或换平台原生）；极高频短间隔任务要评估自托管实例负载
- 配套 skill：—（未查到官方 n8n skill；社区 awesome-n8n / awesome-n8n-templates 有节点与模板清单）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：awesome-n8n-templates（社区模板合集，https://github.com/enescingoz/awesome-n8n-templates）；awesome-n8n（社区节点与教程）
- 专属资源：n8n-docs 仓库（官方文档源）；n8n 社区论坛（https://community.n8n.io）
- 文档：https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.scheduletrigger/ ；https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.webhook/ ；https://docs.n8n.io/integrations/builtin/core-nodes/n8n-nodes-base.removeduplicates/
- 网站：https://n8n.io
- 定位：补充（跨平台自动化平台：平台自带能力不够时的候选，不替代 ★ 平台自带）

**平台运行记录 / 日志** ★（核心：留痕与证伪）
- 武器 id：platform-run-log
- aliases：运行记录、运行日志、执行记录、触发记录、运行历史、executions、run history、history、Triage、调试日志、debug log、audit log
- 干什么：留痕、查运行记录、没响怎么证伪；没有运行记录的平台别拿来做触发
- 最佳用法：配置前先确认平台有没有运行记录；验证与排查都用运行记录证，不猜。先确认三件事——运行记录默认开没开（默认关闭的要先开，如 Windows 任务计划程序历史）、在哪看（面板 / CLI / 日志文件 / 收件箱）、保留多久；没有独立运行记录的平台（如 hooks 只看调试日志）别单靠它做触发。
- 入口：触发源同平台的运行记录 / 日志（平台文档）
- 成本：随平台（多数免费；部分随订阅套餐 / 存储；以官网为准）
- 门槛：随平台（看运行记录要登录账号；不少平台默认不记录或记录不完整，配之前先确认跑没跑、错在哪看得到；以官网为准）
- 何时选：要留痕、验证、排查没响时
- 不适用：没有运行记录的平台（别拿来做触发）
- 配套 skill：—（同卡片；平台自带运行记录，无专属 skill）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Healthchecks（https://github.com/healthchecks/healthchecks ，BSD-3-Clause；dead man's switch，定时任务没 ping 就告警，补「没响怎么证伪」，见本表 Healthchecks 卡）；runitor（https://github.com/bdd/runitor ，0BSD；把命令执行状态与日志上报 Healthchecks 的包装器）；windows_exporter（Task Scheduler 告警 runbook，https://github.com/prometheus-community/windows_exporter/blob/a6f278ed33942b90b299126d3390ac5adc9627f6/docs/runbooks/windowsscheduledtaskfailed.md ，Windows 计划任务失败指标与告警 runbook，需先启用 TaskScheduler/Operational 日志）
- 专属资源：按当前平台，以下为示例：GitHub Actions 运行历史（官方，https://docs.github.com/en/actions/how-tos/monitor-workflows/view-workflow-run-history ，Actions 页看每次 run 状态与日志，CLI `gh run list` / `gh run view --log`）；Codex Automations 运行记录 / Triage（官方，https://learn.chatgpt.com/docs/automations?surface=app ，automations 面板看所有 run，有发现进 Triage 收件箱，没发现自动归档）；Claude Code hooks 调试日志 / 会话记录（官方，https://code.claude.com/docs/en/hooks ，无独立 hook 运行历史：`claude --debug` / `--debug-file` 写调试日志，transcript（Ctrl-R）看进度与报错）；Alma cron 运行历史（官方，https://alma.now/docs/features/scheduled-tasks ，`alma cron list` 看 lastRunAt / lastRunResult / runCount，`alma cron history <id>` 看每次运行结果）；Windows 任务计划程序历史（默认关闭，https://www.ninjaone.com/blog/enable-or-disable-task-scheduler-history/ ，TaskScheduler/Operational 默认未启用，管理员用 `wevtutil set-log ... /enabled:true` 或 GUI 开启）；systemd timers 日志（Arch Wiki，https://wiki.archlinux.org/title/Systemd/Timers ，运行日志进 systemd journal，`journalctl -u <unit>` 查，Persistent=true 可补跑错过的）
- 文档：（示例，按当前平台）https://docs.github.com/en/actions/how-tos/monitor-workflows/view-workflow-run-history ；https://learn.chatgpt.com/docs/automations?surface=app ；https://alma.now/docs/features/scheduled-tasks ；https://code.claude.com/docs/en/hooks
- 网站：—（类别卡，按当前平台）
- 定位：核心（类别卡：平台运行记录）

**Healthchecks** ○（补充·外部「没响」监控）
- 武器 id：healthchecks
- aliases：Healthchecks、healthchecks.io、dead man's switch、心跳监控、定时任务监控、cron 监控、没响告警、ping 监控
- 干什么：给定时任务 / cron / systemd timer / 平台定时配预期周期与宽限时间：任务跑完往专属 URL ping 一下，超时没收到就按通道告警（邮件 / Slack / Telegram / PagerDuty / ntfy / webhook），也支持上报失败信号
- 最佳用法：验证「没响怎么证伪」时用：给已配好的定时任务加成功 / 失败 ping（或直接用 runitor 包住命令）；schedule 可用 period+grace、cron 表达式或 systemd OnCalendar；配好后故意停一次做告警演练，确认告警通道能收到
- 入口：托管版 healthchecks.io（注册账号）或自托管（Docker / 源码，GitHub 仓库 healthchecks/healthchecks）；自托管 CLI 往 /ping/<uuid> 或 /ping/<slug> 发 ping
- 成本：托管版有免费档，付费档以官网为准；自托管免费（BSD-3-Clause）+ 服务器成本
- 门槛：托管版要注册账号（免 API key）；自托管要 Docker / Python 环境（待装）；Slack / PagerDuty 等告警通道要各自的账号
- 何时选：要证伪「该跑没跑」的定时任务（尤其本机系统计划任务、平台没有运行记录或历史默认关闭时）；要外部独立视角的告警
- 不适用：只是要查「跑了但报错」的日志（用平台运行记录 / 执行日志）；平台自带可靠运行记录与失败告警且够用；不能把 ping 地址外发 → 自托管
- 配套 skill：—（未查到官方 skill；社区有 runitor / deadcheck / healthchecks-mcp 等配套）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：runitor（把命令执行状态与日志上报 Healthchecks 的包装器，https://github.com/bdd/runitor）；healthchecks-mcp（npm，可接托管版或自托管）
- 专属资源：Healthchecks 官方文档（docs / self_hosted_configuration，https://healthchecks.io/docs/）；官方 Docker 镜像 healthchecks/healthchecks
- 文档：https://healthchecks.io/docs/ ；https://healthchecks.io/faq/
- 网站：https://healthchecks.io
- 定位：补充（外部「没响」监控：platform-run-log 的补强，不替代 ★ 运行记录）

**agent-playbook 脚本 trigger-check.mjs / list.mjs** ★（检测脚本）
- 武器 id：ap-trigger-check
- aliases：trigger-check、trigger-check.mjs、list.mjs、触发配置检测、常驻指令检测、全局指令检测
- 干什么：本技能自身的触发配置检测（默认只读；`--print-block` 打印常驻指令段、不写文件；唯一会写文件的是 `--refuse <文件>`）
- 最佳用法：先跑 `trigger-check.mjs` 看全貌；`--print-block` 打印常驻指令段（只打印、不写文件）；用户拒绝才 `--refuse <文件>`（记拒绝，往数据目录追加一行）。
- 入口：`node <skill目录>/scripts/trigger-check.mjs`、`node <skill目录>/scripts/list.mjs`；<skill目录> 常见 ~/.claude / ~/.codex / ~/.agents 的 skills/agent-playbook，项目内安装按实际目录；参数看 SKILL.md 命令表
- 成本：免费（本地脚本）
- 门槛：免 key；要本机 Node.js（.mjs 脚本）；参数看 SKILL.md 命令表
- 何时选：检测本技能自身的触发配置（常驻指令就位没有）时
- 不适用：写常驻指令 / 改文件（默认只读；只有 `--refuse <文件>` 会写，`--print-block` 只打印、不写文件）
- 配套 skill：`agent-playbook`（命令与参数看它的 SKILL.md 命令表：`list.mjs` / `trigger-check.mjs` 行）
- 升级配件：无第三方配件（同套脚本的 list.mjs --weapons / --search 是子能力，不另列）
- 专属资源：agent-playbook 公开仓库（https://github.com/yhyhlqzj-spec/agent-playbook ，MIT；含 scripts/trigger-check.mjs 与 scripts/list.mjs，项目自身、非第三方生态）；《触发配置》手册第三节：本技能自身的触发配置（https://github.com/yhyhlqzj-spec/agent-playbook/blob/main/skills/agent-playbook/library/触发配置/trigger-config.md ，检测 / 提议 / 写入 / 拒绝规则的唯一主写：落点三处、常驻指令、--refuse 状态文件）
- 文档：`<skill目录>/SKILL.md` 命令表（list.mjs / trigger-check.mjs 行）；公开仓库 https://github.com/yhyhlqzj-spec/agent-playbook
- 网站：—（无独立官网；GitHub README / SKILL.md 即文档）
- 定位：核心（检测脚本）

**系统计划任务（本机定时）** △（换线先问用户）
- 武器 id：os-scheduler
- aliases：系统计划任务、本机定时、crontab、任务计划程序、launchd、cron、systemd timer、systemd-timer、OnCalendar、schtasks、taskschd、LaunchAgent
- 干什么：平台触发不含这个场景才下沉作兜底的本机定时
- 最佳用法：只在平台触发不含这个场景时才考虑；换前先问用户。配完先确认历史 / 日志开没开：Windows 要启用任务历史；systemd timer 用 journalctl -u；cron 看 syslog / journald；关键任务可加外部心跳（见 platform-run-log / Healthchecks）。
- 入口：Windows：任务计划程序（taskschd.msc）或 schtasks；Linux：crontab -e 或 systemd timer（systemctl --user list-timers、systemd-analyze calendar）；macOS：launchd（LaunchAgent / LaunchDaemon，launchctl）
- 成本：免费（本机自带）
- 门槛：Windows 计划任务要管理员；Linux 用户 crontab / systemd --user、macOS LaunchAgent 通常不用 root（以本机系统文档为准）；换前先问用户
- 何时选：平台触发不含这个场景、要本机定时兜底，且用户同意时
- 不适用：平台触发能用的场景（能用平台就用平台）
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Cronicle（https://github.com/jhuckaby/Cronicle ，分布式定时任务 + Web UI + 运行日志；许可以仓库 LICENSE 为准）；ofelia（https://github.com/mcuadros/ofelia ，MIT；Docker 容器内作业调度，cron 语法）；dkron（https://github.com/distribworks/dkron ，LGPL-3.0；分布式 cron 调度）；crontab-ui（https://github.com/alseambusher/crontab-ui ，MIT；crontab 的 Web 管理界面）；supercronic（https://github.com/aptible/supercronic ，MIT；容器里的 cron）
- 专属资源：Windows schtasks（Microsoft Learn，https://learn.microsoft.com/windows/win32/TaskSchd/schtasks ，/SC 计划类型、/RU、/ST 等；只有管理员能创建计划任务）；Windows 任务计划程序历史（默认关闭，https://www.ninjaone.com/blog/enable-or-disable-task-scheduler-history/ ，TaskScheduler/Operational 默认未启用，`wevtutil set-log Microsoft-Windows-TaskScheduler/Operational /enabled:true` 或 GUI「启用所有任务历史记录」）；systemd timers（Arch Wiki，https://wiki.archlinux.org/title/Systemd/Timers ，OnCalendar= / Persistent=true / journalctl 日志，与 cron 的取舍对照）；launchd 定时任务（Apple 指南，https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/ScheduledJobs.html ，定时任务首选 launchd；at / periodic 已废弃）；crontab(5) 手册（https://man7.org/linux/man-pages/man5/crontab.5.html ，5 字段时间格式与 @daily 等宏）
- 文档：https://learn.microsoft.com/windows/win32/TaskSchd/schtasks ；https://wiki.archlinux.org/title/Systemd/Timers ；https://man7.org/linux/man-pages/man5/crontab.5.html ；https://developer.apple.com/library/archive/documentation/MacOSX/Conceptual/BPSystemStartup/Chapters/ScheduledJobs.html
- 网站：—
- 定位：补充（换线先问用户）

## 三、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

### P01 定时 / 一次性触发

摘要：按固定节奏重复，或某个时刻只做一次。

- **适用**：到点提醒、每天 / 每周重复做；不要用来等外部事情发生。
- **骨架（步骤 + 每步交付）**：① 定时——固定节奏重复、某时刻一次性提醒；一次性——只做一次、指定时间点。② 别拿定时去等外部事情发生（能等事件走 P02）；分不清就问用户要多快知道。③ 时间规则写清，产出与失败可见照主手册第 1 步。交付：时间规则 + 选它的理由 + 为什么不用事件。
- **不适用**：外部事情发生才动作 → P02 / P04。

### P02 事件触发

摘要：平台自己会喊的事（工单 / 合并请求 / 检查结果 / 部署完成），等它发生再动作。

- **适用**：平台有对应事件；等某件事发生再动作时。
- **骨架（步骤 + 每步交付）**：① 确认平台有没有这个事件——去平台自动化能力自己的文档 / skill 的「可触发事件清单」节查，不凭印象；平台没有这个事件时别信「应该会」，查不到就明说「没有这个事件」并改方案。② 事件要收窄 → P03。③ 能等事件就等事件，别拿定时去轮询；说得出为什么选它、为什么不用另一种。交付：事件名 + 来源（文档 / 清单哪一节）+ 理由。
- **不适用**：平台没有这个事件 → 停下问用户是否换定时（P01）或系统计划任务兜底（先问用户）。

### P03 条件过滤与去重

摘要：在事件上收窄条件，并定去重口径。

- **适用**：事件触发后只认其中一部分（某个人 / 标签 / 关键词 / 某字段等于某值）。
- **骨架（步骤 + 每步交付）**：① 写过滤条件：谁做的、什么标签、文字里有啥、字段等于什么；多套互斥规则别硬堆成一条。② 定去重口径：同一件事连续发生只处理一次，还是有新进展再处理。③ 拿两个真实例子过一遍——该响的响、不该响的不响。④ 核对：重复触发不刷屏、不重复动作。交付：过滤条件 + 去重口径 + 两个真实例子的推演结果。
- **不适用**：不需要收窄条件时省略本卡。

### P04 Webhook 入口

摘要：外部系统主动回调进来。

- **适用**：外部系统只能推给你、平台没有可拉的事件时。
- **骨架（步骤 + 每步交付）**：① 能拉到的事件别硬要人推（能拉就优先平台事件 P02）。② 回调地址别到处传。③ 身份 / 权限 / 重复跑会不会出事，照主手册第 1 步「身份」和「副作用」答上。交付：回调地址给谁、怎么保密、来源系统是谁 + 为什么不用平台事件。
- **不适用**：平台有可拉的事件 → P02。

### P05 自包含运行提示词

摘要：不看这次对话也能照做的一段运行提示词。

- **适用**：任何触发在运行时发的提示词（定时 / 事件 / 条件 / webhook 都要）。
- **骨架（步骤 + 每步交付）**：① 写成一段——任务是什么、输入在哪、做到什么程度停、产出发哪、失败怎么办、不确定问谁，并写清「只做这一件事」。② 自检：换个会话只读这段，能说出同样的做法与产出；里面没有只对当前对话才成立的指代。交付：这段提示词。

### P06 配完留痕与排查

摘要：记下怎么停 / 改 / 看；给用户看「整套做对了的样子」；没响时按顺序证伪。

- **适用**：配完收尾时（主手册第 4 步）；用户反馈没响时。
- **骨架（步骤 + 每步交付）**：① 留痕：记下这条触发叫什么、在哪看运行记录、怎么停、怎么改；需要确认能不能响，把真跑一次（或造一次事件）的办法交给用户，由用户看——手工触发 / 测试运行的入口去平台自动化能力的文档找，交给用户自己点（配完直接交付，不自己跑一遍核对）。② **整套做对了的样子**（用户会拿真跑一次 / 平台运行记录来看）：该响的时候真响过一次，不是「应该会」；同一件事不重复处理、不刷屏，有副作用的活重跑一次不出错；失败看得见，有人能看错在哪、能重试；能停、能改、能交给别人接手，归属清楚（谁的账号、谁负责看）；提示词脱离当前对话也能执行完。③ **没响怎么证伪**（按顺序排，不猜，每步都用运行记录证）：触发源选错（事件根本不存在 / 时间算错）→ 过滤太窄（多一个条件全挡了）→ 身份没权限（看得到做不了）→ 产出发错地方（跑了没人看见）→ 平台限制（频率、去重、静默期）。交付：运行记录入口、停 / 改方法、归属 + 一份别人能接手的留痕。

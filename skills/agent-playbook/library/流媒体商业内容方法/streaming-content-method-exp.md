---
name: streaming-content-method-exp
description: 〈流媒体商业内容方法〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: streaming-content-method
updated: 2026-12-30
---

# 流媒体商业内容方法 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段把候选连同门槛摆给用户挑（用户授权自主时自己选定，写明选谁、没选谁、为什么），别默认沿用上一次用过的；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 该功能下它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent streaming-content-method`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。
> 用不上的说一句为什么。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：商业诊断 / 选题 / 标题封面 / 稿子打磨 / 发布前检查 / 复盘 → 平台链接取作品数据 → 平台链接取文字稿 → 音轨抽轨 / 响度 / 真峰值核对）；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `dbs`）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换渲染栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少模型 / 模板 / 组件等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：8 行 × 7 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 商业诊断 / 选题 / 标题封面 / 稿子打磨 / 发布前检查 / 复盘 | 平台链接取作品数据（抖音 / 小红书 / 微信视频号 / B 站） | 平台链接取文字稿 | 音轨抽轨 / 响度 / 真峰值核对 | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|---|
| DBS（/dbs 调度台） | 商业内容调度台：商业判断 / 内容创作与发布 / 视频、资料与协作 | ★ 一律由 `/dbs` 调度台选技能执行；可选增强项（查 AI 味、公众号排版等）按需挑（装前先问用户） | — | — | — | Skill 本身免费；外部数据服务另计费（以各服务官网为准）；许可为保留所有权利（以仓库 LICENSE 为准）；装前先问用户 | → 卡：dbs |
| /dbs-social-data（TikHub 路线） | 社媒数据查询：平台作品数据、文字稿与榜单 / 评论等（抖音 / 小红书 / 微信视频号 / B站） | — | ★ TikHub 路线；凭证、计费、字段定义看它自己说明（key: TikHub 凭证） | ○ 文字稿走它的轻抖路线（key: 轻抖凭证） | — | TikHub 与轻抖分开计费（可只配一个）；自己的抖音作品官方 CLI 免费；估算费用偏高先停下确认（以官网为准） | → 卡：dbs-social-data |
| Douyin_TikTok_Download_API | 自托管的抖音 / TikTok 数据采集 API（作品、作者、评论、榜单、搜索、无水印下载） | — | ○ 免费自托管：抖音 / TikTok 的作品、作者、评论、榜单、搜索数据与无水印下载；Docker 起服务后调 REST API / MCP（自维护身份池）（待装） | — | — | 免费开源（Apache-2.0）；自备机器与出口网络 | → 卡 |
| Agent-Reach | 给 Agent 装一双读小红书 / B站 / YouTube / Reddit 的眼睛的免费开源 CLI | — | ○ 免付费读取通道：读小红书笔记 / 评论、B站 / YouTube 字幕等（部分渠道扫码登录；转写要外部 key）（待装） | — | — | 开源版免费（MIT）；云端版另计；转写要自备 Key（以官网为准） | → 卡 |
| magpie 内置语音转写网关 | 音视频转文字稿（OpenAI 兼容的 audio transcriptions） | — | — | ★ 音视频转文字稿（OpenAI 兼容的 audio transcriptions）；有网关就默认走它（key: magpie 转写模型） | — | 按 magpie 所配转写模型（以供应商官网为准） | → 卡 |
| whisper.cpp | 本地离线跑 Whisper 语音转文字的 C/C++ 命令行工具 | — | — | ○ 本地离线转写：抽音轨后离线转文字，可直出 txt / srt / vtt（免 key；待装） | — | 免费开源（MIT）；算力与耗时自担 | → 卡 |
| FunASR | 阿里达摩院开源的中文语音识别工具箱（Paraformer 等） | — | — | ○ 中文专优本地转写：Paraformer 等中文模型，带标点与说话人分离（待装） | — | 免费开源（MIT）；算力自备 | → 卡 |
| ffmpeg / ffprobe | 命令行 ffmpeg / ffprobe：抽音轨、对响度与真峰值 | — | — | — | ○ 命令行抽音轨、对响度与真峰值（免 key） | 免费开源（LGPL/GPL，以官网为准） | → 卡 |

- 选型（商业诊断 / 选题 / 标题封面 / 稿子打磨 / 发布前检查 / 复盘）：诊断 / 选题 / 标题封面 / 稿子打磨 / 发布前检查 / 复盘 → DBS ★（不用 DBS、自己按通用方法做时先问用户）；可选增强项（查 AI 味、公众号排版等）按需挑（装前先问用户）。
- 选型（平台链接取作品数据（抖音 / 小红书 / 微信视频号 / B 站））：平台链接数据 → `/dbs-social-data` ★（TikHub 路线；凭证、计费、字段定义看它自己说明）；要免费、自托管、数据留本地且只做抖音 / TikTok → Douyin_TikTok_Download_API ○；要免付费读小红书 / B站 / YouTube 内容 → Agent-Reach ○。
- 选型（平台链接取文字稿）：有转写网关就默认走 magpie 内置语音转写网关 ★；要离线 / 免 key 本地转写 → whisper.cpp（通用跨平台）或 FunASR（中文口播优先）○；要顺带取作品文字稿（轻抖路线，见备选）→ `/dbs-social-data` ○。
- 选型（音轨抽轨 / 响度 / 真峰值核对）：要抽音轨、核对响度 / 真峰值 → ffmpeg / ffprobe ○。

**备选（不进武器表，按需取）**

- △ 换轻抖路线（转写网关不可用时的替代）→ 走 `/dbs-social-data`（旧名 `/dbs-video-extract`）的轻抖路线；换前先问用户，交付写清为什么换路；见 `/dbs-social-data` 说明。
- ○ 查 DBS 有什么子技能 / 怎么装 → GitHub `dontbesilent2025/dbskill` 官方 README 与新手入门页（全套 Skill 清单与安装说明）；要用哪一项回项目自己搜；不装进仓库，装法给用户两条入口——magpie 的 Library 页（Skills）→ 从 GitHub 添加，或照官方 README。

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

暂无。

**各工具配套（一工具一卡）**

**DBS（/dbs 调度台）** ★（核心：商业内容调度台）
- 武器 id：dbs
- aliases：DBS、dbs、dbskill、/dbs、调度台、商业诊断、选题、标题封面、稿子打磨、发布前检查、复盘、DBS（`/dbs` 调度台）
- 干什么：商业诊断、选题、标题封面、稿子打磨、发布前检查、复盘；能力覆盖商业判断 / 内容创作与发布 / 视频、资料与协作（细节回项目自己搜）
- 最佳用法：诊断 / 选题 / 标题封面 / 稿子打磨 / 发布前检查 / 复盘一律由 `/dbs` 调度台选技能执行；○ 可选增强项按需挑；△ 不用 DBS、自己按通用方法做时先问用户确认；别凭记忆猜 `/dbs-*` 命令名，以调度台安排与已装子技能为准。
- 入口：对话里写 `/dbs …`；装法与全部 Skill 清单看 DBS 项目 README / docs（装前先问用户）
- 成本：Skill 本身免费安装使用；TikHub / 轻抖等外部数据服务另计费（以各服务官网为准）
- 门槛：Skill 本身免费安装使用；TikHub / 轻抖等外部数据服务另计费（以各服务官网为准）；使用许可为「保留所有权利」（可自用和客户服务，禁止转载、打包、出售和 AI 训练，以仓库 LICENSE 为准）；装前先问用户
- 何时选：要做商业诊断、选题、标题封面、稿子打磨、发布前检查、复盘时
- 不适用：不用 DBS、自己按通用方法做（先问用户确认）
- 配套 skill：`dbs`（调度台；装了就用；首次进入会让它跑内置版本自检（check-update.sh），落后时按提示更新（`/dbs-update`）；另有 dbs-action / dbs-ai-check / dbs-benchmark / dbs-content / dbs-diagnosis 等 dbs-* 子技能）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方 Claude Code 插件市场（dontbesilent-skills）：`claude plugin marketplace add dontbesilent2025/dbskill`，插件内命令带 `dbs:` 前缀（如 `/dbs:dbs`）https://github.com/dontbesilent2025/dbskill/blob/main/.claude-plugin/marketplace.json；dbs-update（官方更新入口）：内置更新 skill，retired-skills.json 在这里维护改名 / 退役映射（dbs-video-extract→dbs-social-data 就记在这）https://github.com/dontbesilent2025/dbskill/tree/main/skills/dbs-update；rnskill（社区对 dbs 入口的双模式重打包：任务前选路 + 任务后导航，非官方）https://www.awesomeskills.dev/ja/skill/rnskill-dbs
- 专属资源：官方新手入门（Skill 全目录，查「DBS 有什么子技能」认这个）https://github.com/dontbesilent2025/dbskill/blob/main/docs/%E6%96%B0%E6%89%8B%E5%85%A5%E9%97%A8.md；官方 Grok Bot：dbs 创业教练 https://x.ai/bot/kpZtlm5CADHoXaaAqTV5Z 与 dbs 内容教练 https://x.ai/bot/qonh7lyBBYsbUXsR9LtO2（README 给出的免安装 Bot 版）；claudeers · dbskill 插件页（第三方整理的插件安装 / 更新命令，Claude Code 路径）https://claudeers.com/dbskill；awesome-social-media-skills（UnderleveledBuilder：自媒体运营 Skill 合集，小红书 / 抖音 / 公众号 / 视频号 / B站 / YouTube / TikTok，可找 DBS 之外的补充 skill）https://github.com/UnderleveledBuilder/awesome-social-media-skills；awesome-social-media-skills（xiaoxihexiaoyu：另一份自媒体运营 Skill 合集）https://github.com/xiaoxihexiaoyu/awesome-social-media-skills；skillsmp 目录页（第三方 skill 目录，仅作检索入口，星级 / 数量以 GitHub 为准）https://skillsmp.com/creators/dontbesilent2025/dbskill
- 文档：GitHub dontbesilent2025/dbskill 的 README 与 docs/新手入门.md（含 Skill 全目录与安装说明）https://github.com/dontbesilent2025/dbskill/blob/main/docs/%E6%96%B0%E6%89%8B%E5%85%A5%E9%97%A8.md；装法入口：magpie Library 页（Skills）→ 从 GitHub 添加，或照官方 README（含 `npx -y skills add dontbesilent2025/dbskill -g --all` / Claude Code 插件市场）
- 网站：https://github.com/dontbesilent2025/dbskill
- 定位：核心（商业内容调度台）

**/dbs-social-data（TikHub 路线）** ★（核心：平台数据抓取）
- 武器 id：dbs-video-extract
- aliases：dbs-social-data、/dbs-social-data、社媒数据查询、dbs-video-extract、/dbs-video-extract、TikHub、平台作品数据、作品抓取、抖音抓取、小红书抓取、视频号抓取、B站抓取
- 干什么：平台作品数据抓取——单条作品数据与语音文字稿，以及同题爆款、拆账号、读评论、看榜单、低粉爆款、账号对比、达人报价与粉丝画像（抖音 / 小红书 / 微信视频号为主，B站 / 微博等看可用接口，YouTube 已有字幕可拉）；不下载视频；凭证、计费、字段定义看它自己说明
- 最佳用法：它取作品数据、文字稿走它的轻抖路线（或 magpie 网关 / 本地转写）；不下载视频；一次转 2 条以上先报条数与次数；YouTube 已有字幕走 TikHub；平台网页有登录墙，别先用浏览器 / webfetch 硬开页面。
- 入口：通过 `/dbs` 调度台或 `/dbs-social-data`（旧名 `/dbs-video-extract` 兼容）使用；凭证、计费、字段定义看它自己说明
- 成本：TikHub 与轻抖分开计费（可只配一个，价格 / 额度以官网为准）；自己的抖音作品在官方 CLI 已登录时免费；估算费用偏高会先停下确认
- 门槛：数据要 TikHub 凭证，文字稿要轻抖凭证（两个服务分开计费，可只配一个）；自己的抖音作品在官方 CLI 已登录时免费；新号有少量免费额度、有最低充值额；估算费用偏高会先停下确认；具体价格 / 额度以 TikHub、轻抖官网为准；TikHub 属第三方抓取 / 代理服务，非平台官方授权、可能随时失效，凭证单独保管
- 何时选：要抓平台作品数据（抖音 / 小红书 / 微信视频号 / B站），或读评论 / 榜单 / 拆账号等社媒数据时；要平台链接的文字稿时
- 不适用：平台网页有登录墙时别用浏览器 / webfetch 硬开（用它取数据）；不想走第三方付费数据服务时
- 配套 skill：dbs-social-data（改名后的现名；旧名 dbs-video-extract 仍可用，覆盖关系见 dbskill 的 retired-skills.json；装了先读它自己的说明）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：TikHub 官方 Python SDK（脚本直调 TikHub 的官方库）https://github.com/TikHub/TikHub-API-Python-SDK；TikHub 官方 Claude Code 插件 tikhub-plugin（下载媒体、取作品 / 主页 / 评论）https://github.com/TikHub/tikhub-plugin；tikhub_api_skill（社区：帮 Agent 搜索 / 发现 / 调用 TikHub API）https://github.com/liangdabiao/tikhub_api_skill；tikhub-skills（社区接口清单：整理抖音 / 小红书接口与充值说明，可当接口速查）https://github.com/rhinonan/tikhub-skills
- 专属资源：TikHub API 文档（中文，官方；Swagger 在 https://api.tikhub.io）https://docs.tikhub.io/doc-4579297；TikHub API Marketplace（按端点看单价、参与阶梯折扣的接口与可用免费额度）https://user.tikhub.io/dashboard/api-marketplace；TikHub 官方 MCP（按平台分端点：mcp.tikhub.io/douyin/mcp、/xiaohongshu/mcp、/wechat/mcp；Bearer API_KEY；非 REST 域名 /mcp）https://tikhub.io/mcp；轻抖语音转文字 API（抖音 / 小红书 / 视频号语音转文字）https://www.qingdou.vip/voice-text-api；dbs-social-data 的 TikHub 接口参考 / API 配置手册（常用端点、单价核对记录、抖音 / 小红书 / 视频号路由规则；api-setup.md 同目录）https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-social-data/references/tikhub-api.md；TikHub 官方 n8n 集成（n8n 节点，较旧）https://github.com/TikHub/TikHub_n8n_Integration；TikHub 数据集 https://tikhub.io/datasets（以官网为准）
- 文档：https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-social-data/SKILL.md
- 网站：https://tikhub.io
- 定位：核心（平台数据抓取）

**Douyin_TikTok_Download_API** ○（补充：免费自托管采集候选）
- 武器 id：douyin-tiktok-api
- aliases：Douyin_TikTok_Download_API、douyin.wtf、抖音采集 API、TikTok 采集 API、自托管采集
- 干什么：抖音 / TikTok 的作品、作者、评论、音乐、话题、直播、热榜、搜索数据与无水印视频 / 图集下载；内置 REST API、MCP 与离线语音转文字
- 最佳用法：要免费、自托管、数据留本地时用：Docker 起服务 → 调 REST API 或 MCP；只要单条作品数据 / 文字稿仍优先 `/dbs-social-data`（TikHub 路线）
- 入口：GitHub README 的 Docker 一键部署与文档站 https://douyin.wtf/（以官网为准）
- 成本：免费开源（Apache-2.0）；自备机器与出口网络
- 门槛：要能跑 Docker 的机器并自维护身份池；无需注册、无按次付费
- 何时选：不想按次付费、或要把抖音 / TikTok 采集数据放自己库里时
- 不适用：要小红书 / 微信视频号 / B站 数据时；不想自运维、要开箱即用时
- 配套 skill：—
- 升级配件：同仓自带 MCP 与 Web 控制台（以 README 为准）
- 专属资源：GitHub 仓库 https://github.com/Evil0ctal/Douyin_TikTok_Download_API、douyin.wtf 文档站 https://douyin.wtf/、Docker 镜像 hub.docker.com/r/evil0ctal/douyin_tiktok_download_api
- 文档：https://douyin.wtf/
- 网站：https://github.com/Evil0ctal/Douyin_TikTok_Download_API
- 定位：补充（免费自托管采集候选）

**Agent-Reach** ○（补充：免费读取通道候选）
- 武器 id：agent-reach
- aliases：Agent-Reach、agent-reach、agent-reach.ai
- 干什么：让 Agent 读小红书笔记与评论、B站 / YouTube 字幕、Reddit / Twitter / V2EX 等渠道的内容，可接本地 CLI 或云端 MCP
- 最佳用法：本地一键装进 Claude Code / Codex / OpenClaw 等；要读小红书、B站内容时当免付费读取通道；需登录的渠道先按提示扫码 / 配 Key
- 入口：GitHub README 一键安装命令，或 agent-reach.ai 云端版（以官网为准）
- 成本：开源版免费（MIT）；云端版另计；语音转文字需自备 Groq / OpenAI Key（以官网为准）
- 门槛：部分平台需扫码登录；语音转文字要外部 Key；云端版要账号
- 何时选：要读小红书 / B站 / YouTube 内容且不想办付费数据 API 时
- 不适用：要齐全的结构化传播数据（赞藏评转等）时；不想扫码登录时
- 配套 skill：—
- 升级配件：云端版 / 远程 MCP（agent-reach.ai，以官网为准）
- 专属资源：GitHub README 渠道能力表 https://github.com/Panniantong/Agent-Reach
- 文档：https://github.com/Panniantong/Agent-Reach
- 网站：https://agent-reach.ai
- 定位：补充（免费读取通道候选）

**magpie 内置语音转写网关** ★（核心：默认转写通道）
- 武器 id：magpie-transcribe
- aliases：magpie 转写、语音转写网关、语音转文字、音视频转文字稿、转写、transcript、audio transcriptions
- 干什么：音视频转文字稿（OpenAI 兼容的 audio transcriptions）
- 最佳用法：有网关就默认走它；请求时用 provider/model 指定转写模型，需要字幕直接要 srt / vtt；返回头 X-Magpie-Provider / X-Magpie-Model 标明实际应答方，可写进回执；prompt 会按 magpie 脱敏设置处理，别把敏感信息放 prompt；没有就按能力发现阶梯找现成转写工具（如 whisper.cpp / FunASR 本地转写），找不到停下问用户；网关不可用先停下问用户，同意后才改走轻抖路线
- 入口：magpie 网关的 `POST /v1/audio/transcriptions`（multipart：file、model=provider/model，按 magpie 里配的语音模型填，可用模型以 magpie 与供应商官网为准；可选 response_format=json / text / srt / vtt / verbose_json、language、prompt）；`Authorization: Bearer magpie`（回环默认不校验，key 任意）；网关地址与端口以 magpie 设置为准（`MAGPIE_ADDR`）
- 成本：按 magpie 所配转写模型（以供应商官网为准）
- 门槛：要先在 magpie 里配一个带语音识别模型的供应商（OpenAI 兼容 base，如 OpenAI / Groq / 自建 whisper / vLLM；Anthropic-only 不可用）；没配先停下问用户（先用 `magpie-setup` 带用户配）；具体可用模型以 magpie 与供应商官网为准
- 何时选：要音视频转文字稿，且 magpie 网关可用时
- 不适用：网关不可用或没配转写模型时（先停下问用户；要离线 / 免 key 本地转写改走 whisper.cpp / FunASR）
- 配套 skill：`magpie-setup`（配置供应商 / 语音模型 / 网关时先读它的说明）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Magpie Audio (Community) MCP（提供 list_speech_models / transcribe_audio；默认连 magpie 网关，长音频自动用 ffmpeg 转 16kHz 单声道 WAV 分片，需先在 magpie 的 Speech 里配模型）https://lightnow.ai/servers/io.github.ordinarykai/magpie-audio；magpie-community/plugins（Magpie 社区插件仓库 MIT：网关中间件 / 钩子 / 工具包，如 search1api、calc、model-map、gateway-notify；`magpie plugin add <包名>` 安装）https://github.com/magpie-community/plugins
- 专属资源：官方 Reference（Speech to text 节：端点、参数、响应格式、网关地址与 key 的权威说明）https://github.com/yetone/magpie/blob/main/docs/reference.md；Issue #2053（STT 需求与示例，含 curl 示例与已支持 response_format 列表，排查转写 404 / 400 时看）https://github.com/yetone/magpie/issues/2053；magpie-releases（发版仓库，每天多条 release note，查某能力是哪版加的）https://github.com/yetone/magpie-releases；掘金教程（中文社区 Magpie 部署 / 网关 / 插件指南，非官方）https://juejin.cn/post/7717714933547712546
- 文档：https://github.com/yetone/magpie/blob/main/docs/reference.md
- 网站：https://usemagpie.ai
- 定位：核心（默认转写通道）

**whisper.cpp** ○（补充：本地离线转写候选）
- 武器 id：streaming-whisper-cpp
- aliases：whisper.cpp、whisper cpp、本地 Whisper、离线转写
- 干什么：音视频本地离线转文字，可输出 txt / srt / vtt；跨平台 CPU / GPU，含多语言绑定
- 最佳用法：magpie 网关没配转写模型或不想走付费 API 时：ffmpeg 抽音轨 → whisper.cpp 转写 → 直出 srt / vtt
- 入口：GitHub Releases 下载或源码编译，模型文件按 README 下载（以官网为准）
- 成本：免费开源（MIT）
- 门槛：要本地构建 / 下载模型；算力与耗时自己承担
- 何时选：要离线、免 key、免费转写时
- 不适用：magpie 网关可用且要最快出稿时（优先网关）
- 配套 skill：—
- 专属资源：GitHub 仓库 README 与 examples（流式、服务端示例）https://github.com/ggml-org/whisper.cpp
- 文档：https://github.com/ggml-org/whisper.cpp
- 网站：https://github.com/ggml-org/whisper.cpp
- 定位：补充（本地离线转写候选）

**FunASR** ○（补充：中文专优本地转写候选）
- 武器 id：streaming-funasr
- aliases：FunASR、Paraformer、达摩院 ASR、中文 ASR
- 干什么：中文为主的语音识别、标点恢复、说话人分离，支持本地推理与流式识别
- 最佳用法：中文口播、方言或长音频转写时本地部署；先用 ffmpeg 抽音轨，再跑 FunASR
- 入口：pip 安装 funasr 或 ModelScope 模型页（以官网为准）
- 成本：免费开源（MIT）；模型免费下载；算力自备
- 门槛：要 Python 环境与模型下载；部署比 whisper.cpp 重
- 何时选：中文口播识别质量优先、且能本地部署时
- 不适用：要开箱即用一键转写时；多语种 / 小语种为主时
- 配套 skill：—
- 专属资源：funasr.com 官网与 ModelScope 模型库 https://www.funasr.com/
- 文档：https://github.com/modelscope/FunASR
- 网站：https://www.funasr.com/
- 定位：补充（中文专优本地转写候选）

**ffmpeg / ffprobe** ○（音轨 / 响度核对）
- 武器 id：streaming-ffmpeg
- aliases：ffmpeg、ffprobe、抽音轨、响度、真峰值、音轨处理
- 干什么：音轨抽轨、响度 / 真峰值核对
- 最佳用法：只做单项活直接走命令行——抽音轨用 `-vn -c:a copy`（原轨直抽）或 `-vn -c:a libmp3lame -b:a 192k`（MP3）；量整体响度与真峰值用 `-af ebur128=peak=true -f null -`（看 I / LRA / True peak，真峰值超 0 dBTP 提醒可能削波）；响度归一用 `loudnorm`（两遍）或配套 ffmpeg-normalize；装法看官方 download 页
- 入口：命令行 `ffmpeg` / `ffprobe`，安装走 ffmpeg.org/download.html 或系统包管理器（Windows 可用 gyan.dev / BtbN 构建，以官网为准）
- 成本：免费开源（LGPL/GPL，以官网为准）
- 门槛：无
- 何时选：要抽音轨、核对响度 / 真峰值时
- 不适用：不是单项抽音轨 / 响度核对（转写走转写通道）
- 配套 skill：当次可用的 ffmpeg skill（现场查 `list.mjs --search`，有先读 SKILL.md；没有就按通用命令行做并标「未匹配 skill」，不编 skill 名）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：ffmpeg-normalize（两遍 EBU R128 响度归一 + 真峰值上限，支持批量 / 递归 / 预设如 podcast、streaming-video，`--print-summary` 与 `--verify`；pip 安装，依赖 ffmpeg 与 Python，版本要求以官网为准）https://github.com/slhck/ffmpeg-normalize
- 专属资源：ebur128 滤镜文档（ffmpeg-all；EBU R128 响度 I / M / S / LRA 与 peak=true 真峰值测量的参数与导出值，量响度 / 真峰值查这里）https://ffmpeg.org/ffmpeg-all.html；awesome-ffmpeg（FFmpeg 资源合集：GUI 工具、封装库、滤镜示例，Audio 节收录 ffmpeg-normalize）https://github.com/transitive-bullshit/awesome-ffmpeg；ffmpeg.org 官方下载页（各维护分支最新版本、发布日期与 Windows / macOS 构建来源）https://ffmpeg.org/download.html
- 文档：https://ffmpeg.org/documentation.html
- 网站：https://ffmpeg.org
- 定位：补充（音轨 / 响度）

## 三、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

暂无。

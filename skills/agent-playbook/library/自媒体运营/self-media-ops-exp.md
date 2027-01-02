---
name: self-media-ops-exp
description: 〈自媒体运营〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: self-media-ops
updated: 2026-12-31
---

# 自媒体运营 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段把候选连同门槛摆给用户挑（用户授权自主时自己选定，写明选谁、没选谁、为什么），别默认沿用上一次用过的；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 该功能下它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent self-media-ops`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。
> 用不上的说一句为什么。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（账号诊断 / 定位 → 选题 / 热点 → 数据 / 对标 → 文字稿 / 拆解 → 内容体检 → 标题 / 封面 / 开头 → 写稿 / 口播稿 → 视觉 / 封面图 → 剪片 / 成片 → 配音 / 语音 → AI 生成画面 → 发布 / 分发）；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾两列门槛 / 成本、`配套卡`。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、整站式大系统（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、平台 / 模型 / 模板数量、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：21 行 × 12 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 账号诊断 / 定位 | 选题 / 热点 | 数据 / 对标 | 文字稿 / 拆解 | 内容体检 | 标题 / 封面 / 开头 | 写稿 / 口播稿 | 视觉 / 封面图 | 剪片 / 成片 | 配音 / 语音 | AI 生成画面 | 发布 / 分发 | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| social-account-doctor | 账号体检 + 爆款拆解（小红书 / 抖音 / 快手 / 视频号 / B 站） | ★ 账号体检：同赛道位置 / top 在做什么 / 这条为什么不爆 / 下一步往哪改；自带号可用抖音官方 CLI 免费拉数（待装；key: 大模型 + 数据源，见卡） | — | — | ○ 爆款为什么爆（六维拆解） | — | ○ 封面三图诊断 | ○ 可粘贴仿写初稿；带货口播脚本 + 分镜（要商品资料） | — | — | — | — | — | 免费开源（MIT）；要一个会看图 / 看视频的大模型 key；数据源：宿主浏览器（首选）/ opencli / TikHub key / 抖音官方 CLI 自号免费 | → 卡 |
| SoloMCN | 一人 MCN：把 Claude Code 变成短视频团队（热榜 → 选题 → 成片 → 多平台发布） | — | ○ 国内热榜 + 推特 / YouTube / B 站渠道抓热点；按账号出选题 | — | ○ 爆款拆解（teardown-video 技能） | — | — | ○ 写分镜 / 口播稿（write-script 等技能） | — | ○ 调研 → 写分镜 → 做成片一条线（HyperFrames 技能） | — | — | ○ 一键发抖音 / 小红书 / B站 / YouTube / 推特（扫码登录的浏览器；可选手动发） | 免费开源（MIT）；要 Claude Code 订阅 + Node / Python / ffmpeg；各平台扫码登录 | → 卡 |
| Popost | 爆款复刻：把爆款视频 / 图文链接变成可编辑工程，用 AI 重做 | — | — | — | — | — | — | — | ○ 图文 / 轮播（carousel）复刻 | ○ 爆款复刻成片：参考链接 → 可编辑工程（同钩子 / 镜头 / 风格重做，可换人 / 换主题）；导出 MP4 或带进剪映 / CapCut 再剪 | — | ○ 图像 / 视频 / 配音走托管模型或自配模型 key | — | 免费开源（Apache-2.0 + 附加条款，以 LICENSE 为准）；本地跑免费；生成类模型另计；Node 20+、ffmpeg、Chrome | → 卡 |
| ReelFlow | 抖音官方 CLI 可视化工作台 + 本地 AI 短视频工厂 + MCP | — | — | — | ○ 官方免下载提自己作品逐字稿（扫码）；AI 爆款脚本拆解 | — | — | — | — | ○ 直播高光 9:16 切片 | — | — | ○ 抖音个人号官方 CLI 扫码发布；多平台分发（平台清单以仓库为准） | 免费开源（Apache-2.0，以 LICENSE 为准）；本地起服务 + 抖音扫码登录；AI 能力要模型 key | → 卡 |
| video-parse-transcribe | 视频解析 + 口播文案提取 Skill（常见自媒体平台） | — | — | — | ○ 视频链接 → 直链 / 封面 / 标题 / 作者 + 口播文案（下载 → 抽音频 → Whisper tiny 本地转写 → 纠错）；免 key（待装） | — | — | — | — | — | — | — | — | 免费；未标注许可证（以仓库为准）；本地 Python 环境 + 模型下载 | → 卡 |
| video-batch-download | 批量下载公开视频 + 本地转写文案 Skill（抖音 / B站 / 快手 / 小红书 / 微博） | — | — | — | ○ 批量下载公开视频 → 本地转写文案 / 结构化数据；无需登录（待装；免 key） | — | — | — | — | — | — | — | — | 免费开源（MIT）；Node 20+、Python 3.10+；自备算力 | → 卡 |
| addictive-storytelling-audit | 成瘾叙事法 AI 视觉与流量体检 Skill（五关体检 + 爆片 PK 报告） | — | — | — | — | ○ 成瘾叙事五关体检 + 视觉探针（ffmpeg 扫切镜频率 / 静止死帧）+ 爆片 vs 废片 PK HTML 报告 | — | — | — | — | — | — | — | 免费开源（MIT）；Python + ffmpeg + 会看图的大模型；社区小项目（以仓库当期说明为准） | → 卡 |
| video-story-audit | 成瘾叙事法短视频 AI 体检 Skill（五阶段评分 + 改剪清单 + HTML 报告） | — | — | — | — | ○ 成瘾叙事五阶段评分、逐段改剪清单、离线 HTML 报告；拍前也能拿口播稿体检（待装） | — | — | — | — | — | — | — | 免费开源（MIT）；Python 3.9+、FFmpeg，无第三方 Python 包；社区小项目（以仓库当期说明为准） | → 卡 |
| Doral-Addictive-Storytelling | 成瘾叙事法口播稿体检与原地改稿 Skill | — | — | — | — | ○ 口播稿体检 + 原地改稿（Stop → Stay → Feel → Finish → Send）；零依赖脚本硬体检（长句 / 教科书排比） | — | — | — | — | — | — | — | 免费开源（MIT）；零依赖 Python 脚本 + SKILL；社区小项目（以仓库当期说明为准） | → 卡 |
| DaVinci-AutoEdit-Agent | 达芬奇自动剪辑 Agent（素材 → 文案 → TTS → 时间线 → 审计） | — | — | — | — | — | — | — | — | ○ 全自动达芬奇剪辑：素材分析 → 文案 → TTS → 剪辑蓝图 → DaVinci Resolve 时间线 → 成片审计 / 补拍清单 | — | — | — | 免费开源（MIT）；要 DaVinci Resolve 18.5+、davinci-resolve-mcp、Codex、Python；要配 LLM 与 TTS | → 卡 |
| AiToEarn | 一站式 AI 内容发布与变现平台（多平台分发 / 创作 / 变现） | — | — | — | — | — | — | — | — | ○ 剪辑杂活：语音转字幕、抽帧、场景切分、字幕擦除、画质增强、高光智剪（走积分） | — | ○ 文生视频 / 图生视频 / 文生图 / AI 配音 / 音效（走积分） | ○ 多平台一键分发（国内 + 海外）、排期日历、账号分组、矩阵批量；MCP / 插件 / 开放 API / Docker 自部署 | 免费开源（MIT）；托管服务要注册账号，生成类走积分（以官网为准） | → 卡 |
| social-auto-upload | 多平台自动上传 CLI + Agent Skills（抖音 / 小红书 / 视频号 / B站 / 知乎 / 公众号等） | — | — | — | — | — | — | — | — | — | — | — | ○ 多平台发布 + 定时发布；按平台分 Skill / CLI（平台清单以仓库为准；待装） | 免费开源（MIT）；本机 Python 环境 + 各平台登录（扫码 / Cookie，以仓库为准） | → 卡 |
| MatrixMedia | 矩媒：多平台视频矩阵批量分发（Electron + CLI） | — | — | — | — | — | — | — | — | — | — | — | ○ 视频矩阵批量发布到抖音 / 小红书 / 头条 / 视频号 / 快手等 | 免费开源（GPL-2.0）；桌面端 / CLI 本机跑；要各平台登录 | → 卡 |
| autox-release | 自媒体运营助手：网页自动化多平台发布 + 视频搬家 + 监控 | — | — | — | — | — | — | — | — | — | — | — | ○ 网页自动化一键发布到抖音 / 快手 / YouTube / 小红书 / B站 等；视频搬家；YouTube / 抖音监控（桌面端） | 免费下载（GitHub Releases，桌面端）；未标注许可证（以仓库为准）；要各平台登录 | → 卡 |
| xhs_content_agent | 小红书内容运营 Agent 系统（爬热门 → 爆款分析 → 选题 → 文案 → 配图 → 发布） | — | ○ 小红书：Playwright 爬热门 → 高频词 / 标签 / 标题规律 → 自动生成选题（自部署） | — | — | — | — | ○ 按选题生成完整文案（标题 / 正文 / 标签 / 互动语）+ 配图（gpt-image-1） | — | — | — | — | ○ 通过 API / MCP 一键发布到小红书（自部署） | 开源（未标注许可证，以仓库为准）；自部署 FastAPI + Playwright + OpenAI key；社区项目（以仓库当期说明为准） | → 卡 |
| 《平台内容与数据抓取》手册 | 平台链接取数据 / 文字稿；DBS 调度台（商业诊断 / 选题 / 标题封面 / 稿子打磨 / 发布前检查 / 复盘） | ○ 商业诊断（DBS 调度台） | ○ 选题 / 选题分析（DBS 调度台） | ★ 平台作品数据 / 找对标 / 拆账号 / 读评论 / 榜单（抖音 / 小红书 / 视频号 / B站；读那本手册武器库 `platform-content-fetch-exp`） | ★ 平台链接取文字稿（转写：网关 / 本地 / 轻抖路线）；拆一条视频 | ○ 稿子打磨 / 发布前检查（DBS 调度台：AI 味检查等） | ○ 标题封面（DBS 调度台） | — | — | — | — | — | — | 只指路；门槛见那本手册 | → 卡 |
| 《写作》手册 | 写文案 / 口播稿 / 脚本 | — | — | — | — | — | — | ★ 文案 / 口播稿 / 脚本（口播稿、短视频脚本、带货台词…）；读《写作》手册武器库 `writing-exp`，查 `list.mjs --weapons "<任务>" --parent writing` | — | — | — | — | — | 按《写作》各工具门槛 | → 卡 |
| 《视觉设计》手册 | 封面图 / 配图 / 海报 / 视觉成品 | — | — | — | — | — | — | — | ★ 封面图 / 配图 / 海报 / 头图 / 视觉成品；读《视觉设计》手册武器库 `visual-design-exp`，查 `list.mjs --weapons "<任务>" --parent visual-design` | — | — | — | — | 按《视觉设计》各工具门槛 | → 卡 |
| 《AI剪辑》手册 | 剪片 / 成片（剪辑、字幕、配乐、混剪、动效） | — | — | — | — | — | — | — | — | ★ 剪片 / 成片（剪辑、字幕、配乐、转码、混剪、动效…）；读《AI剪辑》手册武器库 `ai-editing-exp`，查 `list.mjs --weapons "<任务>" --parent ai-editing` | — | — | — | 按《AI剪辑》各工具门槛 | → 卡 |
| 《AI语音》手册 | AI 配音 / 数字人 / 口型 / 变声 / 转写 | — | — | — | — | — | — | — | — | — | ★ 配音 / 数字人 / 口型 / 变声 / 字幕时间戳 / 转写；读《AI语音》手册武器库 `ai-voice-exp`，查 `list.mjs --weapons "<任务>" --parent ai-voice` | — | — | 按《AI语音》各工具门槛 | → 卡 |
| 《AI生成》手册 | AI 出图 / 出视频 | — | — | — | — | — | — | — | — | — | — | ★ AI 出图 / 出视频（文生图 / 图生视频 / 分镜 / 提示词…）；读《AI生成》手册武器库 `ai-gen-exp`，查 `list.mjs --weapons "<任务>" --parent ai-gen` | — | 按《AI生成》各工具门槛 | → 卡 |

- 选型（账号诊断 / 定位）：账号体检 / 诊断为什么没人看 / 同赛道找对标 → social-account-doctor ★（先看卡里的数据源与 key 门槛）；要 DBS 的商业诊断 → 读《平台内容与数据抓取》手册（DBS 调度台）○。
- 选型（选题 / 热点）：没有固定最优——要热榜 + 选题 → SoloMCN ○（热榜渠道 + 按账号出选题，整套 Claude Code 工作台）或读《平台内容与数据抓取》手册的 DBS 选题 ○；只做小红书 → xhs_content_agent ○；多个 ○ 并列就把候选连同门槛摆给用户挑。《选题早报》见预设 P01。
- 选型（数据 / 对标）：平台作品数据 / 找对标 / 拆账号 / 读评论 / 榜单 → 读《平台内容与数据抓取》手册 ★（武器库 `platform-content-fetch-exp` 的「平台链接取作品数据」列；TikHub 付费 / 自托管免费路线见那本手册）。
- 选型（文字稿 / 拆解）：要文字稿 → 读《平台内容与数据抓取》手册 ★（平台链接取文字稿：转写网关 / 本地转写）；要免 key 本地解析 / 批量转写 → video-parse-transcribe ○（单条，常见平台）或 video-batch-download ○（批量，5 平台）；抖音自己的作品要官方逐字稿 → ReelFlow ○；拆「为什么爆」→ social-account-doctor ○。
- 选型（内容体检）：没有固定最优——成瘾叙事体检 → addictive-storytelling-audit ○（成片 / 样片，带视觉探针）/ video-story-audit ○（视频 + 字幕，五阶段评分 + 改剪清单）/ Doral-Addictive-Storytelling ○（只有口播稿，体检 + 原地改稿），三选一或按稿 / 片挑，把门槛摆给用户；要 AI 味 / 稿子打磨 → 读《平台内容与数据抓取》手册的 DBS 稿子打磨 / 发布前检查 ○。
- 选型（标题 / 封面 / 开头）：标题 / 封面 / 开头钩子 → 读《平台内容与数据抓取》手册的 DBS 标题封面 ○；封面三图诊断 → social-account-doctor ○；封面图成品 → 走「视觉 / 封面图」列的《视觉设计》手册。
- 选型（写稿 / 口播稿）：写稿 / 口播稿 / 脚本 → 读《写作》手册 ★；AI 给仿写初稿 / 带货脚本 → social-account-doctor ○；小红书文案 + 配图 → xhs_content_agent ○；Claude Code 里写分镜 → SoloMCN ○。
- 选型（视觉 / 封面图）：封面图 / 配图 / 海报 → 读《视觉设计》手册 ★；图文 / 轮播复刻 → Popost ○。
- 选型（剪片 / 成片）：剪片 / 成片 → 读《AI剪辑》手册 ★；爆款复刻成片 → Popost ○；达芬奇全自动剪辑 → DaVinci-AutoEdit-Agent ○；直播高光切片 → ReelFlow ○；AiToEarn 剪辑杂活 ○（转字幕 / 抽帧 / 字幕擦除 / 画质增强）；SoloMCN ○（Claude Code 里从调研到成片）。
- 选型（配音 / 语音）：配音 / 数字人 / 口型 / 变声 / 转写 → 读《AI语音》手册 ★。
- 选型（AI 生成画面）：AI 出图 / 出视频 → 读《AI生成》手册 ★；Popost 的托管模型 / 自配 key ○、AiToEarn 的生成能力 ○ 按积分与门槛取舍。
- 选型（发布 / 分发）：没有固定最优——多个 ○ 候选，把门槛摆给用户挑：要一站式多平台（国内 + 海外）+ 排期 / 账号分组 / 矩阵批量 → AiToEarn ○；要开源 CLI / Skill 可自己编排、要定时发布 → social-auto-upload ○；要桌面端矩阵批量 → MatrixMedia ○；要网页自动化一键搬家 → autox-release ○；抖音个人号走官方 CLI 扫码发布 → ReelFlow ○；Claude Code 里从热榜到成片发布一条线 → SoloMCN ○。对外发布前先问用户（见主手册 SOP 第 3 步）。

**备选（不进武器表，按需取）**

- 整套自部署系统（不是武器；重，要整套再评估，先问用户）：BullFlow（推量牛，MIT；企业级 RAG 知识库 → 营销内容自动化生产 → 全域内容分发 → 数据回流，自部署多服务）https://github.com/jaikydota/BullFlow ；ChopperBot（Apache-2.0；直播监控 → 智能切片 → 标题 / 封面 / 简介 → 自动发布，直播切片整套）https://github.com/Geniusay/ChopperBot
- 想找这张表之外的运营 skill → awesome-social-media-skills 合集（见「通用配套」）；装前先问用户。
- 素材站 / 资源 / 参考站 → 见「二、武器配套 · 1）通用配套（多工具共用）」。

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

**素材来源（热点 / 选题灵感 / 对标线索）**
- 平台官方后台（看自己号的数据 / 热点；要登录，入口与功能以各平台官网为准）：抖音创作者中心 / 巨量算数、小红书创作服务平台（蒲公英）、B站创作中心、微信视频号助手
- 公开热榜聚合（免 key，页面随平台改版，以当期页面为准）：微博热搜、知乎热榜、百度热搜、头条热榜等；海外看 X / YouTube 趋势
- 社区合集（不是武器，只是找现成 skill / 工具的入口）：awesome-social-media-skills（自媒体运营 Skill 精选，CC0-1.0）https://github.com/UnderleveledBuilder/awesome-social-media-skills ；awesome-ai-media-cn（AI 视频制作与自媒体运营工具合集）https://github.com/JuneYaooo/awesome-ai-media-cn
- 取哪条热点 / 对标，按当次选题方向确认。

**资源（模板 / 方法）**
- 账号知识库（小知识库）骨架 → 见主手册 SOP 第 4 步
- 平台官方创作者学院 / 规则中心：规则以平台官方为准（不抄进手册）

**各工具配套（一工具一卡）**

**social-account-doctor** ★（核心：账号诊断 / 定位）
- 武器 id：social-account-doctor
- aliases：social-account-doctor、账号体检、账号诊断、账号医生、爆款拆解、为什么没人看、同赛道找对标、仿写初稿
- 干什么：小红书 / 抖音 / 快手 / 视频号 / B 站 自媒体账号体检 + 爆款拆解：给账号链接看同赛道位置、top 在做什么你没做、这条为什么不爆、下一步往哪改；顺手出可粘贴仿写初稿；带货账号还能做素材审查与脚本生成
- 最佳用法：先给账号链接（或本地数据）做体检 → 再拆爆款 → 仿写初稿只当草稿，定稿走《写作》手册；诊断自己的抖音号可先用抖音官方 CLI 免费拉数，对标用 TikHub 或自己给的链接 / 文件；结论 + 依据 + 下一步改动写回账号知识库
- 入口：GitHub README 的安装 prompt（把 docs/install.md 的地址丢给 AI 助手，自动 clone、跑脚本、问 key、提示重启）；安装器 `--target claude|codex|cursor|openclaw`（以 README 为准）
- 成本：免费开源（MIT）；大模型按用量（以供应商为准）；TikHub 另计费（以官网为准）
- 门槛：要一个会看图 / 看视频的大模型 key + 端点（必填，OpenAI 协议兼容的服务都行；以 README 为准）；数据源四选一：宿主自带浏览器 / computer use（首选，免配置）→ opencli → TikHub key（付费稳定，多平台）→ 抖音官方 CLI（免费，只能读自己的抖音号，扫码登录）；拆真人口播类视频可选转写 key（SenseVoice / Whisper）；装前先问用户
- 何时选：要做账号体检 / 账号诊断 / 同赛道找对标 / 拆爆款为什么爆 / 要仿写初稿时
- 不适用：只要一条视频的文字稿（走「文字稿 / 拆解」列的《平台内容与数据抓取》手册）；不想给大模型 key 时（先停下问用户）
- 配套 skill：`social-account-doctor`（先读 SKILL.md）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：抖音官方 CLI（douyin-open-cli）自号免费数据（README「抖音数据：官方 CLI 还是 TikHub」一节）；TikHub 凭证（付费数据源，见《平台内容与数据抓取》手册）
- 专属资源：GitHub 仓库 https://github.com/JuneYaooo/social-account-doctor
- 文档：https://github.com/JuneYaooo/social-account-doctor/blob/main/docs/install.md
- 网站：https://github.com/JuneYaooo/social-account-doctor
- 定位：核心（账号诊断 / 定位）

**SoloMCN** ○（补充：一人 MCN 工作台）
- 武器 id：solomcn
- aliases：SoloMCN、solomcn、一人 MCN、一人MCN、短视频团队
- 干什么：一人 MCN：把 Claude Code 变成短视频团队——国内热榜 / 推特 / YouTube / B 站渠道抓热点 → 选题 → 调研 → 写分镜 → 做成片 → 发抖音 / 小红书 / B站 / YouTube / 推特（扫码登录的浏览器；可选手动发）
- 最佳用法：要「从热榜到发布一条线」且本机有 Claude Code 时用；安装走 README 的 install.sh（自动装依赖、起工作台）；各平台在账号矩阵里扫码绑定；自动发布是模拟人工操作，平台规则和风控会变，重要账号建议勾「手动发」；发布前先问用户
- 入口：GitHub README（install.sh，或项目目录 npm run setup / npm start；以 README 为准）
- 成本：免费开源（MIT）；要 Claude Code 订阅（订阅 / API 计费以官方为准）；AI 封面 / 托管配音另计（以官网为准）
- 门槛：要 Claude Code（已登录）+ Node.js 22.9+、Python 3.11+、ffmpeg；各平台扫码登录；安装脚本按 macOS（Homebrew）写，其他系统按 README 手动装依赖；README 提示推特号池有风控（用小号）；待装
- 何时选：要热榜选题 + 多平台发布一条线，或要用 Claude Code 当短视频团队时
- 不适用：只要单点工具（只查数据 / 只剪片）时；不装 Claude Code 时
- 配套 skill：内置技能（defaults/skills/，首次启动复制到 .claude/skills/；如 `daily-topics`、`teardown-video`、`write-script`、`make-video`、`precheck-content`、`review-data`，用了先读）
- 专属资源：GitHub 仓库 https://github.com/ymybxx/SoloMCN
- 文档：https://github.com/ymybxx/SoloMCN
- 网站：https://github.com/ymybxx/SoloMCN
- 定位：补充（一人 MCN 工作台）

**Popost** ○（补充：爆款复刻）
- 武器 id：popost
- aliases：Popost、popost、爆款复刻、视频复刻、轮播复刻、carousel
- 干什么：爆款复刻：把爆款视频 / 图文链接变成可编辑工程，用 AI 重做（同钩子 / 镜头 / 风格，可换人 / 换主题 / 换语言）；自带模板库（数量以官网为准）；成片可导出 MP4 或带进剪映 / CapCut 再剪
- 最佳用法：有参考爆款链接、要「照着做一个」时用：在 Agent 里给参考链接 + 你的主题 / 素材；生成类（图 / 视频 / 配音）用 Popost 托管模型或自配模型 key；成片导出后按《AI剪辑》手册校验
- 入口：`npm install -g popost && popost install`（以 README 为准）；网页版 popost.ai
- 成本：Popost 本身免费（本地跑免费）；生成类模型走托管或自备 key，按供应商计费；许可为 Apache-2.0 + 附加条款（以仓库 LICENSE 为准）
- 门槛：Node.js 20.19+ / 22.12+；做视频要 FFmpeg 与 Chrome / Chromium；生成类要模型 key 或 Popost 账号（托管解析 / 模型 / 云同步）；待装；装前先问用户
- 何时选：要复刻爆款视频 / 图文，或要用模板直接起步做爆款同款时
- 不适用：纯原创片；只要拆解不要复刻时（拆解走《平台内容与数据抓取》手册）
- 配套 skill：`popost`（skills/popost/SKILL.md，先读）
- 专属资源：模板库（skills/popost/templates/）
- 文档：https://github.com/PopostAI/popost/blob/main/skills/popost/SKILL.md
- 网站：https://popost.ai
- 定位：补充（爆款复刻）

**ReelFlow** ○（补充：抖音官方 CLI 路线）
- 武器 id：reelflow
- aliases：ReelFlow、reelflow、douyin-open-cli、抖音官方 CLI、抖音官方CLI、直播切片、抖音工作台
- 干什么：抖音官方 CLI（douyin-open-cli）可视化工作台 + 本地 AI 短视频工厂 + MCP：官方扫码发布 / 官方免下载提逐字稿 / 评论管理 / AI 爆款脚本拆解 / 直播高光 9:16 切片 / 多平台分发 / 多个 MCP 工具（数量以仓库为准）
- 最佳用法：要在抖音个人号走官方合规路线发布、提自己作品逐字稿时用：本地起服务 → 在 Douyin CLI 侧栏一键装官方 CLI 并扫码登录 → 用官方 video text 提逐字稿；写操作带 --dry-run 安全护栏；发布前先问用户
- 入口：GitHub README（本地起服务 / Docker，Web 界面以 README 为准）；MCP 接入见 docs/mcp-guide.md
- 成本：免费开源（Apache-2.0，以仓库 LICENSE 为准）；本地优先（视频 / SQLite / 凭证留在本机）；AI 拆解要模型 key（以仓库说明为准）
- 门槛：要本机起服务并装官方 douyin-open-cli、抖音扫码登录（个人号）；AI 能力要模型 key；MCP 供 Claude Desktop / Cursor / Windsurf / Dify / n8n 等；待装
- 何时选：要抖音个人号官方 CLI 发布 / 提逐字稿、直播切片、或要 MCP 接抖音能力时
- 不适用：要覆盖非抖音平台的完整矩阵分发时（看「发布 / 分发」列其他候选）
- 配套 skill：—（以 MCP 工具接入，见 docs/mcp-guide.md）
- 文档：https://github.com/pddamq/ReelFlow/blob/main/docs/mcp-guide.md
- 网站：https://github.com/pddamq/ReelFlow
- 定位：补充（抖音官方 CLI 路线）

**video-parse-transcribe** ○（补充：免 key 链接解析）
- 武器 id：video-parse-transcribe
- aliases：video-parse-transcribe、视频解析、文案提取、视频解析转写、口播文案提取
- 干什么：视频解析 + 文案提取 Skill（常见自媒体平台）：输入视频分享链接 → 视频直链 / 封面 / 标题 / 作者 + 口播文案（解析 → 下载 → 抽音频 → Whisper tiny 本地转写 → AI 纠错）
- 最佳用法：要免 key 本地解析单条链接的口播文案时用；给 Agent 装好后直接丢链接；受平台页面结构 / 链接时效影响，失败就换路（见「文字稿 / 拆解」列）
- 入口：让 AI 安装 https://github.com/YT-smart/video-parse-transcribe.git（以 README 为准）
- 成本：免费；未标注许可证（以仓库为准）
- 门槛：待装；本地 Python 环境与 Whisper tiny 模型下载；长视频耗时自担
- 何时选：要单条 / 少量链接的免费口播文案，或不想用付费数据服务时
- 不适用：要批量 / 结构化作品数据 / 评论榜单时（走《平台内容与数据抓取》手册）
- 配套 skill：`video-parse-transcribe`（先读它的 SKILL.md）
- 文档：https://github.com/YT-smart/video-parse-transcribe
- 网站：https://github.com/YT-smart/video-parse-transcribe
- 定位：补充（免 key 链接解析）

**video-batch-download** ○（补充：批量本地转写）
- 武器 id：video-batch-download
- aliases：video-batch-download、批量下载转写、批量转写文案
- 干什么：批量下载自媒体公开视频并在本地转写文案的 Agent Skill：抖音 / B站 / 快手 / 小红书 / 微博；无需登录，自动取无登录态最高画质
- 最佳用法：要一次拿多条对标视频的口播文案（做选题库 / 爆款库）时用；先把链接清单给它；只公开视频
- 入口：GitHub README（安装说明以 README 为准）
- 成本：免费开源（MIT）
- 门槛：待装；Node.js 20+、Python 3.10+；批量下载要自备算力与网络
- 何时选：要批量下载 + 本地转写文案时
- 不适用：单条链接（video-parse-transcribe 够了）；要评论 / 榜单数据（走《平台内容与数据抓取》手册）
- 配套 skill：`video-batch-download`（先读它的 SKILL.md）
- 文档：https://github.com/ljb1020/video-batch-download
- 网站：https://github.com/ljb1020/video-batch-download
- 定位：补充（批量本地转写）

**addictive-storytelling-audit** ○（补充：成瘾叙事体检）
- 武器 id：addictive-storytelling-audit
- aliases：addictive-storytelling-audit、成瘾叙事法、成瘾叙事体检、五关体检、视觉探针、爆片废片PK
- 干什么：成瘾叙事法（Stop → Stay → Feel → Finish → Send）AI 视觉与流量体检 Skill：五关体检 + 真实视频视觉探针（ffmpeg 扫切镜频率 / 揪出静止死帧并抽帧）+ 爆片 vs 废片 PK HTML 报告
- 最佳用法：成片 / 样片体检「五关哪关会让人划走」时用；有 ffmpeg 先跑视觉探针；报告只作诊断，改法回《AI剪辑》手册动手
- 入口：让 AI 从 GitHub 仓库安装（README 一句话安装）
- 成本：免费开源（MIT）
- 门槛：待装；Python + ffmpeg + 会看图的大模型；社区小项目（以仓库当期说明为准）
- 何时选：要按成瘾叙事法体检视频（画面变化 + 五关）时
- 不适用：只有口播稿（走 Doral-Addictive-Storytelling 或 video-story-audit）；要剪辑执行（《AI剪辑》手册）
- 配套 skill：`addictive-storytelling-audit`（先读 SKILL.md）
- 专属资源：原版五关框架速查（references/tuanle-framework.md）
- 文档：https://github.com/zengfy9-cmd/addictive-storytelling-audit
- 网站：https://github.com/zengfy9-cmd/addictive-storytelling-audit
- 定位：补充（成瘾叙事体检）

**video-story-audit** ○（补充：成瘾叙事体检）
- 武器 id：video-story-audit
- aliases：video-story-audit、成瘾叙事五阶段、改剪清单、短视频体检
- 干什么：成瘾叙事法·短视频 AI 体检 Skill：五阶段评分、逐段改剪清单、离线 HTML 报告；能核对画面变化与字幕，也能在拍摄前拿口播稿体检
- 最佳用法：给视频（最好带 SRT 字幕或口播稿）让它体检 → 拿改剪清单回《AI剪辑》手册改；开拍前先拿口播稿体检
- 入口：让 AI 从 GitHub 安装（README 两句话：安装并检查环境 → 分析视频）；仓库根目录就是 Skill 目录，保留 scripts/ 与 references/
- 成本：免费开源（MIT）
- 门槛：视频分析要 Python 3.9+、FFmpeg / FFprobe，无需第三方 Python 包；只看文案可直接读评分标准；社区小项目（以仓库当期说明为准）
- 何时选：要成瘾叙事五阶段评分 + 改剪清单（含画面 / 字幕核对）时；拍前先体检口播稿时
- 不适用：要视觉探针 + 爆片 PK 报告（走 addictive-storytelling-audit）；只要改稿（走 Doral-Addictive-Storytelling）
- 配套 skill：`video-story-audit`（先读 SKILL.md）
- 专属资源：五阶段评分标准（references/rubric.md）
- 文档：https://github.com/meixiang474/video-story-audit
- 网站：https://github.com/meixiang474/video-story-audit
- 定位：补充（成瘾叙事体检）

**Doral-Addictive-Storytelling** ○（补充：成瘾叙事稿子体检）
- 武器 id：doral-addictive-storytelling
- aliases：Doral-Addictive-Storytelling、成瘾叙事法改稿、口播稿体检、原地改稿
- 干什么：成瘾叙事法口播稿体检与原地改稿 Skill（Stop → Stay → Feel → Finish → Send）：零依赖脚本硬体检（纯汉字数 / 预估时长 / 超长短句 / 教科书排比…）+ 按五步体检并改稿
- 最佳用法：只有口播稿时先跑它的脚本硬体检 → 再按五步体检改稿；改完的定稿按《写作》手册复核
- 入口：让 AI 从 GitHub 安装（以 README 为准）
- 成本：免费开源（MIT）
- 门槛：零依赖（Python 脚本 + SKILL）；社区小项目（以仓库当期说明为准）
- 何时选：只有口播稿、要按成瘾叙事法体检并原地改稿时
- 不适用：要体检成片 / 画面（走 addictive-storytelling-audit 或 video-story-audit）
- 配套 skill：`doral-addictive-storytelling`（先读 SKILL.md）
- 文档：https://github.com/Doral2026/Doral-Addictive-Storytelling
- 网站：https://github.com/Doral2026/Doral-Addictive-Storytelling
- 定位：补充（成瘾叙事稿子体检）

**DaVinci-AutoEdit-Agent** ○（补充：达芬奇全自动剪辑）
- 武器 id：davinci-autoedit-agent
- aliases：DaVinci-AutoEdit-Agent、达芬奇自动剪辑、达芬奇剪辑 Agent、DaVinci Resolve MCP 剪辑
- 干什么：达芬奇自动剪辑 Agent（面向 Codex）：任意视频 / 音频 / 图片素材 → 素材分析 → 文案 → TTS → 剪辑蓝图 → DaVinci Resolve 时间线构建 → 成片审计与补拍建议
- 最佳用法：本机已有 DaVinci Resolve 且愿意走达芬奇时间线时用；安装走 README（pip 装依赖 + scripts/install_skills.py，或让 Codex 从仓库安装全部 skills）；davinci-resolve-mcp 用上游版（npx davinci-resolve-mcp setup）
- 入口：GitHub README 安装说明
- 成本：免费开源（MIT）；要 DaVinci Resolve（付费 / 免费版以官方为准）；LLM 与 TTS 按各自供应商计费
- 门槛：要 DaVinci Resolve 18.5+、davinci-resolve-mcp、Codex、Python 3.10+；要配 LLM、TTS 与 Resolve 配置（脚本会检查）；待装
- 何时选：要自动在达芬奇里出时间线 / 成片的剪辑活，且本机有 Resolve 时
- 不适用：没有 DaVinci Resolve 或只要一般剪辑（走《AI剪辑》手册）
- 配套 skill：`davinci-autoedit-agent`、`davinci-resolve-editor`、`viral-video-writer`（skills/ 下，先读）
- 文档：https://github.com/liuluhaixiu/DaVinci-AutoEdit-Agent
- 网站：https://github.com/liuluhaixiu/DaVinci-AutoEdit-Agent
- 定位：补充（达芬奇全自动剪辑）

**AiToEarn** ○（补充：多平台发布 / 变现）
- 武器 id：aitoearn
- aliases：AiToEarn、aitoearn、爱赚、多平台分发、一键分发、矩阵发布、排期发布
- 干什么：一站式 AI 内容发布与变现平台：多平台一键分发（国内 + 海外，平台清单以官网为准）、排期日历、账号分组、矩阵批量发布；另有创作（文生图 / 视频 / 配音）、剪辑杂活（语音转字幕、抽帧、场景切分、字幕擦除、画质增强、高光智剪）、视频理解、变现任务
- 最佳用法：要一次发多个平台、要排期 / 账号分组 / 矩阵批量时用；按 README 装插件或 Skill（Codex / Claude Code / 豆包 / 千问 / WorkBuddy 等）后 OAuth 授权；也能 Docker 自部署；README 未列热点 / 选题搜索；自动互动、淘金广场互动任务有风控，别用
- 入口：GitHub README（各客户端安装 / 授权说明）；官网 aitoearn.cn（中国版）/ aitoearn.ai（国际版）；docs.aitoearn.ai
- 成本：免费开源（MIT）；用托管服务要注册账号，生成类 / 模型调用走积分（以官网为准）
- 门槛：要注册账号并 OAuth 授权（中国版 / 国际版二选一，确认站点与账号一致）；发布要绑定各平台账号；生成类走积分
- 何时选：要多平台分发 + 排期 / 矩阵批量，或要转字幕 / 抽帧 / 字幕擦除等后期杂活时
- 不适用：不想注册托管服务时（走 social-auto-upload / MatrixMedia 等本地工具）
- 配套 skill：`aitoearn`（skills/aitoearn/SKILL.md，先读）
- 文档：https://docs.aitoearn.ai/zh/home
- 网站：https://aitoearn.cn （中国版）/ https://aitoearn.ai （国际版）
- 定位：补充（多平台发布）

**social-auto-upload** ○（补充：多平台发布 / 定时发布）
- 武器 id：social-auto-upload
- aliases：social-auto-upload、sau、自动上传、定时发布、多平台上传、douyin-upload
- 干什么：多平台自动上传 CLI + Agent Skills：抖音、小红书、视频号、B站、知乎、公众号、TikTok、YouTube 等（平台与能力以仓库表格为准），含定时发布；给 Codex / OpenClaw / Claude Code 用的 Skill 安装
- 最佳用法：要开源、可脚本化、能自己编排或要定时发布的发布活时用；按 README 安装说明装好后用对应平台 Skill（如 `douyin-upload`、`xiaohongshu-upload`、`bilibili-upload`）；各平台要先登录（扫码 / Cookie，以仓库说明为准）
- 入口：GitHub README 安装说明（docs/install.md）与各平台 skills/
- 成本：免费开源（MIT）
- 门槛：待装；本机 Python 环境 + 各平台登录（扫码 / Cookie，以仓库说明为准）；平台风控与规则自担
- 何时选：要开源 CLI / Skill 发布、或多个平台定时发布时
- 不适用：不想自己装环境、要开箱即用桌面界面（走 MatrixMedia / autox-release）
- 配套 skill：`social-auto-upload`（统一入口）；按平台分：`douyin-upload`、`xiaohongshu-upload`、`bilibili-upload`、`wechat-upload`、`tiktok-upload`、`youtube-upload` 等（skills/ 下）
- 文档：https://github.com/dreammis/social-auto-upload
- 网站：https://sap-doc.nasdaddy.com/
- 定位：补充（多平台发布）

**MatrixMedia** ○（补充：矩阵批量发布）
- 武器 id：matrixmedia
- aliases：MatrixMedia、矩媒、矩阵发布、视频矩阵、批量发布
- 干什么：矩媒：多平台视频矩阵批量分发工具（Electron 桌面端 + CLI）：抖音、小红书、头条、视频号、快手等
- 最佳用法：要桌面端 / CLI 批量发矩阵号时用；从 GitHub Releases（或 Gitee）下载，或按官网文档用 CLI；批量发布有平台风控风险，先问用户
- 入口：GitHub Releases 下载、官网文档 https://hanliang97.github.io/MatrixMedia/
- 成本：免费开源（GPL-2.0）
- 门槛：桌面端 / CLI 本机跑；要各平台登录；待装；批量操作注意平台规则与账号风险
- 何时选：要矩阵批量发布时
- 不适用：只发一两个平台（走 AiToEarn / social-auto-upload）
- 配套 skill：—
- 文档：https://hanliang97.github.io/MatrixMedia/
- 网站：https://github.com/hanliang97/MatrixMedia
- 定位：补充（矩阵批量发布）

**autox-release** ○（补充：网页自动化发布 / 视频搬家）
- 武器 id：autox-release
- aliases：autox-release、autox、自媒体运营助手、视频搬家、一键发布、多平台一键发布
- 干什么：自媒体运营助手（桌面端）：网页自动化一键发布到抖音 / 快手 / YouTube / 小红书 / B站 等、视频搬家、YouTube / 抖音监控、视频处理、自动翻译
- 最佳用法：要网页自动化批量发布或把视频搬到多平台时用；从 GitHub Releases 下载安装；要各平台登录
- 入口：GitHub Releases（README 的「点击下载」链接）
- 成本：免费下载；未标注许可证（以仓库为准）
- 门槛：桌面端（README 未写明支持系统，以 Releases 为准）；要各平台登录；待装
- 何时选：要网页自动化发布 / 视频搬家 / 平台监控时
- 不适用：要开源可自己改脚本（走 social-auto-upload）
- 配套 skill：—
- 文档：https://github.com/spider-ios/autox-release
- 网站：https://github.com/spider-ios/autox-release
- 定位：补充（网页自动化发布）

**xhs_content_agent** ○（补充：小红书内容运营）
- 武器 id：xhs-content-agent
- aliases：xhs_content_agent、小红书内容助手、小红书 AI 内容助手、小红书选题、小红书爆款分析
- 干什么：小红书内容运营 Agent 系统：Playwright 爬热门 → 分析爆款规律（关键词 / 标签 / 标题结构）→ 生成选题 → 生成完整文案（标题 / 正文 / 标签 / 互动语）→ 配图（gpt-image-1）→ 通过 API / MCP 一键发布
- 最佳用法：只做小红书、愿意自部署时用；自部署（FastAPI + Playwright + OpenAI key）后按 README 用；结果当草稿，定稿走《写作》手册
- 入口：GitHub README
- 成本：开源（未标注许可证，以仓库为准）；要 OpenAI key（含图像模型）；自备部署
- 门槛：自部署（FastAPI + LangChain + Playwright + OpenAI key）；社区项目（以仓库当期说明为准）
- 何时选：只做小红书、要爬热门 → 选题 → 文案 → 配图一条龙时
- 不适用：不做小红书；不想自部署 / 不想用 OpenAI key
- 配套 skill：—
- 文档：https://github.com/hl897tech/xhs_content_agent
- 网站：https://github.com/hl897tech/xhs_content_agent
- 定位：补充（小红书内容运营）

**《平台内容与数据抓取》手册** ○（手册型武器）
- 干什么：平台链接取作品数据 / 文字稿（抖音 / 小红书 / 视频号 / B站等）；DBS 调度台（商业诊断 / 选题 / 标题封面 / 稿子打磨 / 发布前检查 / 复盘）
- 什么时候用：要抓平台作品数据 / 找对标 / 读评论 / 榜单，要平台链接的文字稿 / 拆一条视频，或要 DBS 调度台时
- 入口：读《平台内容与数据抓取》手册 + 武器库 `platform-content-fetch-exp`，查 `list.mjs --weapons "<任务>" --parent platform-content-fetch`
- 门槛：只指路；门槛见那本手册

**《写作》手册** ○（手册型武器）
- 干什么：写文案 / 口播稿 / 脚本（口播稿、短视频脚本、带货台词、标题文案等）
- 什么时候用：要写稿 / 改稿 / 口播稿 / 脚本时
- 入口：读《写作》手册 + 武器库 `writing-exp`，查 `list.mjs --weapons "<任务>" --parent writing`
- 门槛：只指路；门槛见那本手册

**《视觉设计》手册** ○（手册型武器）
- 干什么：封面图 / 配图 / 海报 / 头图 / 视觉成品
- 什么时候用：要出封面图 / 配图 / 海报等视觉成品时
- 入口：读《视觉设计》手册 + 武器库 `visual-design-exp`，查 `list.mjs --weapons "<任务>" --parent visual-design`
- 门槛：只指路；门槛见那本手册

**《AI剪辑》手册** ○（手册型武器）
- 干什么：剪片 / 成片（剪辑、字幕、配乐、转码、混剪、动效等）
- 什么时候用：要剪片 / 出成片时
- 入口：读《AI剪辑》手册 + 武器库 `ai-editing-exp`，查 `list.mjs --weapons "<任务>" --parent ai-editing`
- 门槛：只指路；门槛见那本手册

**《AI语音》手册** ○（手册型武器）
- 干什么：配音 / 数字人 / 口型 / 变声 / 字幕时间戳 / 转写
- 什么时候用：要配音 / 数字人 / 口型 / 变声 / 转写时
- 入口：读《AI语音》手册 + 武器库 `ai-voice-exp`，查 `list.mjs --weapons "<任务>" --parent ai-voice`
- 门槛：只指路；门槛见那本手册

**《AI生成》手册** ○（手册型武器）
- 干什么：AI 出图 / 出视频（文生图 / 图生视频 / 分镜 / 提示词等）
- 什么时候用：要 AI 生成画面时
- 入口：读《AI生成》手册 + 武器库 `ai-gen-exp`，查 `list.mjs --weapons "<任务>" --parent ai-gen`
- 门槛：只指路；门槛见那本手册

> 手册型武器只指路：不给武器 id、不进 `--weapons` 检索；具体工具与门槛以那本手册为准。

## 三、预设（只作候选：查到告知用户「有可选预设，要不要用」，用户选了才参考，不直接套用）

> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。每步开工按武器表 + 武器配套现查（`list.mjs --weapons "<这一步>" --parent self-media-ops`）；工具不写死在卡里。

### P01 选题早报（推荐）

每天出一份固定格式的选题早报：看热点 / 对标 → 筛出几条候选选题 → 落盘到账号知识库的选题库 → 给用户挑。

- **适用**：每天要定「今天发什么」、想固定节奏出选题的账号（单平台或多平台都行）；用户愿意挂成每天 / 每周的定时任务时更省事。
- **骨架（步骤 + 每步交付）**：1 定范围【停】→ 早报范围（平台 / 赛道 / 条数 / 发布节奏 / 几天内的热点）→ 2 取热点与对标数据 → 素材（热点词 / 爆款条目 / 对标新发；注明来源与日期）→ 3 筛候选选题 → 3–5 条候选（每条：一句话话题 / 依据 / 为什么适合这个号 / 可拓展方向），分「本号主线」与「其他大爆款（看风向）」两档 → 4 落盘并交给用户【停】→ 写进账号知识库的选题库（按日期）+ 给用户挑；用户拍板后进写稿 / 拆解 / 生产（按主手册 SOP 走）。
- **适配规则**：平台不同 → 第 2 步换对应数据来源（见武器表「选题 / 热点」「数据 / 对标」列）；只做小红书可走 xhs_content_agent，多平台可走 SoloMCN 或 DBS 选题；用户要挂定时任务 → 问清多久 / 几点，用宿主自带的定时 / 自动化能力建（同意再建）；定时任务里的执行内容按当次实际需要写，用后再慢慢加。
- **注意**：候选要带依据（平台数据 / 原文 / 链接 / 时间点），没核到的写「未验证」；看「爆款倍数」（相对同赛道基线）不只看绝对数；AI 只做抓 / 拆 / 列 / 归档，选题由用户拍板。
- **不适用**：用户只要一次临时选题，不要节奏（直接走主手册 SOP 的选题那步即可）；没有可用的数据来源或用户不愿给（先用用户口述 / 公开热榜做，说清局限）。

---
name: research-manual-exp
description: 〈调研手册〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: research-manual
updated: 2026-12-30
---

# 调研手册 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段把候选连同门槛摆给用户挑（用户授权自主时自己选定，写明选谁、没选谁、为什么），别默认沿用上一次用过的；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 该功能下它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent research-manual`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。
> **★ = 命中该档任务时的首选（不是所有 ★ 列都要走）；○ = 有对口 / 已装才用**；四路渠道（网页版模型 / GitHub / SKILL / 联网搜索）至少一条可用，大问题四路都走；故障兜底可直接换下一路，主动换模型 / 技术栈先问用户。预设 P01–P04 是这套调研的详细走法：小问题单路速查、网页模型多轮讨论、国外论坛找线索、大问题四路深挖。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：小问题要个判断 / 多轮讨论挑刺 → 核实代码 / 版本行为 / 报错 → 查库 / 框架 / API 官方文档与版本说明 → 要站外信息 → 找现成做法 / 现成工具 skill → 读网页 / 原帖 / 文档、摘原文 → 国外一手经验（论坛 / 社区））；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `find-skills`）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换渲染栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少模型 / 模板 / 组件等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：13 行 × 10 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 小问题要个判断 / 多轮讨论挑刺 | 核实代码 / 版本行为 / 报错 | 查库 / 框架 / API 官方文档与版本说明 | 要站外信息 | 找现成做法 / 现成工具 skill | 读网页 / 原帖 / 文档、摘原文 | 国外一手经验（论坛 / 社区） | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|---|---|---|---|
| 网页版模型（先 GPT，不通换 DeepSeek） | 网页版模型：判断、核对、多轮讨论挑刺 | ★ 第 2 步查 / 第 3 步核对 / 多轮讨论挑刺；多轮怎么问看 P02（可能要登录） | ○ 可帮忙讨论（不能当证据） | — | — | — | — | △ 可用 GPT / Gemini 网页版做线索发现与翻译（见 P03） | 免费版可用（可能限额度）；付费版按各平台（以官网为准） | → 卡：orca-cli |
| GitHub（gh / GitHub MCP / 网页） | 查库用法 / 版本 / issue / 报错；核实代码或版本行为 | — | ★ 查库用法 / 版本 / issue / 报错；优先看仓库 README 与 issue（`gh` 与 MCP 要登录；网页看公开仓库免 key） | ○ 仓库原文 / release 也在这核 | — | — | — | ○ GitHub Discussions 也算一路 | 免费（公开仓库）；`gh` 与 GitHub MCP 要登录 / 授权 | → 卡：gh-cli |
| 联网搜索（统一搜索网关优先） | 取站外信息（有统一搜索网关优先） | — | — | — | ★ 有统一搜索网关优先（如 magpie 的 web_search / web_fetch）；没有或不可用再用环境自带搜索（按所用工具） | — | — | ○ 可搜，但关键事实打开原帖核对 | 网关免费开源（MIT）；搜索源按当次配置（key / 额度以官网为准） | → 卡 |
| Exa MCP | Exa 的搜索 + 网页读取 MCP：语义搜索、抓正文 | — | — | — | ○ 语义搜索 + 网页抓取：web_search_exa 按语义搜、web_fetch_exa 把 URL 转 Markdown；统一搜索网关不可用时换线（key: 可选） | — | — | — | 有免费额度；超出按量（以官网为准）；key: 可选（匿名限速） | → 卡 |
| Perplexity MCP | Perplexity 官方 MCP：带来源的搜索与网页抓取 | — | — | — | ○ 带来源的搜索 / 综合问答（perplexity_search）；要付费 key（key: 必填） | — | — | — | 付费（无免费档），以官网为准；key: 必填 | → 卡 |
| SKILL（本机已装 / find-skills） | 找现成做法 / 现成工具 skill | — | — | — | — | ○ 有就用它，别自己重造；没有再 `find-skills` 找可装的（装前问用户） | — | — | 免 key；Node 要求以官网为准；新装 / 更新 skill 先问用户 | → 卡：find-skills |
| 文档库查询（如 context7 MCP） | 查库 / 框架 / API 的官方文档与版本说明（已装才用） | — | ○ 和 GitHub 原文互相印证 | ○ 装了就用 | — | — | — | — | 免 key 可用（按 IP 限速）；MCP 要先装 / 连接（没装不硬凑） | → 卡 |
| Microsoft Learn MCP Server | 微软官方文档检索 MCP：免 key 查 Learn 文档与代码示例 | — | — | ○ 微软 / Azure / .NET 等官方文档检索、取页面、找代码示例；和 Context7 / GitHub 原文互证（免 key） | — | — | — | — | 免费（官方）；免 key、免登录 | → 卡 |
| 网页内容提取类 skill（如 defuddle） | 把网页 / 原帖 / 文档转成干净的 Markdown 来读和摘原文（已装才用） | — | — | — | — | — | ○ 转成干净的 Markdown 来读和摘原文；关键事实要打开原帖核对（已装才用） | ○ 打开原帖读数 | 免费本地（MIT）；免 key；没装不硬凑（可临时 npx） | → 卡：defuddle |
| Firecrawl | 网页抓取 / 搜索 → 干净 Markdown：MCP + CLI + API | — | — | — | — | — | ○ 抓动态页 / 整站 / 批量，search + scrape 一条龙；可本地 / 自托管（key: 可选，keyless 限额） | — | 免费档有月度额度；keyless 可用（限额，以官网为准）；付费档以官网为准 | → 卡：firecrawl |
| Jina Reader | URL 前加 r.jina.ai 就把网页 / PDF 读成干净 Markdown | — | — | — | — | — | ○ 免安装读单篇网页 / PDF：https://r.jina.ai/<url> 转 Markdown（免 key，限速；搜索要 key） | — | 免 key 可读（限速）；免费 key 提额；付费档以官网为准 | → 卡 |
| agent-browser | Vercel 的 Agent 浏览器自动化 CLI：开页、取快照 / 正文、点按、截图 | — | — | — | — | — | ○ 真浏览器读 JS 渲染 / 登录后页面，取快照 / 正文 / 截图（免 key；待装） | — | 免费开源（Apache-2.0）；免 key；待装（Node / 浏览器，以 README 为准） | → 卡：agent-browser |
| last30days | 近 30 天社区舆情搜索 SKILL：按互动 / 热度排 Reddit、X、YouTube、TikTok、HN 等来源 | — | — | — | — | — | — | ○ 查话题近 30 天社区讨论与热度：Reddit / HN / Polymarket / GitHub 零配置（免 key）；X / YouTube 等要凭据（待装） | 免费开源（MIT）；Reddit / HN 等源免 key；X / YouTube 等要凭据；装前问用户 | → 卡：last30days |

- 选型（小问题要个判断 / 多轮讨论挑刺）：要判断 / 讨论 → 网页版模型 ★（第 2 步查 / 第 3 步核对 / 多轮讨论挑刺；多轮怎么问看 P02）。
- 选型（核实代码 / 版本行为 / 报错）：要核实代码或版本行为 → GitHub ★；文档库查询 ○ 和 GitHub 原文互相印证；网页版模型 ○ 可帮忙讨论（不能当证据）。
- 选型（查库 / 框架 / API 官方文档与版本说明）：查官方文档 / 版本说明 → 文档库查询 ○（装了就用）；微软系（Azure / .NET 等）官方文档 → Microsoft Learn MCP Server ○（免 key、免登录）；GitHub ○ 仓库原文 / release 也在这核。
- 选型（要站外信息）：要站外信息 → 联网搜索 ★（有统一搜索网关优先；没有或不可用再用环境自带搜索）；统一网关不可用或要语义搜索 / 域名日期过滤 → Exa MCP ○；要带引用的综合答案且用户愿意付费 → Perplexity MCP ○（要付费 key，先停下问用户）。
- 选型（找现成做法 / 现成工具 skill）：要现成做法 → SKILL ○（有就用它，别自己重造；没有再 `find-skills` 找可装的）。
- 选型（读网页 / 原帖 / 文档、摘原文）：读网页 / 原帖 / 文档、要摘原文 → 网页内容提取类 skill ○（如 defuddle，已装才用；转成干净的 Markdown 来读和摘原文）；要抓动态页 / 整站 / 批量或 search + 抓取一体 → Firecrawl ○；要零安装读单篇网页 / PDF → Jina Reader ○；要 JS 渲染 / 登录后内容或截图取证 → agent-browser ○；关键事实都要打开原帖核对。
- 选型（国外一手经验（论坛 / 社区））：国外一手经验 → last30days ○（扫近 30 天社区 / 社交平台讨论与热度，Reddit / HN / Polymarket / GitHub 零配置免 key；X / YouTube 等要凭据）；网页版模型 △ 做线索发现与翻译（先问用户，见 P03）；GitHub Discussions ○ / 联网搜索 ○ 可搜，但关键事实打开原帖核对；网页内容提取类 skill ○ / Jina Reader ○ / Firecrawl ○ 打开原帖读数。
- 小问题挑最合适的一路走完即可；大问题四路并行（网页版模型 / GitHub / SKILL / 联网搜索）再交叉核对；四路渠道至少一条可用，大问题四路都走；故障兜底可直接换下一路，主动换模型 / 技术栈先问用户。

**备选（不进武器表，按需取）**

暂无。

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

**核对 / 浏览器**
- 环境自带浏览器：开网页模型、点开原始来源核对——先复用已开窗口 / 标签，不另起外挂；系统默认浏览器通常不能被程序驱动；见 `references/现场找工具.md`

**记忆**
- 记忆（本 agent 自己的记忆系统 / 记忆工具）：翻有没有做过的旧线索；答案已在记忆里的小问题可直接用——记忆是线索不是事实，关键事实仍要核实

**社区 / 论坛**
- 国外论坛 / 海外社区（Reddit / Stack Overflow / Hacker News / GitHub Discussions / 官方论坛）：找国外一手经验；把模糊问题变成关键词再搜；每条给具体 URL、发帖日期、涉及的版本、原文要点；关键事实打开原帖核对（见 P03）；可用 Gemini / GPT 网页版做线索发现与翻译

**各工具配套（一工具一卡）**

**网页版模型（先 GPT，不通换 DeepSeek）** ★（核心渠道）
- 武器 id：web-model
- aliases：网页版模型、网页模型、GPT、ChatGPT、DeepSeek、Gemini、多轮讨论、挑刺、找模型讨论
- 干什么：第 2 步查 / 第 3 步核对 / 多轮讨论挑刺；小问题要个判断或要讨论时走它
- 最佳用法：先开 GPT；打不开 / 不通按没有 VPN 处理直接用 DeepSeek，不再先试 Gemini / 豆包；能打开但要登录就停下让用户登录，不静默换下一个；多轮怎么问看 P02；浏览器开网页优先复用已开窗口 / 标签
- 入口：浏览器打开所用网页版模型（用 Orca 内置浏览器或当次可用浏览器；网址见网站）
- 成本：免费版可用（有额度 / 频率限制）；付费版价格与额度以各平台官网为准
- 门槛：可能要登录账号；要登录停下让用户登录，不绕过
- 何时选：小问题要个判断、要核对、要跟模型多轮讨论挑刺时
- 不适用：要可点开核对的代码 / 版本证据（它只给线索，不能当证据）
- 配套 skill：`orca-cli`（用 Orca 内置浏览器时先读）；浏览器开网页优先复用已开窗口 / 标签，可用已连的 `magpie-browser` MCP
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：`magpie-browser` MCP（已连就用，先复用已开窗口 / 标签再开网页版模型）；Orca 内置浏览器（配 `orca-cli` skill 用，用前先读 SKILL.md）
- 专属资源：f/awesome-chatgpt-prompts（社区 prompt 合集，https://github.com/f/awesome-chatgpt-prompts）；deepseek-ai/awesome-deepseek-integration（DeepSeek 官方工具 / 集成清单，https://github.com/deepseek-ai/awesome-deepseek-integration）；rockbenben/ChatGPT-Shortcut（中文友好的提示词快捷模板库，https://github.com/rockbenben/ChatGPT-Shortcut）；deepseek-ai/awesome-deepseek-agent（DeepSeek 官方 Agent 资源清单，https://github.com/deepseek-ai/awesome-deepseek-agent）
- 文档：https://help.openai.com ；https://api-docs.deepseek.com/zh-cn/
- 网站：https://chatgpt.com ；https://chat.deepseek.com
- 定位：核心渠道

**GitHub（gh / GitHub MCP / 网页）** ★（核心渠道）
- 武器 id：github
- aliases：GitHub、gh、GitHub MCP、仓库、README、issue、release、版本行为、报错、源码、GitHub（`gh` / GitHub MCP / 网页）
- 干什么：查库用法 / 版本 / issue / 报错；核实代码或版本行为时走它
- 最佳用法：查库用法与报错优先看仓库 README 与 issue；官方文档 / 发布说明也在官方 Docs / Releases 核。
- 入口：`gh` CLI；GitHub MCP 远程 https://api.githubcopilot.com/mcp/（OAuth 或 GitHub PAT，可按 toolset 裁剪，已装 / 已连就用）；浏览器 github.com（公开仓库免登录）
- 成本：免费（公开仓库）
- 门槛：`gh` 需 `gh auth login`；GitHub MCP 远程用 OAuth 或 PAT（免费），本地版用 PAT；网页看公开仓库免登录；以官网为准
- 何时选：核实代码 / 版本行为 / 报错，或查库用法时
- 不适用：只查库文档、不涉代码版本行为（用文档库查询）
- 配套 skill：`gh-cli`（用 `gh` 命令行时先读；覆盖不到的版本 / 新命令以 `gh <cmd> --help` 与官方手册 https://cli.github.com/manual/ 为准；换 skill 来源或更新前先问用户）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：GitHub MCP（github/github-mcp-server，远程 https://api.githubcopilot.com/mcp/，OAuth 或 PAT，按 toolset 裁剪省上下文，https://github.com/github/github-mcp-server）；gh-dash（终端 TUI 看 PR / issue 的 gh 扩展，`gh extension install dlvhdr/gh-dash`，https://github.com/dlvhdr/gh-dash）
- 专属资源：github/awesome-copilot（社区 instructions / agents / skills 合集，https://github.com/github/awesome-copilot）；myzkey/awesome-gh-extensions（自动更新的 gh 扩展清单，https://github.com/myzkey/awesome-gh-extensions）；kodepandai/awesome-gh-cli-extensions（人工整理的 gh 扩展清单，https://github.com/kodepandai/awesome-gh-cli-extensions）；punkpeye/awesome-mcp-servers（MCP 服务器总表，找 GitHub 之外的 MCP 用，https://github.com/punkpeye/awesome-mcp-servers）
- 文档：https://cli.github.com/manual/ ；https://github.com/github/github-mcp-server/blob/main/README.md
- 网站：https://github.com ；https://cli.github.com
- 定位：核心渠道

**联网搜索（统一搜索网关优先）** ★（核心渠道）
- 武器 id：web-search
- aliases：联网搜索、搜索、网页搜索、站外信息、web search、web_search、web_fetch
- 干什么：取站外信息；有统一搜索网关优先（如 magpie 的 web_search / web_fetch）；没有或不可用再用环境自带搜索
- 最佳用法：有统一搜索网关就优先用；网关不可用按主手册停下说明，替代用环境自带的搜索。
- 入口：有统一搜索网关就用——如 magpie 的 magpie-web-search MCP 暴露 web_search / web_fetch（`magpie tools` 可列出；`magpie tool web_search "…"` 可命令行调）；没有或不可用再用环境自带搜索（如 WebSearch）
- 成本：网关免费开源（MIT）；搜索源按当次配置（Tavily / Brave / Exa / Firecrawl 等要 API key 与额度，SearXNG 自托管免 key，以当次配置 / 官网为准）
- 门槛：要 key / 付费先停下问用户，不默默换免费源降级
- 何时选：要站外信息时
- 不适用：要打开原帖逐字摘原文（用网页内容提取类 skill 等打开原帖核对）
- 配套 skill：—（magpie-web-search 是 MCP 工具：web_search / web_fetch；无需单独 skill；`magpie tools` / `magpie tool web_search "…"` 可命令行用）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Exa MCP（语义搜索 + 网页抓取，见 Exa MCP 卡）；Perplexity MCP（带引用搜索 / 问答，要付费 key，见 Perplexity MCP 卡）；Tavily MCP（tavily-ai/tavily-mcp，有免费额度，远程 https://mcp.tavily.com/mcp/，https://github.com/tavily-ai/tavily-mcp）；Brave Search MCP（brave/brave-search-mcp-server，官方 Brave，https://github.com/brave/brave-search-mcp-server）；SearXNG（自托管元搜索、免 key，https://github.com/searxng/searxng）
- 专属资源：punkpeye/awesome-mcp-servers（MCP 服务器总表，找搜索 / 抓取类 MCP，https://github.com/punkpeye/awesome-mcp-servers）；yzfly/Awesome-MCP-ZH（中文 MCP 资源精选，https://github.com/yzfly/Awesome-MCP-ZH）
- 文档：https://github.com/yetone/magpie/blob/main/docs/reference.md（Web search 设置、支持的 search API、`magpie tools` / web_search 命令）
- 网站：https://usemagpie.ai
- 定位：核心渠道

**SKILL（本机已装 / find-skills）** ○（找现成做法）
- 武器 id：find-skills
- aliases：本机技能、已装 skill、find-skills、找现成做法、现成工具 skill、技能发现
- 干什么：第 2 步找现成做法 / 现成工具 skill；有就用它，别自己重造（本机已装：技能列表 / 已装技能目录 / `list.mjs --search` 看简介；没有再 `find-skills` 找可装的）
- 最佳用法：本机已装先看 → `npx skills find <query>` / skills.sh 排行榜 → 看来源（官方 org）+ GitHub stars + 安全审计，别只信安装量（有刷榜 / 恶意 skill 事件）；可先 `npx skills use` 不安装试跑；安装 / 更新前停下问用户，并提示会覆盖本地改动
- 入口：平台注入的技能清单 / `list.mjs --search` 看简介 / `find-skills`
- 成本：免费开源（MIT）；`npx skills` 需 Node（版本要求以官网为准）
- 门槛：免 key；`npx skills` 需 Node（版本要求以官网为准）；安装 / 更新 / 替换本地改动前先问用户
- 何时选：找现成做法 / 现成工具 skill 时
- 不适用：本机与 find-skills 都没有对口时（按能力发现阶梯继续，不硬凑）
- 配套 skill：`find-skills`（来源 vercel-labs/skills `skills/find-skills`；已装就直接用，没装先问用户）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：`npx skills use <source>@<skill>`（不安装先试跑，可只打印 prompt，先试后装）；`npx skills check` / `npx skills update <skill>`（查 / 更新已装 skill；更新会替换本地改动，必须先问用户）；skills.sh 安全审计（Gen / Socket / Snyk，https://skills.sh/，安装量只作参考）
- 专属资源：skills.sh（Vercel Labs 运营的 agent skills 目录 / 排行榜，https://skills.sh/）；anthropics/skills（Anthropic 官方 skill 合集，https://github.com/anthropics/skills）；vercel-labs/agent-skills（Vercel 官方 skill 合集，https://github.com/vercel-labs/agent-skills）；obra/superpowers（方法论 skill 包，https://github.com/obra/superpowers）；mattpocock/skills（个人 skills 仓，https://github.com/mattpocock/skills）；ComposioHQ/awesome-claude-skills（社区 Claude Skills 清单，https://github.com/ComposioHQ/awesome-claude-skills）
- 文档：https://github.com/vercel-labs/skills ；https://github.com/vercel-labs/skills/blob/main/skills/find-skills/SKILL.md
- 网站：https://skills.sh
- 定位：补充

**文档库查询（如 context7 MCP）** ○（已装才用）
- 武器 id：doc-query
- aliases：文档库查询、context7、context7 MCP、官方文档、API 文档、版本说明
- 干什么：查库 / 框架 / API 的官方文档与版本说明（装了就用）
- 最佳用法：和 GitHub 原文互相印证；模型自己说的不算证据。
- 入口：已装 / 已连的文档库查询 MCP（Context7 托管 https://mcp.context7.com/mcp）；也可 `npx ctx7 setup` 装 Context7 CLI + skill（无需 MCP）；没装先问用户；文档 https://context7.com/docs
- 成本：按所用工具；Context7 有免费档与 Pro 付费档（价格与额度以官网为准）
- 门槛：Context7 免 key 可用（按 IP 限速）；免费 API key 提额（额度以官网为准）；要 key / 换付费先停下问用户；MCP 要先装 / 连接（没装不硬凑）
- 何时选：查库 / 框架 / API 官方文档与版本说明时
- 不适用：没装 / 没连接时（不硬凑；改用 GitHub 原文）
- 配套 skill：Context7 官方 skill / CLI（`npx ctx7 setup` 安装；文档 https://context7.com/docs）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Context7 托管 MCP（https://mcp.context7.com/mcp，Bearer API key；免 key 可用但限速）；`npx ctx7 setup`（CLI + Skills 模式，不装 MCP 也能用 Context7 查文档，OAuth 登录并生成 API key）；Microsoft Learn MCP Server（微软系官方文档，免 key，见 Microsoft Learn MCP Server 卡）；DeepWiki MCP（公开仓库 AI 文档问答，免 key，非官方文档、只能当线索、需回原文核对，https://mcp.deepwiki.com/mcp）；GitMCP（任意 GitHub 项目转文档 MCP，gitmcp.io，较久未更新，慎用，https://github.com/idosal/git-mcp）；Ref（ref-tools/ref-tools-mcp，按需看，https://github.com/ref-tools/ref-tools-mcp）
- 专属资源：Context7 Docs（https://context7.com/docs）；Context7 Plans & Pricing（https://context7.com/plans）；punkpeye/awesome-mcp-servers（MCP 总表，找文档 / 搜索类 MCP，https://github.com/punkpeye/awesome-mcp-servers）；yzfly/Awesome-MCP-ZH（中文 MCP 资源精选，https://github.com/yzfly/Awesome-MCP-ZH）
- 文档：https://context7.com/docs
- 网站：https://context7.com
- 定位：补充（类别卡：已装才用）

**网页内容提取类 skill（如 defuddle）** ○（已装才用）
- 武器 id：extract-skill
- aliases：网页内容提取、defuddle、摘原文、转 Markdown、读网页
- 干什么：把网页 / 原帖 / 文档转成干净的 Markdown 来读和摘原文（装了就用）
- 最佳用法：静态文章正文优先；关键事实要打开原帖核对时用；拿不到原文就标「存疑」；动态页 / 登录页用 agent-browser，批量 / 整站用 Firecrawl，单篇 PDF 用 Jina Reader。
- 入口：已装 skill 先读 SKILL.md；没装可 `npx defuddle parse <url> --md`（问过用户再装 `npm i -g defuddle`）；官方 skill 在 obsidianmd/obsidian-skills → plugins/obsidian/skills/defuddle
- 成本：defuddle MIT 免费、本地跑、免 key、不耗 token；其他工具按各自官网；优先官方 skill（obsidianmd/obsidian-skills），别用停更第三方
- 门槛：免 key；没装不硬凑（可临时 `npx defuddle`，装前先问用户）
- 何时选：读网页 / 原帖 / 文档、要摘原文时
- 不适用：没装时（不硬凑；关键事实打开原帖核对）；要动态页 / 批量 → Firecrawl，要 JS 渲染 / 登录页 → agent-browser
- 配套 skill：`defuddle`（官方在 obsidianmd/obsidian-skills → plugins/obsidian/skills/defuddle；用时先确认已装 / 已挂，没装先问用户或临时 npx）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：defuddle CLI（`npx defuddle parse <url> --md`，不装也能临时用；全局装 `npm i -g defuddle`；文章正文提取 + 输出 Markdown / JSON 元数据）；Obsidian Web Clipper（defuddle 的宿主浏览器扩展，剪藏 / 高亮，https://github.com/obsidianmd/obsidian-clipper）；Jina Reader（免 key 的 URL→Markdown 前缀，还能读 PDF，见 Jina Reader 卡）；Firecrawl（动态页 / 批量抓取 / 搜索，keyless 可用，见 Firecrawl 卡）；trafilatura（Python 正文抽取 CLI / 库，离线免费，偏开发 / 批处理，https://github.com/adbar/trafilatura）；Crawl4AI（Apache-2.0，重型爬虫 / 批量抓取，偏工程，https://github.com/unclecode/crawl4ai）
- 专属资源：kepano/defuddle（主仓库，MIT，README 有 CLI / Node / 选项说明，https://github.com/kepano/defuddle）；obsidianmd/obsidian-skills（官方 agent skills 合集，含 defuddle，https://github.com/obsidianmd/obsidian-skills）；obsidianmd/obsidian-clipper（Obsidian 官方网页剪藏扩展，基于 defuddle，https://github.com/obsidianmd/obsidian-clipper）；joeseesun/defuddle-skill（第三方，较久未更新，慎用，https://github.com/joeseesun/defuddle-skill）
- 文档：https://github.com/kepano/defuddle#readme
- 网站：https://github.com/kepano/defuddle
- 定位：补充（类别卡：已装才用）

**Exa MCP** ○（换线候选：直连语义搜索）
- 武器 id：exa-mcp
- aliases：Exa、Exa MCP、exa-mcp-server、web_search_exa、web_fetch_exa、语义搜索
- 干什么：给 agent 连 Exa：web_search_exa 按语义描述搜网页并返回干净内容；web_fetch_exa 把 URL 转干净 Markdown；可选 web_search_advanced_exa（域名 / 日期 / 分类过滤）与 agent_run（多步研究，需认证）
- 最佳用法：统一搜索网关（magpie）不可用，或要按语义 / 域名 / 日期过滤做站外检索时作换线候选；远程 MCP https://mcp.exa.ai/mcp，先摆给用户确认再连；匿名可用但限速，要稳定 / 开高级工具再配 OAuth 或 API key
- 入口：远程 MCP https://mcp.exa.ai/mcp（或本地 npx exa-mcp-server）；文档 https://exa.ai/docs/reference/exa-mcp.md
- 成本：有免费额度；超出后按量计费，价格以官网为准
- 门槛：key: 可选（匿名 MCP 可用但限速；OAuth / API key 提额并解锁 Exa Agent）；接 key / 付费前先停下问用户
- 何时选：统一搜索网关不可用，或要语义搜索 / 域名日期过滤 / 直连 Exa 时；先试统一网关，别默认绕过
- 不适用：统一搜索网关够用时不重复接（省上下文）；要逐字摘原文仍要打开原帖核对
- 配套 skill：exa-labs/exa-mcp-server 仓库内 skills/search/SKILL.md（随仓提供）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：web_search_advanced_exa（域名 / 日期 / 分类过滤）；agent_run（多步研究，需认证）
- 专属资源：Exa 官方文档 https://exa.ai/docs/reference/exa-mcp.md；定价 https://exa.ai/pricing
- 文档：https://exa.ai/docs/reference/exa-mcp.md
- 网站：https://exa.ai
- 定位：补充（换线候选：直连语义搜索；不替代统一搜索网关）

**Perplexity MCP** ○（换线候选：带引用的搜索 / 问答）
- 武器 id：perplexity-mcp
- aliases：Perplexity、Perplexity MCP、perplexity_search、perplexity_ask、Deep Research
- 干什么：把 Perplexity 的搜索 / 网页抓取接给 agent：perplexity_search 返回排名结果与元数据（时效 / 域名 / 语言过滤、fast 模式、people 搜索）；网页抓取走 Context API 转 Markdown / highlights / 条件打分
- 最佳用法：要带引用的综合答案或 Perplexity 搜索质量、统一搜索网关不可用时作换线候选；远程 MCP https://api.perplexity.ai/mcp（Bearer API key）；先停下跟用户确认 key 与费用；其综合回答只当线索，关键事实打开原帖核对
- 入口：远程 MCP https://api.perplexity.ai/mcp（Authorization: Bearer）；本地 npx -y @perplexity-ai/mcp-server；控制台 https://console.perplexity.ai
- 成本：付费：无免费档；按量计费，价格以官网为准
- 门槛：key: 必须（Perplexity API key，console.perplexity.ai）；无免费档——没 key 不可用，停下问用户，不绕过、不默认降级
- 何时选：要带引用的结果 / 问答，且用户愿意付费用 Perplexity 时；优先试统一搜索网关
- 不适用：没 key / 不想付费；统一搜索网关已够用（不重复接）；要代码或版本证据（去 GitHub）
- 配套 skill：—（官方仓库有 hermes/ 插件示例；未在 skills.sh 找到高安装的官方 Perplexity skill）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：perplexity_search 的 search_recency_filter / search_domain_filter / search_type=fast；Context API 抓取与 highlights
- 专属资源：官方文档 https://docs.perplexity.ai ；API 控制台 https://console.perplexity.ai
- 文档：https://docs.perplexity.ai
- 网站：https://www.perplexity.ai
- 定位：补充（换线候选：带引用搜索 / 问答，需付费 key）

**Firecrawl** ○（网页读取 / 清洗：换线或补缺候选）
- 武器 id：firecrawl
- aliases：Firecrawl、firecrawl-mcp、firecrawl-cli、scrape、抓网页、网页转 Markdown、网页搜索
- 干什么：把网页 / 文档抓成干净 Markdown（scrape），也能 search / crawl / map / 交互；提供 MCP、CLI（npx firecrawl-cli scrape <url>）与云 API，可本地或自托管
- 最佳用法：defuddle 拿不到正文（动态页 / 整站 / 批量）、或要 search + scrape 一条龙时；先试无 key 的 keyless 模式（按 IP 每日限额，以官网为准）；要更高额度 / 正式用再停下问用户配免费账号或 API key
- 入口：CLI `npx -y firecrawl-cli@latest scrape <url>`；MCP 见 firecrawl-mcp-server README；官网 https://www.firecrawl.dev
- 成本：免费档有月度额度（不需信用卡）；keyless 免 key（按 IP 每日限额）；付费档以官网为准
- 门槛：key: 可选（keyless 可用但限额；免费账号 / API key 提额）——要 key / 付费前先停下问用户
- 何时选：要抓动态网页 / 整站 / 批量，或需要搜索 + 抓取一体时——和 defuddle、Jina Reader 一起摆给用户挑
- 不适用：只想快速读单篇静态文章（defuddle / Jina Reader 更轻）；逐字原文仍以原页面为准
- 配套 skill：`firecrawl`（firecrawl/cli 官方 skills，另有 `firecrawl-search`、`firecrawl-scrape`）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：firecrawl-mcp-server；firecrawl-search / firecrawl-scrape skill；crawl / map / agent 工具
- 专属资源：官方文档 https://docs.firecrawl.dev ；定价 https://www.firecrawl.dev/pricing
- 文档：https://docs.firecrawl.dev
- 网站：https://www.firecrawl.dev
- 定位：补充（网页读取 / 清洗：换线或补缺候选）

**Jina Reader** ○（网页读取 / 清洗：零安装换线候选）
- 武器 id：jina-reader
- aliases：Jina Reader、r.jina.ai、s.jina.ai、jina reader、jina-mcp、网页转 Markdown
- 干什么：把任意 URL（含 PDF）转成 LLM 友好的 Markdown：https://r.jina.ai/<url>；搜索用 https://s.jina.ai/<query>；官方 MCP（https://mcp.jina.ai/v1）提供 read_url / search_web / deep_research 等工具
- 最佳用法：要读原帖 / 文档 / PDF、又不想装本地 CLI 时：直接拼 https://r.jina.ai/<url>（或用官方 MCP）；免 key 可读（限速），要搜索（s.jina.ai）或高频用再停下问用户要不要配免费 key；关键事实回原页面核对
- 入口：https://r.jina.ai/<url>；搜索 https://s.jina.ai/<query>；MCP https://mcp.jina.ai/v1
- 成本：免 key 可读（有限速）；免费 key 提额；付费档以官网为准
- 门槛：key: 可选（读免 key、有限速；搜索 s.jina.ai 与高频读要 key，可领免费 key）——要 key / 付费前先停下问用户
- 何时选：读单篇网页 / PDF、要零安装时——和 defuddle、Firecrawl 一起摆给用户挑；要搜索 / 高频或付费档先停下问用户；要批量爬站用 Firecrawl / Crawl4AI
- 不适用：要复杂交互 / 登录墙页面；要批量整站爬取（用 Firecrawl / Crawl4AI）；逐字原文仍打开原帖核对
- 配套 skill：—（官方给 MCP https://mcp.jina.ai/v1，未在 skills.sh 找到高安装的官方 skill）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：jina-ai/MCP（read_url / search_web / deep_research、PDF 提取）；s.jina.ai 搜索
- 专属资源：官方文档 https://jina.ai/reader ；jina-ai/MCP README https://github.com/jina-ai/MCP
- 文档：https://jina.ai/reader
- 网站：https://jina.ai
- 定位：补充（网页读取 / 清洗：零安装换线候选）

**agent-browser** ○（浏览器自动化：JS 渲染 / 登录页）
- 武器 id：agent-browser
- aliases：agent-browser、浏览器自动化、读网页、网页快照、截图、登录页
- 干什么：让 agent 用真浏览器读 / 操作网页：打开需要 JS 渲染或登录的页面、取可访问性快照 / 文本、点击 / 填表 / 截图，用于读原帖与网页抓取
- 最佳用法：静态页优先网页提取类 skill（如 defuddle）；要 JS 渲染、登录后内容或交互时用 agent-browser 打开页面再摘原文
- 入口：按仓库 README 安装 CLI（命令以仓库 README 为准）；已装 skill 就直接用
- 成本：免费开源（Apache-2.0）
- 门槛：免费（要 Node / npm 与本机浏览器，以 README 为准）；免 key
- 何时选：网页需渲染 / 交互 / 登录才能读，或要截图取证时
- 不适用：普通静态页直接提取即可 → 网页内容提取类 skill；平台作品数据走专门的数据采集路线（不在本手册范围）
- 配套 skill：`agent-browser`（已装就先用，按它的 SKILL 走）
- 文档：https://github.com/vercel-labs/agent-browser#readme
- 网站：https://github.com/vercel-labs/agent-browser
- 定位：补充（浏览器自动化工具；动态页 / 登录页补缺候选）

**Microsoft Learn MCP Server** ○（微软官方文档检索，免 key）
- 武器 id：microsoft-learn-mcp
- aliases：Microsoft Learn MCP、microsoft-learn、microsoftdocs/mcp、Learn MCP、微软文档、Azure 文档
- 干什么：给 agent 接微软官方文档：搜索 Microsoft Learn / Azure / .NET 文档、取文档页面、找代码示例（另有 @microsoft/learn-cli 命令行版）
- 最佳用法：查微软 / Azure / .NET / Fabric 等官方文档与版本说明时用；远程 MCP https://learn.microsoft.com/api/mcp 直接连，免 key；和 Context7、GitHub 原文互相印证
- 入口：远程 MCP https://learn.microsoft.com/api/mcp（无需鉴权）；CLI：npx @microsoft/learn-cli
- 成本：免费（官方，无 key）
- 门槛：无（免 key、免登录）；接到 agent 属改配置，先问用户
- 何时选：查微软系官方文档 / API / 版本说明时；非微软技术栈用 Context7 或 GitHub 原文
- 不适用：非微软技术栈；要社区一手经验（去搜索 / 论坛）
- 配套 skill：官方仓库 README 列有官方 skills（含 microsoft-skill-creator）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：@microsoft/learn-cli（终端版）；maxTokenBudget 参数
- 专属资源：官方仓库 https://github.com/microsoftdocs/mcp ；https://github.com/microsoft/mcp
- 文档：https://learn.microsoft.com
- 网站：https://learn.microsoft.com
- 定位：补充（微软系官方文档检索；免 key 补缺候选）

**last30days** ○（独立大 SKILL：近 30 天社区搜索）
- 武器 id：last30days
- aliases：last30days、/last30days、社区搜索、Reddit 搜索、X 搜索、近 30 天、social search
- 干什么：查一个话题近 30 天在社区 / 社交平台的讨论与热度（可用源与凭据以 README 为准）：Reddit、X、YouTube、TikTok、HN、Polymarket、GitHub、arXiv 等，也支持掘金 / V2EX / B 站 / 抖音 / 微博 / 知乎
- 最佳用法：要「国外一手经验 / 最近大家在聊什么」时先用它扫一轮；Reddit / HN / Polymarket / GitHub 零配置直用，其余源按首次向导补 key / 凭据；结论当线索，关键事实回原帖 / 原文核对
- 入口：仓库 mvanhorn/last30days-skill；Claude Code：/plugin marketplace add mvanhorn/last30days-skill + /plugin install last30days；其他宿主：npx skills add mvanhorn/last30days-skill -g
- 成本：免费开源（MIT）；部分源 / 工具要第三方 API key，按各家计费
- 门槛：免费路线 = Reddit / HN / Polymarket / GitHub 等源免 key 直用；X / YouTube / TikTok / 部分中文源要首次向导配置凭据或 key（以 README / CONFIGURATION 为准）
- 何时选：要国外社区 / 论坛一手讨论、近 30 天热榜或跨平台舆情时
- 不适用：查官方文档 / 代码库原文 → GitHub / 文档库；只要通用网页搜索 → 联网搜索网关
- 配套 skill：`last30days`（它自己的 SKILL）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：可选源凭据与 CLI（以 README / CONFIGURATION 为准）
- 专属资源：源清单与评分口径（CONFIGURATION.md）
- 文档：https://github.com/mvanhorn/last30days-skill（README / CONFIGURATION.md）
- 网站：https://github.com/mvanhorn/last30days-skill
- 定位：补充（独立大 SKILL·社区搜索候选）

## 三、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

### P01 小问题单路速查

摘要：一个事实、一句结论、一个能不能——挑最合适的一路走完即可。

- **适用**：小问题（单个事实、单一结论、能不能）；不需要多路并行。
- **骨架（步骤 + 每步交付）**：① 选路——要个判断 / 要讨论 → 网页版模型（见 P02）；要核实代码或版本行为 → GitHub；要现成做法 → SKILL（已装优先，没有再 `find-skills`）；要站外信息 → 联网搜索。② 取回原始来源：打开仓库 / 官方文档 / 原帖；只能看到搜索摘要、原文打不开 → 标「存疑」并注明「只见摘要」。③ 交叉核对：关键事实至少两条相互独立、来源不同的佐证（不同站点 / 不同模型，或「模型结论 + 可点开核对的原始来源链接」）；凑不够就标「存疑 / 查不到」，不把单个来源的断言当事实；第二路佐证优先用与第 2 步不同来源（浏览器 / 联网搜索 / GitHub，不新开渠道）。交付：第一句结论 + 依据链接 + 三档标注（已核实 / 存疑 / 查不到）。
- **不适用**：方案选型、多个来源打架、要拿去做重要决定 → P04。

### P02 跟网页模型多轮讨论挑刺

摘要：拿一个设计、判断或方案去跟网页版模型多轮讨论，让它挑刺、自我核查、给取舍理由。

- **适用**：要借网页模型讨论、挑刺、敲定方案；用户问「你觉得呢 / 你怎么看」要带依据的判断时。
- **骨架（步骤 + 每步交付）**：① 开场：先开 GPT，打不开 / 不通按没有 VPN 处理直接用 DeepSeek，不再先试 Gemini / 豆包；能打开但要登录 → 停下让用户登录，不静默换下一个。给它角色 + 问题 + 已知事实与约束 + 要它先给结论。② 进入对话后多轮讨论——别只问一句：追问、让它挑刺、自我核查、给取舍理由。③ 模型给的是线索不是证据：关键事实要可点开核对的原始来源。④ 收敛：结论按「已核实 / 存疑 / 查不到」标，写清还差什么。交付：多轮讨论要点 + 结论 + 依据 + 未决问题。
- **注意**：讨论时把网页模型当合作者、不当代笔；不写「经高级模型讨论」这类话。
- **不适用**：单个事实核实（P01 即可）；代码 / 版本行为以 GitHub 原文为准。

### P03 国外论坛 / 社区找一手线索

摘要：国外网站 / 论坛检索，用网页模型做线索发现与翻译，关键事实逐条打开原帖核对。

- **适用**：问题偏国外一手经验（Reddit / Stack Overflow / Hacker News / GitHub Discussions / 官方论坛）。
- **骨架（步骤 + 每步交付）**：① 把模糊问题变成关键词、翻成英文。② 线索发现与翻译：可用 GPT 或 Gemini 网页版（带联网搜索）；每条给具体 URL、发帖日期、涉及的版本、原文要点。③ 关键事实必须打开原帖核对（环境自带浏览器 / 网页内容提取 skill / GitHub）；登录墙 / 限流 / 打不开 → 停下让用户处理，不拿模型摘要当证据、不假装看过原帖。④ 交叉核对：至少两条相互独立、来源不同的佐证（不同帖子 / 不同站点，或「模型结论 + 原始来源链接」）。⑤ 三档标注。交付：结论先行 + 每条 URL / 日期 / 版本 / 原文要点 + 三档。
- **注意**：模型给的是线索不是证据；不改「先 GPT」规则，Gemini 只作线索发现与翻译。
- **不适用**：国内站外信息 → 联网搜索；代码用法 / 版本行为 → GitHub。

### P04 大问题四路并行深挖

摘要：方案选型、多个来源打架、要拿去做重要决定时，四路并行都走，再交叉核对。

- **适用**：大问题（方案选型、多来源打架、要拿去做重要决定）；拿不准算哪档按大的走。
- **骨架（步骤 + 每步交付）**：① 拆问题：拆成能单独核实的小问题（每条写明什么算查到）并定交付物；大任务可拆成独立子问题并行做。② 四路并行：网页版模型（见 P02）/ GitHub / SKILL / 联网搜索（有统一网关优先，没有或不可用用环境自带）；国外线索见 P03；浏览器用所在环境自带的那个，先看有没有已经开着的窗口 / 标签，有就复用、别再新开；不另起外挂浏览器（内置确实做不了就跟用户说明）；系统默认浏览器通常不能被程序驱动，只有内置不可用、且用户愿意手动操作时才引导用户自己点，结果标「未验证（人工操作）」；故障兜底（打不开 / 不可用）可直接换下一路；要主动换模型、换技术栈先问用户。③ 有实测 / 旧资料也要搜：这一轮不是填空，而是补足与拓广信息——即使手头已有本机实测结果或旧作业 / 旧经验 / 官方文档，也要走一轮；实测 / 旧资料只作补充与校验，不能替代调研。④ 交叉核对：每条关键事实至少两条相互独立、来源不同的佐证；凑不够标「存疑 / 查不到」；只见摘要标「存疑」并注明「只见摘要」。⑤ 每阶段停下汇报（结论先行：做了什么 / 给你看什么 / 选项 + 推荐 + 代价 / 下步做什么）。交付：结论先行 + 每路取回的信息（来源 + 要点）+ 哪路没走通及原因 + 三档标注 + 存疑 / 查不到的还差什么、怎么补。
- **不适用**：小问题（P01 即可）；只想找人聊一下看法 → P02。

---
name: work-plan-exp
description: 〈工作计划〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: work-plan
updated: 2026-12-30
---

# 工作计划 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段摆给用户挑；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 该功能下它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent work-plan`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。
> 预设 P01–P03 是这套规划的详细走法：轻问一轮出初步方案、拉资源清单、四路深挖定稿。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：定方案 → 找现成技能 → 拆问题 / 多轮讨论挑刺 → 找同类成熟项目 / 库 / 模板 → 补站外信息 → 翻旧经验 / 记忆）；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `find-skills`）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换渲染栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少模型 / 模板 / 组件等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：9 行 × 9 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 定方案：轻问一轮 / 四路深挖定稿 | 找现成技能 | 拆问题 / 多轮讨论挑刺 | 找同类成熟项目 / 库 / 模板 | 补站外信息 | 翻旧经验 / 记忆 | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|---|---|---|
| 《调研手册》手册 | 定方案的调研做法调用点：定问题 → 四路并行查 → 交叉核对 → 结论先行三档 | ★ 定问题 → 四路并行查 → 交叉核对 → 结论先行三档；本手册只写调用点与结果用法（免 key；门槛见它自己的手册） | — | ○ 渠道细节看它自己的武器库（免 key；门槛见它自己的手册） | — | — | — | 免 key；只指路，门槛见《调研手册》 | → 卡 |
| 本机 SKILL / find-skills | 找现成技能：本机已装先看，没有再 find-skills 找可装的 | — | ○ 本机已装先看平台注入的技能清单（`list.mjs --search` 看简介）；没有再 `find-skills` 找可装的（装前核对来源、问用户） | — | — | — | — | 免 key；新装 skill 先问用户 | → 卡：find-skills |
| 网页模型 | 拆问题、多轮讨论挑刺（先开 GPT，打不开用 DeepSeek） | — | — | ○ 先开 GPT；打不开按无 VPN 处理用 DeepSeek；要登录停下请用户登录（可能要登录） | — | — | — | 免费版可用（可能限额度）；要登录停下问用户 | → 卡：orca-cli |
| grilling（grill-me / grilling） | 让 agent 反过来拷问你的方案：按设计树一轮轮追问，把需求问干净再动手 | — | — | ○ 让 agent 按设计树逐轮拷问方案 / 设计：每题带推荐答案，事实 agent 自己查、决策问人（免 key；要装 skill，装前问用户） | — | — | — | 免费开源（MIT）；免 key；要装 skill（装前问用户） | → 卡：grilling 等 2 个 |
| GitHub（gh 或网页） | 找同类成熟项目 / 库 / 模板（看维护活跃度、star、适配度） | — | — | — | ○ 看维护活跃度、star、适配度，优先复用（`gh` 要登录；GitHub MCP 要授权；网页看公开仓库免 key） | — | — | 免费（公开仓库）；`gh` 与 GitHub MCP 要登录 / 授权 | → 卡：gh-cli |
| 联网搜索（magpie 网关优先） | 补站外信息 | — | — | — | — | ○ 有 magpie 网关（web_search / web_fetch）就优先用；网关不可用或没配搜索源时按主手册停下说明，替代用环境自带搜索（按所用工具） | — | 按所用工具；要 key / 登录先停下问用户 | → 卡 |
| Firecrawl | 网页搜索 + 抓取 + 整站爬取 API / MCP，把站外页面转成 agent 好读的 Markdown / JSON | — | — | — | — | ○ 整站爬取 / 批量抓取 / 结构化抽取（search / scrape / crawl / map；keyless 仅试用，要 key 先停下问用户） | — | 免费层可用（额度以官网为准）；要 key 先停下问用户 | → 卡 |
| Exa MCP | Exa 官方 MCP：AI 原生网页搜索 + 网页抓取，给 agent 补站外信息 | — | — | — | — | ○ AI 原生语义搜索 + 网页抓取（magpie 不可用或要语义搜索时用；要 key 先停下问用户） | — | 按 Exa API 计费，免费额度与价格以官网为准；要 key 先停下问用户 | → 卡 |
| 记忆 | 翻有没有做过类似的（当线索，不当事实） | — | — | — | — | — | ○ 当线索用；拿到结论还要当次核过才算事实（本 agent 自带记忆免 key；跨 agent 可用 magpie Memory / Claude-Mem，可能要账号 / key） | 本 agent 自带记忆免 key；跨 agent 工具按所用工具，要 key / 登录 / 付费先问用户 | → 卡：magpie-sessions |

- 选型（定方案：轻问一轮 / 四路深挖定稿）：要定方案、轻问一轮或四路深挖 → 读《调研手册》武器库 `research-manual-exp`（查 `list.mjs --weapons "<任务>" --parent research-manual`）；本手册只写调用点与结果用法。
- 选型（找现成技能）：找现成技能 → 本机已装先看（平台注入的技能清单 / `list.mjs --search` 看简介），没有再 `find-skills` 找可装的；有对口要用先问用户，装前先核对来源（owner/repo、审计）。
- 选型（拆问题 / 多轮讨论挑刺）：要拆问题、多轮讨论挑刺 → 网页模型（先开 GPT；打不开按无 VPN 处理用 DeepSeek；要登录停下请用户登录）；要让 agent 反过来按设计树逐轮拷问方案 / 设计 → grilling（grill-me / grilling，可装 SKILL，装前问用户；grill-me 只能由用户显式触发）。
- 选型（找同类成熟项目 / 库 / 模板）：找同类成熟项目 / 库 / 模板 → GitHub（看维护活跃度、star、适配度，优先复用）。
- 选型（补站外信息）：要补站外信息 → 联网搜索（magpie 网关优先；网关不可用按主手册停下说明，替代用环境自带搜索）；要整站爬取 / 批量抓取 / 结构化抽取 → Firecrawl；要语义搜索或 magpie 不可用 → Exa MCP。
- 选型（翻旧经验 / 记忆）：想翻有没有做过类似的 → 记忆（只当线索，不当事实）。

**备选（不进武器表，按需取）**

- △ 主动换模型 / 换渠道 / 换技术栈：非故障兜底的选择——先问用户，同意后再换。

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

暂无。

**各工具配套（一工具一卡）**

**《调研手册》手册** ○（手册型武器）
- 干什么：定方案的调研做法调用点：定问题 → 四路并行查 → 交叉核对 → 结论先行三档；本手册只写调用点与结果用法
- 什么时候用：要定方案、轻问一轮或四路深挖定稿时
- 入口：读《调研手册》手册 + 武器库 `research-manual-exp`，查 `list.mjs --weapons "<任务>" --parent research-manual`
- 门槛：按那本手册各工具的门槛

**本机 SKILL / find-skills** ○（找现成技能）
- 武器 id：wp-local-skills
- aliases：本机技能、已装 skill、find-skills、找现成技能、找可装的技能
- 干什么：找现成技能：本机已装先看平台注入的技能清单（`list.mjs --search` 看简介）；没有再 `find-skills` 找可装的
- 最佳用法：本机先看、再看 find-skills；有对口就用它，要装先问用户；装前先按 find-skills 的核查步骤过一遍——核对来源 owner/repo（不只看 skill 名）、看安装量与 https://www.skills.sh/audits 审计状态、有疑点先把 SKILL.md / 源码给用户看；未经用户确认不装、不更。
- 入口：平台注入的技能清单 / `list.mjs --search` 看简介 / `find-skills` 自己的说明（https://skills.sh 榜单与搜索、`npx skills find <词>` / `npx skills add <owner/repo@skill>` / `npx skills update <skill>`）；装 / 更新 skill 前须经用户确认
- 成本：按 find-skills 说明，以官网为准
- 门槛：要安装 / 更新 skill 先问用户；未经用户确认不装、不更
- 何时选：找现成技能时
- 不适用：本机与 find-skills 都没有对口时（如实标「没找到 / 需自建」，不硬凑）
- 配套 skill：`find-skills`（找可装技能时读它）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：可选件，按需装
  - 找 / 装 / 更新 skill → `npx skills` CLI（npm `skills` 包：`npx skills find / add / check / update`；装 / 更新前须用户确认）
  - 装第三方 skill 前 → skills.sh 安全审计页（https://www.skills.sh/audits，查 Gen Agent Trust Hub / Socket / Snyk 审计状态）
- 专属资源：skills.sh 榜单（https://skills.sh/，按安装量排的 skill 总榜）；Vercel 安全公告「skills.sh 上的恶意 skill」（https://vercel.com/kb/bulletin/security-bulletin-malicious-agent-skills-listed-on-skills-sh，已有仿冒热门 skill 名的恶意 skill，装前核对 owner/repo）；参考清单：awesome-claude-skills（ComposioHQ，https://github.com/ComposioHQ/awesome-claude-skills）、awesome-claude-code（hesreallyhim，https://github.com/hesreallyhim/awesome-claude-code）、buildwithclaude（https://github.com/davepoon/buildwithclaude）、awesome-claude-skills（travisvn，https://github.com/travisvn/awesome-claude-skills）
- 文档：https://www.skills.sh/docs（CLI：https://www.skills.sh/docs/cli）
- 网站：https://skills.sh
- 定位：补充

**网页模型** ○（拆问题 / 讨论挑刺）
- 武器 id：wp-web-model
- aliases：网页模型、网页版模型、GPT、DeepSeek、多轮讨论、挑刺
- 干什么：拆问题、多轮讨论挑刺
- 最佳用法：先开 GPT；打不开按无 VPN 处理用 DeepSeek；要登录停下请用户登录。
- 入口：浏览器打开所用网页版模型（默认用 Orca 内置浏览器或当次可用的浏览器）
- 成本：免费版可用（可能限额度，以官网为准）；付费版按各平台（以官网为准）
- 门槛：可能要登录账号；要登录就停下请用户登录，不绕过（ChatGPT 在支持的国家 / 地区未登录也能聊，单会话、不保存；DeepSeek 需手机号 / 邮箱注册，以官网为准）
- 何时选：要拆问题、多轮讨论挑刺时
- 不适用：要定方案 / 查事实（它只做讨论挑刺，结论还要当次核过）
- 配套 skill：`orca-cli`（用 Orca 内置浏览器开网页时先读）
- 专属资源：prompts.chat（原 awesome-chatgpt-prompts，https://github.com/f/prompts.chat，提示词库，ChatGPT / DeepSeek 等通用，含 MCP server）；awesome-deepseek-integration（DeepSeek 官方，https://github.com/deepseek-ai/awesome-deepseek-integration，CC0-1.0，DeepSeek 集成应用清单）；awesome-chatgpt-prompts-zh-CN（https://github.com/CHENJIAMIAN/awesome-chatgpt-prompts-zh-CN，上游提示词中文版，中文提问更顺手）
- 文档：https://help.openai.com/zh-hans-cn/articles/9125172-the-chatgpt-home-page ；https://api-docs.deepseek.com/updates/
- 网站：https://chatgpt.com/ ；https://chat.deepseek.com/
- 定位：补充

**grilling（grill-me / grilling）** ○（拆问题 / 多轮讨论挑刺）
- 武器 id：wp-grilling
- aliases：grill-me、grilling、拷问、挑刺、方案面试、多轮追问
- 干什么：拆问题 / 多轮讨论挑刺：对计划 / 设计逐层追问；每个问题附推荐答案；代码里能查到的事实让 agent 自己查
- 最佳用法：开始规划或定稿前，请用户开干净会话跑 `/grill-me`（会调用 grilling；grill-me 只能由用户显式触发，助手不自行调用）；一轮轮答到「前沿问题」清空；与网页模型可分工（它当对手，网页模型当第二意见）；装之前先问用户
- 入口：`npx skills add mattpocock/skills`（装前问用户）；或按仓库 README 用 Claude Code 插件安装（`mattpocock-skills`）；没装先问用户
- 成本：免费开源（MIT）
- 门槛：免 key；需装 skill / 插件（装前问用户）；grill-me 为用户显式触发（`disable-model-invocation: true`），要连 grilling 一起装
- 何时选：要拆问题、要把方案 / 设计拷问清楚、定稿前找漏时
- 不适用：要查事实 / 找资料（用《调研手册》/ 联网搜索）；还没有方案可拷问时
- 配套 skill：`grilling`（grill-me 的实际执行体）；`grill-with-docs`（带领域文档与决策记录）
- 专属资源：速查表 https://devhints.io/grill-me
- 文档：https://github.com/mattpocock/skills/blob/main/docs/productivity/grill-me.md
- 网站：https://www.skills.sh/mattpocock/skills/grill-me
- 定位：补充（多轮讨论挑刺候选）

**GitHub（gh 或网页）** ○（找同类项目）
- 武器 id：wp-github
- aliases：GitHub、gh、GitHub MCP、找同类项目、成熟项目、现成库、开源项目、模板仓库、GitHub（`gh` 或网页）
- 干什么：找同类成熟项目 / 库 / 模板
- 最佳用法：先 `gh search repos <词> --sort stars --limit N`（看 pushed_at、stars、license、archived）或网页 GitHub 搜索 / Topics；GitHub 找不到再看 Product Hunt / AlternativeTo / LibHunt / OpenAlternative / awesome 清单 / Show HN（见专属资源）；优先复用。
- 入口：`gh` 命令行（已装则用）/ GitHub MCP / 浏览器打开 github.com
- 成本：免费（公开仓库）
- 门槛：`gh` 与 GitHub MCP 要登录 / 授权；网页版看公开仓库不用登录
- 何时选：找同类成熟项目 / 库 / 模板时
- 配套 skill：`gh-cli`（用 `gh` 命令行时先读）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：可选件，按需装
  - 会话内搜仓库 / 读文件 / 看 issue 与 release → GitHub MCP Server（官方 MCP，MIT；https://github.com/github/github-mcp-server；要 GitHub 登录 / 授权，已接就用）
- 专属资源：Product Hunt（https://www.producthunt.com/，新品发布榜，常比 GitHub 趋势更早发现新工具）；AlternativeTo（https://alternativeto.net/，众包替代品目录，可按开源筛选）；LibHunt（https://www.libhunt.com/，按语言分站的开源库 / 替代品目录）；OpenAlternative（https://github.com/piotrkulpinski/open-source-alternatives，开源替代品清单，CC0-1.0）；awesome（https://github.com/sindresorhus/awesome，awesome 总目录）；Show HN / Hacker News（https://news.ycombinator.com/，国外一手经验与开源项目首发讨论）；OSS Insight（https://ossinsight.io/，开源项目势头 / 趋势分析）
- 文档：https://docs.github.com/en/search-github/searching-on-github ；https://cli.github.com/manual/
- 网站：https://github.com
- 定位：补充

**联网搜索（magpie 网关优先）** ○（补站外信息）
- 武器 id：wp-web-search
- aliases：联网搜索、搜索、网页搜索、站外信息、web search
- 干什么：补站外信息
- 最佳用法：有 magpie 网关（web_search / web_fetch MCP）就优先用；网关不可用或没配搜索源时，按主手册停下说明，替代用环境自带搜索（如 WebSearch）。
- 入口：当次可用的联网搜索工具（magpie 网关优先）
- 成本：按所用工具
- 门槛：magpie 免费开源（MIT）；搜索源按所用源——You.com 免费无 key（有每日上限，以官网为准）、SearXNG 自建；Tavily / Brave / Exa / Firecrawl / DeepSeek 等要各自 key（以官网为准）；要 key / 登录先停下问用户。
- 何时选：要补站外信息时
- 不适用：要整站爬取 / 批量结构化抽取 → Firecrawl；要 AI 原生语义搜索 → Exa MCP
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：可选件，按需装
  - 更多搜索渠道 → `@guotree/magpie-websearch`（社区搜索插件，支持 Perplexity / Kagi / Bocha / Jina / Linkup / Metaso / Moonshot 等渠道；https://www.npmjs.com/package/@guotree/magpie-websearch）
  - 多个搜索 API 混查 → `magpie-search-mix`（magpie 已内置 mix；https://www.npmjs.com/package/magpie-search-mix）
  - 社区插件 → magpie-community/plugins（https://github.com/magpie-community/plugins）
- 专属资源：magpie 联网搜索文档（https://github.com/yetone/magpie/blob/main/site/public/docs/zh/web-search.html，联网搜索设置与 `magpie search` 命令说明）；Jina Reader（https://github.com/jina-ai/reader，Apache-2.0；`https://r.jina.ai/<URL>` 转 LLM 友好 Markdown）；Tavily MCP（https://github.com/tavily-ai/tavily-mcp，MIT；实时搜索 / 抽取 MCP）；Brave Search MCP（https://github.com/brave/brave-search-mcp-server，MIT；Brave 官方搜索 MCP）；Perplexity MCP（https://github.com/perplexityai/modelcontextprotocol，MIT；Perplexity 官方 MCP）
- 文档：https://usemagpie.ai/docs/zh/start ；https://github.com/yetone/magpie/blob/main/site/public/docs/zh/web-search.html
- 网站：https://usemagpie.ai
- 定位：补充

**Firecrawl** ○（补站外信息·整站爬取）
- 武器 id：wp-firecrawl
- aliases：Firecrawl、firecrawl mcp、整站爬取、网页抓取
- 干什么：补站外信息：搜索、单页抓取、整站 crawl / map、结构化抽取（文档站 / 竞品资料批量取）
- 最佳用法：先 magpie web_search / web_fetch 拿线索；要成批抓整站或抽结构化数据再用 Firecrawl（firecrawl_search / scrape / crawl）；跑前估 credits，先拿小样给用户看
- 入口：MCP：https://mcp.firecrawl.dev/v2/mcp（keyless 试用 / API key / OAuth）或 `npx -y firecrawl-mcp`；REST API；firecrawl.dev 控制台
- 成本：免费层可用（额度以官网为准）；付费档按量计费（以官网为准）
- 门槛：要账号 / API key（keyless 仅试用、按 IP 限额；本地 MCP 走 `key: FIRECRAWL_API_KEY`）；免费层额度以官网为准；要 key 先停下问用户
- 何时选：要整站爬取、批量抓取或结构化抽取站外信息时
- 不适用：只要几条搜索结果 / 读一两个页面（magpie web_search / web_fetch 就够）
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：可选件，按需装
  - 官方 MCP 接入 → firecrawl-mcp-server（MIT；官方 MCP；https://github.com/firecrawl/firecrawl-mcp-server）
- 文档：https://docs.firecrawl.dev
- 网站：https://www.firecrawl.dev
- 定位：补充（站外信息·整站爬取候选）

**Exa MCP** ○（补站外信息·语义搜索）
- 武器 id：wp-exa-mcp
- aliases：Exa、Exa MCP、exa search、语义搜索
- 干什么：补站外信息：语义搜索、网页抓取 / 调研式检索（可按内容找相似页面）
- 最佳用法：有 magpie 网关时优先用 magpie 的 web_search（其搜索源可配 Exa）；没有网关或要 Exa 语义检索时单独接 Exa MCP；结果要打开原页核对
- 入口：MCP（按仓库 README 用 npx / 远端接入，如 https://mcp.exa.ai/mcp）；Exa API / 控制台（dashboard.exa.ai）
- 成本：按 Exa API 计费，免费额度与价格以官网为准
- 门槛：要 Exa API key；免费额度以官网为准；要 key 先停下问用户
- 何时选：要语义搜索、或 magpie 搜索不可用时
- 不适用：已有可用搜索网关且只是普通关键词搜索（用 magpie 就够）
- 配套 skill：—
- 文档：https://github.com/exa-labs/exa-mcp-server
- 网站：https://exa.ai
- 定位：补充（站外信息·语义搜索候选）

**记忆** ○（翻旧经验）
- 武器 id：wp-memory
- aliases：记忆、翻旧经验、以前做过、有没有做过、经验、跨 agent 记忆、历史会话
- 干什么：翻有没有做过类似的（当线索，不当事实）
- 最佳用法：当线索用；拿到结论还要当次核过才算事实。本 agent 自己的记忆不够用时（跨 agent / 跨会话），再用 magpie Memory / `magpie-sessions` / Claude-Mem，可能要账号 / key 先问用户。
- 入口：本 agent 自己的记忆系统（Claude Code auto memory：项目 memory/MEMORY.md + /memory 查看）；跨 agent 才用 magpie Memory MCP（memory_search 等）或 `magpie-sessions` skill
- 成本：本 agent 自带记忆免费；跨 agent 记忆工具按所用工具（以官网为准）
- 门槛：本 agent 自带记忆免 key；跨 agent 记忆工具可能要账号 / API key / 付费（以官网为准）；要 key / 登录先停下问用户
- 何时选：想翻有没有做过类似的时
- 不适用：要光凭记忆当事实用（只当线索）
- 配套 skill：`magpie-sessions`（跨 agent 搜各 agent 历史会话时读）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：可选件，按需装
  - 跨 agent 共享记忆 → magpie Memory MCP（memory_search / save / forget / context；跨 agent 共享；会话蒸馏窗口可配，以官网为准；https://github.com/yetone/magpie/blob/main/docs/subsystems/memory.md）
  - 跨会话自动记忆 → Claude-Mem（thedotmack/claude-mem，Apache-2.0；自动记下工作并压缩、下次注回相关上下文；本地存储；默认开用量统计（可关）；云端同步为可选付费（以官网为准）；https://github.com/thedotmack/claude-mem）
- 专属资源：Claude Code 记忆官方文档（https://code.claude.com/docs/en/memory，CLAUDE.md vs auto memory、/memory 查看与编辑、排错）；magpie Memory 子系统文档（https://github.com/yetone/magpie/blob/main/docs/subsystems/memory.md，字段 / scope / 蒸馏 / 夜间整理 / 语义搜索说明）；magpie 社区记忆插件 PowerContext（https://powercontext.oceanbase.io/zh/blog/magpie-gateway-powercontext-memory/，OceanBase 开源，推理前自动召回 + 回写）；MemorySQL（https://juejin.cn/post/7718649895083311138，@magpie-community/tools-memorysql，记忆工具与会话续接包）；Claude-Mem 文档 / 官网（https://docs.claude-mem.ai、https://cmem.ai）
- 文档：https://code.claude.com/docs/en/memory
- 网站：https://code.claude.com/docs/en/memory
- 定位：补充

## 三、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

### P01 轻问一轮（初步方案）

摘要：正式定方案前，按《调研手册》四步轻问一轮，出一版给自己找靶子的初步方案。

- **适用**：没有对口手册、要先摸清楚这活要定哪些事（主手册第 2 步）。
- **骨架（步骤 + 每步交付）**：① 整理输入：这活要定哪些事、哪些猜想 / 选型没底、手上有什么材料。② 按《调研手册》（`research-manual`）四步走一轮——小问题挑一路，牵扯多 / 定技术路线就四路并行；关键事实按「已核实 / 存疑 / 查不到」标，并写清依据来源。③ 产出三样，缺一样不算完：**初步思路**（大致怎么干）/ **待确认的问题**（有就整批编号、每题带一个推荐答案；只问要用户拍板的决策，能自己查的事实先查掉；答案依赖另一个未决问题的留到下一轮再问）/ **需要的能力清单**（这活得用到什么本事）。④ 整份标「初步、待推翻」——它是后面两段的靶子，不是结论，不许拿它直接开工。⑤ 每阶段停下汇报（结论先行：做了什么 / 给你看什么 / 选项 + 推荐 + 代价 / 下步做什么），用户拍板后再往下。交付：初步思路 + 待确认的问题（编号 + 推荐答案）+ 需要的能力清单（标「初步、待推翻」）。
- **不适用**：已经有对口手册，或方案已经定死只是执行 → 不要走本手册。

### P02 资源清单

摘要：按需要过四项（本机技能 / find-skills / GitHub / 记忆），每项落一句结论——目的不是集齐，是知道手上有什么。

- **适用**：主手册第 3 步；怕重复造轮子、想知道手上有什么。可跳、可并行、哪项不适用就不做。
- **骨架（步骤 + 每步交付）**：① **本机技能**：先看平台注入了哪些已装 SKILL（`list.mjs --search` 看简介），有没有现成能用的。② **find-skills**：查有没有可装或可借鉴的技能。③ **GitHub**（`gh` 或网页）：搜同类问题的成熟项目 / 库 / 模板，看维护活跃度、star、适配度，优先复用。④ **记忆**（可选）：翻一眼有没有做过类似的，有就当线索、不当事实。⑤ 每项落一句结论：「有用（是什么、怎么接）」「沾边（能借鉴哪块）」「没有」——没找到就如实标「没找到 / 需自建」，不算卡住，继续走（不许假装找到，也不许因为空手就停）。交付：资源清单（每项一句结论）+ 缺什么怎么补。

### P03 四路深挖定稿

摘要：把第 2 步留下的问题和资源清单交给《调研手册》四路并行深挖一轮，交叉核对后定最终方案。

- **适用**：资源清单有了、要把方案定死时（主手册第 3 步后半）。按《调研手册》走一轮是必经——即使手头已有本机实测结果 / 旧作业 / 旧资料，也要走一轮补足、拓广信息（旧资料只作补充与校验，不能替代调研）。
- **骨架（步骤 + 每步交付）**：① 输入：第 2 步待确认的问题 + 资源清单。② 按《调研手册》四路并行深挖一轮（定方案这种大问题按四路走，别只问一家）：用资源清单去证伪、补漏、砍掉不现实的。③ 交叉核对。④ 定最终方案（怎么做、先做哪步、遇到什么就停）。⑤ **汇报交四样**：最终方案——第一句先给结论 / 判断（这活按哪条路走、为什么），再展开依据与过程；每条关键选型的依据与取舍（标「已核实 / 存疑 / 查不到」）；资源清单里手上有什么、缺什么怎么补；剩下的风险与存疑点。最终方案要能回答第 2 步留下的每一个问题，回答不了的标「存疑」并说清卡在哪；关键步骤说得出用什么技能 / 项目（不是「到时候再找」）；资源清单里没找到的、缺的能力必须在汇报里如实出现。交付：资源清单 + 最终方案 + 四样汇报。
- **不适用**：问题在 P01 已经答清且不需要外部资源时，可只走轻问一轮。

---
name: writing-exp
description: 〈写作〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: writing
updated: 2026-12-30
---

# 写作 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段把候选连同门槛摆给用户挑（用户授权自主时自己选定，写明选谁、没选谁、为什么），别默认沿用上一次用过的；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 这一步它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent writing`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：查依据 / 核实事实 → 口语检查 → 口播稿衔接 → AI 味检查 → 说明文写作 / 改写）；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key` / `按所用 skill`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `dbs-speak-human`、`dbs-script-flow`、`dbs-ai-check`、`dbs-plain-writing`）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换渲染栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少模型 / 模板 / 组件等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：11 行 × 8 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 查依据 / 核实事实（第二版查证） | 口语检查 / 去书面腔 | 口播稿衔接 / 信息密度 | AI 味检查 | 说明文写作 / 改写 | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|---|---|
| 《调研手册》手册 | 写前查依据、核实事实 | ★ 第 3 步第二版查证：写前查依据、核实事实、跟网页模型讨论挑刺；读《调研手册》按它自己的手册走（门槛：无） | — | — | — | — | 按《调研手册》 | → 卡 |
| 说人话 / 口语类 skill | 口语检查、去书面腔 | — | ○ 借口语检查项自查、去书面腔——口播 / 口语稿初稿前与定稿前用；对话 / 消息类可直接交改好的全文（装了就用，如 dbs-speak-human；门槛：免 key） | — | — | — | 免费（免 key） | → 卡：dbs-speak-human |
| 说人话（MrGeDiao/shuorenhua） | 中文优先的「说人话」去 AI 味 / 口语化 skill | — | ○ 中文口语化 / 去书面腔：改掉 AI 味与套话、留作者口气，分场景（去套话 / 黑话长文把关 / 只看清单不改文件），能拿笔记起草初稿（免 key；需装 skill） | — | — | — | 免费（MIT）；免 key | → 卡：shuorenhua |
| 活人感写作（KKKKhazix/human-writing） | 中文「活人感」写作与改稿 skill（去机构腔 / 演说腔） | — | ○ 写 + 改一体：去机构腔 / 营销腔 / 演说腔 / 模型腔，覆盖知乎回答、公众号、口播、演讲稿等；非虚构先核材料、带检查脚本（免 key；需装 skill） | — | — | — | 免费（MIT）；免 key | → 卡：human-writing |
| 口播稿衔接类 skill | 查口播稿段落衔接、信息密度 | — | — | ○ 查口播逐字稿的段落衔接、信息密度、口播流畅度，定位观众可能划走的位置；默认只出检查报告，明说「帮我改 / 直接改」做标记式改稿（装了就用，如 dbs-script-flow；门槛：免 key） | — | — | 免费（免 key） | → 卡：dbs-script-flow |
| AI 味检查类 skill | 扫文案的 AI 写作特征 | — | — | — | ○ 扫文案的 AI 写作特征，定稿前查一次，默认只出检测报告；说「我想改」逐条追问、说「帮我改」才给具体改法（装了就用，如 dbs-ai-check；门槛：免 key） | — | 免费（免 key） | → 卡：dbs-ai-check |
| Humanizer-zh | 中文去 AI 腔 / 润色 skill（Humanizer 汉化版） | — | — | — | ○ 中文去 AI 腔 / 润色：按 A–F 类检查点逐处改空话、重复与模板化表达，默认交改写稿，也可只审阅给建议（免 key；需装 skill） | — | 免费（MIT）；免 key | → 卡：Humanizer-zh |
| lieflat-less-ai-tone（去AI味 v2） | 中文「先检测报告、再改写复测」的去 AI 味 skill | — | — | — | ○ 先出带指标的分级检测报告（A 机械改 / B 建议改 / C 只报告…），用户确认后按白名单改写并复测出前后对比（免 key；商业用需授权，脚本要本地 python3） | — | 免费版 CC BY-NC 4.0（非商业）；商业授权以官网为准；免 key | → 卡：lieflat-less-ai-tone |
| 说明文类 skill | 说明文写作、改写、检查 | — | — | — | — | ○ 按事实与功能顺序直接写、改写或检查说明文；内置 ASD-STE100 清晰表达原则的中文适配，分新写 / 整体改写 / 局部修改 / 检查四模式（装了就用，如 dbs-plain-writing；门槛：免 key） | 免费（免 key） | → 卡：dbs-plain-writing |
| SimpleEnglish（simple-english） | 英文大白话 / ASD-STE100 文档写作 skill | — | — | — | — | ○ 英文大白话 / 严格 STE 文档写作与改写：README、规程、报错、发布说明、API 指南；默认 Plain，点名 STE / ASD-STE100 切严格 STE（免 key；需装 skill） | 免费（MIT）；免 key | → 卡：simple-english |
| asd-ste100-skill（asd-ste100） | 英文技术文本 ASD-STE100 改写 skill（Agent 可解析文本） | — | — | — | — | ○ 英文技术文本改写：strict 管规程 / 报错 / 工具描述，STE-flavored 管 README / PR 说明；逐句标违规并改写，附确定性 linter（免 key；需装 skill） | 免费（MIT）；免 key | → 卡：asd-ste100 |

- 选型（查依据 / 核实事实（第二版查证））：第 3 步第二版要写前查依据、核实事实、跟网页模型讨论挑刺 → 读《调研手册》武器库 `research-manual-exp`（查 `list.mjs --weapons "<任务>" --parent research-manual`）；写第一版不用它。
- 选型（口语检查 / 去书面腔）：口播 / 口语稿初稿前与定稿前借口语检查项自查、去书面腔 → 对话 / 消息类文字要直接交改好的全文、或只借 dbs 的口语检查项 → 说人话 / 口语类 skill（装了就用，如 `dbs-speak-human`；用于口播稿只借检查项，改写按主手册）；中文稿去套话 / 去书面腔、保留个人口气 → 说人话（`shuorenhua`）；要结合材料从头写或改成「具体的人在说话」的活人感、去机构腔 / 演说腔 / 模型腔 → 活人感写作（`human-writing`）；`shuorenhua` 与 `human-writing` 功能重叠（都能补口播稿类文字），二选一即可。
- 选型（口播稿衔接 / 信息密度）：要查口播逐字稿的段落衔接、信息密度、口播流畅度 → 口播稿衔接类 skill（装了就用，如 `dbs-script-flow`；默认只出检查报告，明说「帮我改 / 直接改」做标记式改稿，整稿重写仍按主手册）；本列暂无其他达标候选。
- 选型（AI 味检查）：定稿前查文案的 AI 写作特征 → 只诊断 / 要报告 → AI 味检查类 skill（装了就用，如 `dbs-ai-check`；默认只出报告，说「我想改」逐条追问、说「帮我改」才给具体改法）或 lieflat-less-ai-tone（先出带指标的分级报告，确认后按白名单改写并复测；商业用途先核授权）；报告后要直接润色中文 → Humanizer-zh（改写为主、非检测器，也可只审阅给建议）。
- 选型（说明文写作 / 改写）：中文说明文写作 / 改写 / 检查 → 说明文类 skill（装了就用，如 `dbs-plain-writing`）；英文大白话文档 → SimpleEnglish（默认 Plain，点名 STE / ASD-STE100 切严格 STE）；英文规程 / 报错 / 工具描述 / 系统提示等要严格消歧、给 Agent 解析 → asd-ste100-skill（strict 与 STE-flavored 两档，附 linter）。
- 这些「装了就用」的 skill 按场景 `list.mjs --search` 找（改口语搜「说人话 / 口语 / 活人感 / 去书面腔」、衔接搜「段落衔接 / 口播稿 逻辑」、AI 味搜「AI味 文案 / 写作痕迹 / humanizer / 去AI腔」、说明文搜「plain-writing / 说明文 / SimpleEnglish / STE」）；命中就这一轮读它 SKILL.md、自己挑着用；搜不到按主手册做。

**备选（不进武器表，按需取）**

- 降级第二版（自写的第二个策略方向）：网页模型那一路全不通、用户也解决不了时的降级——标注与局限按主手册第 3 步；先问用户。

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

**核对 / 参考**
- 环境自带浏览器：打开网页模型、点开原始来源核对——先复用已开窗口 / 标签，不另起外挂；见 `references/现场找工具.md`
- 记忆（本 agent 自己的记忆系统）：文学等写法变体（细节层）——欲望-障碍-代价-转变、场景、对白潜台词、起承转合；文学类写作先翻本 agent 的记忆，有则读、没有按主手册做
- humanizer / unslop：blader/humanizer（https://github.com/blader/humanizer）是英文原版去 AI 腔 skill，也是 Humanizer-zh 的上游，英文稿去 AI 腔用它（不单独成行）；中文稿去 AI 腔 / 润色走「AI 味检查」列的 Humanizer-zh、lieflat-less-ai-tone 等（见各自卡）；unslop 偏界面文案去 AI 味的方向，不作为本手册的中文写作工具

**各工具配套（一工具一卡）**

**《调研手册》手册** ○（手册型武器）
- 干什么：第 3 步第二版：写前查依据、核实事实、跟网页模型讨论挑刺
- 什么时候用：第 3 步要查证、写第二版时
- 入口：读《调研手册》手册 + 武器库 `research-manual-exp`，查 `list.mjs --weapons "<任务>" --parent research-manual`
- 门槛：按那本手册各工具的门槛

**说人话 / 口语类 skill** ○（独立大 SKILL·口语检查 / 去书面腔）
- 武器 id：speak-human-skill
- aliases：说人话、口语类 skill、改口语、去书面腔、dbs-speak-human
- 干什么：借口语检查项自查、去书面腔；对话 / 消息类文字（微信、群聊开场、顾客回复、私信、Agent 回复）可直接交改好的全文 + 改动说明（装了就用，如 dbs-speak-human）
- 最佳用法：对话 / 消息类文字可直接交改好的全文与改动说明；用于口播稿时只借它的口语检查项（清单见 references/checklist.md）自查，改写仍按主手册。
- 入口：当次环境里已装的口语类 skill 的 SKILL.md（如 `dbs-speak-human`）；没装先问用户，`list.mjs --search` 可找
- 成本：免费（免 key）
- 门槛：以 dbs-speak-human 为例：免费、免 key、免登录；`npx -y skills add dontbesilent2025/dbskill -g --all` 或 Claude Code 插件市集安装（以仓库 README 为准）；许可为非开源《dbskill 版权与使用条款》（All Rights Reserved）：可安装、自用、给客户交付产出，不得转载再分发 / 打包进合集 / 公发修改版，细则以仓库 LICENSE 为准
- 何时选：口播 / 口语稿初稿前与定稿前要自查口语、去书面腔时；微信 / 私信 / 顾客回复这类对话消息要改得说人话时
- 不适用：短视频口播稿、公众号长文、产品说明文（SKILL 明确不处理）；改内容结构 / 策略 / 事实
- 配套 skill：dbs-speak-human（dbskill 同仓，装了就用，先读它的 SKILL.md）；同仓按文字类型分工：dbs-ai-check（长文 / 短视频文稿查 AI 味）、dbs-plain-writing（产品 / 功能说明文）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：同仓 `/dbs` 调度台（按最终结果选 skill 与顺序，文字类型选错时由它分流，https://github.com/dontbesilent2025/dbskill/tree/main/skills/dbs）、`dbs-update`（更新 dbskill 到最新版并保留存档）、`dbs-ai-check`（同仓 AI 味检测报告，只诊断，与说人话互补）、`dbs-plain-writing`（同仓说明文写作，说明文类文字用它）；社区替代（补口播稿类中文去 AI 味 / 口语化，见本表「说人话（MrGeDiao/shuorenhua）」「活人感写作（KKKKhazix/human-writing）」行）
- 专属资源：说人话检查清单 `references/checklist.md`（口语检查项 + 评价词词表，SKILL 第二步按它逐项处理，https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-speak-human/references/checklist.md）、官方新手入门 `docs/新手入门.md`（安装、`/dbs` 用法、Skill 全目录、输入示例与边界）
- 文档：SKILL.md https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-speak-human/SKILL.md ；清单 https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-speak-human/references/checklist.md ；官方手册 https://github.com/dontbesilent2025/dbskill/blob/main/docs/%E6%96%B0%E6%89%8B%E5%85%A5%E9%97%A8.md
- 网站：https://dontbesilent2025.github.io/dbskill/（GitHub Pages）；https://skills.sh/b/dontbesilent2025/dbskill（skills.sh 整仓安装量页）
- 定位：补充（独立大 SKILL·装了就用）

**说人话（MrGeDiao/shuorenhua）** ○（独立大 SKILL·中文口语化 / 去书面腔）
- 武器 id：shuorenhua
- aliases：说人话、shuorenhua、口语化、去书面腔、去套话、去宣传腔
- 干什么：改掉稿子里的 AI 味和套话、留下作者口气；分场景（去套话、黑话长文把关、只看清单不改文件），能拿几条笔记起草初稿；用户明说「别吹 / 去掉营销味」才顺带降夸饰；中英文稿都改。
- 最佳用法：口播 / 口语稿初稿前与定稿前当作「说人话」改写线：先改词句和套话，保事实与作者口气；没装 agent 时把精简版和原文一起贴给模型；只看意见就加「不改文件」。
- 入口：https://github.com/MrGeDiao/shuorenhua ；`npx skills add MrGeDiao/shuorenhua`
- 成本：免费（MIT）
- 门槛：免 key、免登录；需装 skill（或手动贴 dist/shuorenhua-mini.md 精简版）
- 何时选：中文稿要去书面腔 / 去套话、想保留个人口气的口语化改写时；dbs-speak-human 不覆盖的口播稿类文字
- 不适用：技术 / 产品说明文（走 dbs-plain-writing 或英文 SimpleEnglish）；改事实或内容结构
- 配套 skill：shuorenhua（先读 skills/shuorenhua/SKILL.md）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：dist/shuorenhua-mini.md 精简版；evals 评估结果；release 页示例
- 专属资源：CHANGELOG.md；docs / evals 目录；awesome-social-media-skills 收录页
- 文档：https://github.com/MrGeDiao/shuorenhua/blob/main/README.md
- 网站：https://github.com/MrGeDiao/shuorenhua
- 定位：补充（独立大 SKILL·候选）

**活人感写作（KKKKhazix/human-writing）** ○（独立大 SKILL·活人感写作与改稿）
- 武器 id：human-writing
- aliases：human-writing、活人感写作、活人感、去机构腔、去演说腔、去AI味
- 干什么：中文写作与改稿：让成稿像一个具体的人在说话，去掉机构腔、营销腔、演说腔和模型腔；覆盖知乎回答、公众号、博客、评论、人物故事、口播和演讲稿等；非虚构先核材料够不够，带检查脚本查硬规则。
- 最佳用法：口播稿 / 口语稿在初稿或定稿前用它把腔调改成人话；给材料（经历、事实、数字、原话）再让它写，材料不够会追问或缩短，不靠重复凑字数。
- 入口：https://github.com/KKKKhazix/human-writing ；Claude Code：`/plugin marketplace add KKKKhazix/human-writing` 后 `/plugin install human-writing@human-writing`
- 成本：免费（MIT）
- 门槛：免 key、免登录；需装 skill
- 何时选：中文口播 / 文章 / 长帖要去机构腔、演说腔、模型腔，或要按「活人感」从头写时
- 不适用：公文、合同、技术文档等格式化文体，代码，翻译，列表式短回复（SKILL 明确排除）；技术说明文走 dbs-plain-writing
- 配套 skill：human-writing（先读 human-writing/SKILL.md）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：仓库 scripts 检查脚本；references 参考文件；agents 配置
- 专属资源：CHANGELOG.md；tests 目录；README 写作流程说明
- 文档：https://github.com/KKKKhazix/human-writing/blob/main/human-writing/SKILL.md
- 网站：https://github.com/KKKKhazix/human-writing
- 定位：补充（独立大 SKILL·候选）

**口播稿衔接类 skill** ○（独立大 SKILL·口播稿衔接诊断）
- 武器 id：script-flow-skill
- aliases：口播稿衔接、段落衔接、信息密度、口播流畅度、dbs-script-flow
- 干什么：查口播逐字稿段落衔接、信息密度、口播流畅度并定位观众可能划走的位置；输出段落结构表 + 按高 / 中 / 低风险排列的问题清单（附原文与修复句）+ 三项总结
- 最佳用法：默认只出检查报告；用户明说「帮我改 / 直接改」时做标记式改稿（保留原文），整稿重写仍按主手册。
- 入口：当次环境里已装的口播稿衔接类 skill 的 SKILL.md（如 `dbs-script-flow`）；没装先问用户，`list.mjs --search` 可找
- 成本：免费（免 key）
- 门槛：免费、免 key、免登录；`npx -y skills add dontbesilent2025/dbskill -g --all` 或 Claude Code 插件市集安装（以仓库 README 为准）；许可为非开源《dbskill 版权与使用条款》（All Rights Reserved）：可安装、自用、给客户交付产出，不得转载再分发，细则以仓库 LICENSE 为准
- 何时选：要查口播稿段落衔接 / 信息密度 / 口播流畅度时
- 不适用：论点 / 案例 / 数据的改动、替换原文的新版本、整体流量判断
- 配套 skill：dbs-script-flow（dbskill 同仓，装了就用，先读它的 SKILL.md）；可串 dbs-ai-check（定稿前查 AI 味）、dbs-resonate（找稿子哪里没打动目标受众）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：同仓 `/dbs` 调度台（按最终结果调度 skill 与顺序，https://github.com/dontbesilent2025/dbskill/tree/main/skills/dbs）、`dbs-update`（更新 dbskill 并保留存档）、`dbs-ai-check`（改完再查 AI 写作特征，只诊断）、`dbs-resonate`（找出写好的稿子哪里没打动目标受众，给出删改建议；相邻功能，不是衔接检查）
- 专属资源：官方新手入门 `docs/新手入门.md`（安装、用法与 Skill 全目录）
- 文档：SKILL.md https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-script-flow/SKILL.md ；官方手册 https://github.com/dontbesilent2025/dbskill/blob/main/docs/%E6%96%B0%E6%89%8B%E5%85%A5%E9%97%A8.md
- 网站：https://dontbesilent2025.github.io/dbskill/（GitHub Pages）；https://skills.sh/b/dontbesilent2025/dbskill（skills.sh 整仓安装量页）
- 定位：补充（独立大 SKILL·装了就用）

**AI 味检查类 skill** ○（独立大 SKILL·AI 味检查）
- 武器 id：ai-check-skill
- aliases：AI 味检查、AI味、去AI味、写作痕迹、dbs-ai-check
- 干什么：扫文案的 AI 写作特征，默认只诊断不改写（装了就用，如 dbs-ai-check）
- 最佳用法：定稿前查一次，默认只出检测报告（按文本顺序逐处引用原文）；用户说「我想改」后按严重度逐条追问写法背后的意图并给修改方向（不改写），明确说「帮我改」才给具体改法；整稿改写仍按主手册
- 入口：当次环境里已装的 AI 味检查类 skill 的 SKILL.md（如 `dbs-ai-check`）；没装先问用户，`list.mjs --search` 可找
- 成本：免费（免 key）
- 门槛：免费、免 key、免登录；`npx -y skills add dontbesilent2025/dbskill -g --all` 或 Claude Code 插件市集安装（以仓库 README 为准）；许可为非开源《dbskill 版权与使用条款》（All Rights Reserved）：可安装、自用、给客户交付产出，不得转载再分发，细则以仓库 LICENSE 为准
- 何时选：定稿前查 AI 味时
- 不适用：未经追问的直接改写、让文字伪装成人写的改写（SKILL 不交出）；整稿改写按主手册
- 配套 skill：dbs-ai-check（dbskill 同仓，装了就用，先读它的 SKILL.md）；同仓可串 dbs-plain-writing（写说明文后查 AI 味）、dbs-content-risk-check（发布前查平台违规）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：同仓 `/dbs` 调度台（按最终结果调度 skill 与顺序，https://github.com/dontbesilent2025/dbskill/tree/main/skills/dbs）、`dbs-update`（更新 dbskill 并保留存档）、`dbs-plain-writing`（先写后查：写完说明文用 dbs-ai-check 检查 AI 味）、`dbs-content-risk-check`（发布前逐句检查平台审核风险）；社区改写线：见本表「Humanizer-zh」（检测报告后要直接润色中文时用，改写为主）「lieflat-less-ai-tone（去AI味 v2）」（带指标的分级报告 + 改写复测）行；英文原版上游 `blader/humanizer`（英文稿去 AI 腔，https://github.com/blader/humanizer）
- 专属资源：官方新手入门 `docs/新手入门.md`（安装、用法与 Skill 全目录）
- 文档：SKILL.md https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-ai-check/SKILL.md ；官方手册 https://github.com/dontbesilent2025/dbskill/blob/main/docs/%E6%96%B0%E6%89%8B%E5%85%A5%E9%97%A8.md
- 网站：https://dontbesilent2025.github.io/dbskill/（GitHub Pages）；https://skills.sh/b/dontbesilent2025/dbskill（skills.sh 整仓安装量页）
- 定位：补充（独立大 SKILL·装了就用）

**Humanizer-zh** ○（独立大 SKILL·中文去 AI 腔 / 润色）
- 武器 id：humanizer-zh
- aliases：Humanizer-zh、humanizer-zh、中文去AI味、去AI味润色、去AI腔
- 干什么：编辑中文文章、评论和文档里的空话、重复及模板化表达，让文字更自然，同时保留事实、确定程度和作者声音；按 A–F 类检查点逐处改，默认输出改写稿，也可只审阅给建议。
- 最佳用法：定稿前作中文去 AI 腔 / 润色：可接在 dbs-ai-check 的检测报告之后改稿；要求保留事实、数字与作者口吻；有作者样本一并提供；只想看意见就明说「给建议，不修改文件」。
- 入口：https://github.com/op7418/Humanizer-zh ；`npx skills add https://github.com/op7418/Humanizer-zh.git`，或克隆 / 复制到技能目录后用 `/humanizer-zh`
- 成本：免费（MIT）
- 门槛：免 key、免登录；需装 skill（`npx skills add` 或放到技能目录）
- 何时选：中文稿要去 AI 腔 / 去模板化表达、定稿前润色时；dbs-ai-check 给出问题后想直接改时
- 不适用：判断作者身份、保证通过 AI 检测器；改事实 / 数字 / 立场（SKILL 明令保留）；想「伪装成人写」的改写
- 配套 skill：Humanizer-zh（`humanizer-zh`，先读其 SKILL.md）；上游 blader/humanizer（英文）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：作者样本（原文 / 改稿）作口吻参照；dbs-ai-check 作前置诊断报告
- 专属资源：CHANGELOG.md 更新记录；tests 目录示例；上游 blader/humanizer；阿里云开发者社区的去 AI 味写作 skill 介绍文
- 文档：https://github.com/op7418/Humanizer-zh/blob/main/SKILL.md
- 网站：https://github.com/op7418/Humanizer-zh ；https://skills.sh/b/op7418/Humanizer-zh
- 定位：补充（独立大 SKILL·候选）

**lieflat-less-ai-tone（去AI味 v2）** ○（独立大 SKILL·带指标的 AI 味检测 + 改写复测）
- 武器 id：lieflat-less-ai-tone
- aliases：lieflat、less-ai-tone、lieflat-less-ai-tone、去AI味v2、去AI味
- 干什么：三层去 AI 味：脚本检测出分级报告（A 机械改 / B 建议改 / C 只报告 / X 已否决 / F 指纹）+ 语义层判读，先交改前报告（指标、研究参照、原文例句与改法）；用户回复「按建议改」后按白名单改写并复测，产出前后对比报告。
- 最佳用法：定稿前当作「带指标的 AI 味体检」：先看报告再决定改不改；要本地 python3 跑 `scripts/detect.py`；商业写作 / 客户交付 / 产品集成前先在官网核对授权。
- 入口：https://github.com/larashero3-dotcom/lieflat-less-ai-tone ；官网 https://lieflat.work/skills/less-ai-tone/
- 成本：免费版 CC BY-NC 4.0（非商业）；商业授权需在官网购买，价格以官网为准
- 门槛：免 key、免登录；商业用途需授权；脚本检测要本地 python3
- 何时选：想要可量化、可复测的中文 AI 味检测报告（不是凭感觉改稿）时；长文定稿前
- 不适用：未取授权的商业交付 / 产品集成直接用免费版；替作者编造事实或改立场；没有 python 环境时检测脚本不可用
- 配套 skill：lieflat-less-ai-tone（先读 SKILL.md 与 DETECT.md）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方商业授权（lieflat.work）；`scripts/detect.py` 脚本检测；references 语义判据
- 专属资源：RESEARCH.md 规则来源研究；examples 示例；官网授权页
- 文档：https://github.com/larashero3-dotcom/lieflat-less-ai-tone/blob/main/SKILL.md
- 网站：https://lieflat.work/skills/less-ai-tone/
- 定位：补充（独立大 SKILL·候选）

**说明文类 skill** ○（独立大 SKILL·说明文写作）
- 武器 id：plain-writing-skill
- aliases：说明文、说明文写作、说明文改写、plain writing、dbs-plain-writing
- 干什么：按事实与功能顺序直接写、改写或检查说明文；内置 ASD-STE100 清晰表达原则（中文为原则适配，非官方符合性认证）；分新写 / 整体改写 / 局部修改（只改指定一处，不越界）/ 检查（只给原句 + 问题 + 建议改法，不重写）四模式；不加营销钩子、痛点渲染和抽象包装（装了就用，如 dbs-plain-writing）
- 最佳用法：说明文写作 / 改写 / 检查时用；新写、整体改写、局部修改、检查按需选对应模式。
- 入口：当次环境里已装的说明文类 skill 的 SKILL.md（如 `dbs-plain-writing`）；没装先问用户，`list.mjs --search` 可找
- 成本：免费（免 key）
- 门槛：免费、免 key、免登录；`npx -y skills add dontbesilent2025/dbskill -g --all` 或 Claude Code 插件市集安装（以仓库 README 为准）；许可为非开源《dbskill 版权与使用条款》（All Rights Reserved）：可安装、自用、给客户交付产出，不得转载再分发，细则以仓库 LICENSE 为准
- 何时选：说明文写作 / 改写 / 检查时（中文说明文、产品 / 功能说明文）
- 不适用：不是说明文类写作（口播 / 脚本走主手册与口语 / 衔接类 skill）；只要求排版 / 格式转换 / 删行末句号时只执行指定操作、不启动措辞改写；ASD-STE100 官方英文符合性检查不在能力内（资料不全时会说明未核查范围）
- 配套 skill：dbs-plain-writing（dbskill 同仓，装了就用，先读它的 SKILL.md 与 references/standard-and-scope.md）；同仓可串 dbs-ai-check（写完检查 AI 味）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：同仓 `/dbs` 调度台（按最终结果调度 skill 与顺序，https://github.com/dontbesilent2025/dbskill/tree/main/skills/dbs）、`dbs-update`（更新 dbskill 并保留存档）、`dbs-ai-check`（写完说明文后查 AI 写作特征，只诊断）；英文文档线：见本表「SimpleEnglish（simple-english）」「asd-ste100-skill（asd-ste100）」行
- 专属资源：`references/standard-and-scope.md`（SKILL 自带的标准依据与检查边界，中文适配说明，https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-plain-writing/references/standard-and-scope.md）、ASD-STE100 官方站（原则来源，Simplified Technical English 标准，https://asd-ste100.org/）、官方新手入门 `docs/新手入门.md`（安装、用法与 Skill 全目录）；小众中文 STE 参考：dualface/ste-zh（按 STE 原则用中文汇报，需显式激活 `/ste`，https://github.com/dualface/ste-zh）、lemonhall/asd-ste100-skill-zh（受控中文技术写作 + linter，https://github.com/lemonhall/asd-ste100-skill-zh）
- 文档：SKILL.md https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-plain-writing/SKILL.md ；标准依据 https://github.com/dontbesilent2025/dbskill/blob/main/skills/dbs-plain-writing/references/standard-and-scope.md ；官方手册 https://github.com/dontbesilent2025/dbskill/blob/main/docs/%E6%96%B0%E6%89%8B%E5%85%A5%E9%97%A8.md
- 网站：https://dontbesilent2025.github.io/dbskill/（GitHub Pages）；https://skills.sh/b/dontbesilent2025/dbskill（skills.sh 整仓安装量页）
- 定位：补充（独立大 SKILL·装了就用）

**SimpleEnglish（simple-english）** ○（独立大 SKILL·英文大白话 / STE 文档）
- 武器 id：simple-english
- aliases：SimpleEnglish、simple-english、plain English、ASD-STE100、STE、简化技术英语
- 干什么：让模型用大白话写或改写英文文档：完整句、主动语态、简单时态、一词一义、条件先说，去填充词 / 破折号 / 模糊职责词；默认 Plain 模式，点名 STE 时切严格 STE；保留事实、数字、条件和确定程度。
- 最佳用法：英文 README、runbook、规程、报错、发布说明、API 指南的写作或改写；要严格合规时在请求里点名 STE / ASD-STE100；需要输出风格与写作检查时用 Claude Code 插件装。
- 入口：https://github.com/AminBlg/SimpleEnglish ；`npx skills add AminBlg/SimpleEnglish`（或 Claude Code 插件）
- 成本：免费（MIT）
- 门槛：免 key、免登录；需装 skill
- 何时选：英文说明文 / 文档要写得让非母语读者一次读懂、去 AI 腔时
- 不适用：中文说明文（用 dbs-plain-writing）；创意文案 / 营销稿件；声称官方 STE 认证（它按原则写，非官方词典认证）
- 配套 skill：simple-english（先读 skills/simple-english/SKILL.md）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Claude Code 插件（含 output style 与写作检查）；evals 回归结果；examples/before-after.md
- 专属资源：CHANGELOG.md；examples；evals；output-styles
- 文档：https://github.com/AminBlg/SimpleEnglish/blob/main/skills/simple-english/SKILL.md
- 网站：https://github.com/AminBlg/SimpleEnglish
- 定位：补充（独立大 SKILL·候选）

**asd-ste100-skill（asd-ste100）** ○（独立大 SKILL·英文技术文本 STE 改写）
- 武器 id：asd-ste100
- aliases：asd-ste100、asd-ste100-skill、Simplified Technical English、STE100、plain-language rewrite
- 干什么：把含糊、密集的英文改写成 ASD-STE100 风格：strict 管规程 / 报错 / 工具描述，STE-flavored 管 README / PR 说明和解释性文字；逐句标出违规（模糊词、复杂时态、被动、多指令句、过长句、营销形容词等）并改写，保留事实与条件；附确定性 linter 查结构问题。
- 最佳用法：英文工具描述、报错信息、系统提示、状态报告要「Agent 读不错」时用；要严格模式就点名 strict / STE；要依据就让它输出 before/after 规则表。
- 入口：https://github.com/danyuchn/asd-ste100-skill ；`npx skills add danyuchn/asd-ste100-skill`
- 成本：免费（MIT）
- 门槛：免 key、免登录；需装 skill；linter 要本地 python
- 何时选：英文技术文档 / 报错 / 工具描述 / 系统提示要消除歧义，或读起来密、虚、难解析时
- 不适用：创意文案、营销稿（SKILL 明确排除）；中文说明文（用 dbs-plain-writing）；声称官方 STE 认证（不含官方完整词典）
- 配套 skill：asd-ste100（先读 SKILL.md）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：`scripts/ste-lint.py` 确定性 linter；`references/writing-rules.md` 规则依据；`examples/before-after.md`
- 专属资源：examples 示例；references 规则与引用；README 的局限说明
- 文档：https://github.com/danyuchn/asd-ste100-skill/blob/master/SKILL.md
- 网站：https://github.com/danyuchn/asd-ste100-skill
- 定位：补充（独立大 SKILL·候选）

## 三、预设（只作候选：查到告知用户「有可选预设，要不要用」，用户选了才参考，不直接套用）

### P01 信息流口播

摘要：投信息流的口播 / 短视频口播稿。

- **适用**：信息流投放的口播短稿（15 / 30 / 60 秒）。
- **骨架（步骤 + 每步交付）**：篇幅 15 / 30 / 60 秒；开头前 3 秒一个具体钩子；正文一个核心主张，把必须写的硬事实挑着织进同一段（不按参数表依次报完、卖点不堆三四个）；收尾一个动作（按题面与事实来，没让卖货、没给购买信息就不自己加购买引导）。
- **注意**：卖点要有可见证据；别铺垫太多、场景堆砌、模板收尾。
- **不适用**：品牌向或要靠画面讲故事的片 → P02 / P03。

### P02 品牌口播

摘要：品牌向口播稿。

- **适用**：品牌 / 态度向口播（15 / 30 / 60 秒）。
- **骨架（步骤 + 每步交付）**：篇幅 15 / 30 / 60 秒；开头品牌主张 / 态度切入；正文一个核心主张；收尾一句主张。
- **注意**：不堆口号、不用四字词无实物。

### P03 TVC

摘要：TVC 旁白。

- **适用**：TVC 旁白稿（15 / 30 / 60 秒）。
- **骨架（步骤 + 每步交付）**：篇幅 15 / 30 / 60 秒；开头让画面说话，文案不替画面讲故事；收尾品牌主张一句。
- **不适用**：要靠文案承载大量信息的 → P01 / P04。

### P04 宣传片

摘要：宣传片文案。

- **适用**：企业 / 项目宣传片（60 秒–5 分）。
- **骨架（步骤 + 每步交付）**：开头文体定气象；正文围绕核心主张展开；收尾呼应开头。
- **注意**：不是每句都在用力；四字词要有实物。

### P05 电商详情

摘要：电商详情页文案。

- **适用**：按屏排版的电商详情页。
- **骨架（步骤 + 每步交付）**：按屏组织，一屏一个主张；开头可核对（规格 / 参数 / 事实）；收尾行动或保障。
- **注意**：不用形容词代证据；不编参数与认证。

### P06 社媒帖

摘要：公众号推文 / 小红书笔记 / 朋友圈等社媒帖。

- **适用**：按平台写的社媒文字。
- **骨架（步骤 + 每步交付）**：篇幅按平台；第一行决定是否展开（第一行要有信息）；正文一个核心主张；收尾互动动作。
- **注意**：结尾要留下一句。

### P07 文学

摘要：散文 / 诗 / 小说等文学类写作。

- **适用**：虚构 / 文学体裁。
- **骨架（步骤 + 每步交付）**：按体裁定篇幅；开头人物 / 场景切入；正文靠场景、对白潜台词、起承转合推进；收尾收在变化。
- **注意**：情绪不靠旁白解释、不段段金句。
- **适配规则**：写法变体翻本 agent 的记忆（有则读、没有按主手册做）。

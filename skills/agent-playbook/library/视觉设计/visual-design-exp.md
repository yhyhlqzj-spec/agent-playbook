---
name: visual-design-exp
description: 〈视觉设计〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: visual-design
updated: 2026-12-30
---

# 视觉设计 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段把候选连同门槛摆给用户挑（用户授权自主时自己选定，写明选谁、没选谁、为什么），别默认沿用上一次用过的；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 该功能下它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent visual-design`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。
> **一类活只选一个主导 SKILL**，别几个同时抢方向。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：新 UI / 重塑既有界面 → 成套落地页 → 可编辑 PPTX → HTML 演示 → 静态海报 / 视觉图 → 主稿定形后的审查 / 打磨 / 去 AI 味 → 高保真原型 / 可视化（换线先问用户））；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `frontend-design`、`pptx` 等设计 SKILL）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换渲染栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少模型 / 模板 / 组件等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：16 行 × 10 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 新 UI / 重塑既有界面 | 成套公司官网 / 产品 / 店铺落地页（含真实浏览器检查门） | 可编辑 PPTX（.pptx） | HTML 演示 / 幻灯片 | 静态海报 / 视觉图（.png / .pdf） | 主稿定形后的审查 / 打磨 / 去 AI 味 | 高保真原型 / 可视化（换线先问用户） | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|---|---|---|---|
| frontend-design | 轻量审美指引：方向、字体、布局、避免模板感 | ○ 方向、字体、布局、避免模板感（含反 AI 模板感清单）；多数新 UI 的主导 SKILL（免 key；需装对应 skill） | — | — | — | — | — | — | 免 key；需装对应 skill | → 卡：frontend-design 等 5 个 |
| ui-ux-pro-max | UI/UX 设计系统检索：按产品类型出风格 / 配色 / 字体 / 版式清单 | ○ 按产品类型 / 行业检索推荐页面版式结构、UI 风格、配色、字体搭配、反模式与交付前核对清单（免 key；需装 CLI 或插件；Basic 免费、Premium 以官网为准） | — | — | — | — | — | — | 免 key；Basic 免费；Premium 以官网为准；需装 CLI 或插件 | → 卡：ui-ux-pro-max |
| emilkowalski/skills | 给设计师 / 工程师的 UI 决策 skill 集（动效、交互与设计细节） | ○ UI 动效、交互与设计细节决策参考（基于 Vercel / Linear 工程经验）；作主导 SKILL 的参考（免 key；需装对应 skill） | — | — | — | — | — | — | 免费开源（MIT）；免 key；需装对应 skill | → 卡：emilkowalski/skills |
| design-taste-frontend | 成套公司官网 / 产品 / 店铺落地页打法 + 真实浏览器检查门 | — | ○ 成套打法 + 真实浏览器检查门（需装对应 skill；要 Node 22+（以官网为准）与 Chrome/Edge/Chromium） | — | — | — | — | — | 需装对应 skill；要 Node 22+（以官网为准）与 Chrome/Edge/Chromium | → 卡：design-taste-frontend 等 2 个 |
| hallmark | 反 AI 味的落地页设计 skill：按主题出整页 + 真实浏览器 sloplint 检查 | — | ○ 成套页面设计：按页面任务选主题 + 真实浏览器 sloplint 多宽度查 AI 味（/hallmark audit、/hallmark redesign）；与 design-taste-frontend 二选一（免 key；需 Node 18+（以官网为准）；浏览器检查另需 puppeteer-core 与 Chrome） | — | — | — | — | — | 免费开源（MIT）；免 key；需 Node 18+（以官网为准）；浏览器检查需 puppeteer-core 与 Chrome | → 卡：hallmark |
| pptx | 创建 / 编辑 / 读取可编辑 PPTX（.pptx），按它里面的脚本来做（含校验） | — | — | ○ 按它里面的脚本来做（含校验；免 key；需装对应 skill；读 / 改 / 校验要 Python，生成走 Node） | — | — | — | — | 免 key；需装对应 skill；脚本要 Python（python-pptx），生成走 Node（pptxgenjs），转 PDF / 缩略图要 LibreOffice | → 卡：pptx 等 2 个 |
| guizang-ppt-skill | 高审美 HTML 演示（单文件 HTML 横向翻页 PPT） | — | — | ○ 图片版 .pptx：出 HTML → 无头浏览器逐页截图 → python-pptx 打包（每页整幅图 + 可编辑演讲者备注；正文不能在 PowerPoint 里改字；走法看预设 P01）（免 key；需装对应 skill） | ○ 单文件 HTML 横向翻页 PPT（免 key；需装对应 skill） | — | — | — | 免费（AGPL-3.0）；免 key；需装对应 skill | → 卡：guizang-ppt-skill 等 4 个 |
| dashi-ppt-skill | 网页可编辑 PPT：浏览器里改版式，一键导出可编辑 PPTX / PDF / HTML | — | — | ○ 浏览器编辑控制台（改字 / 换图 / 调版式 / 配色）→ 一键导出可编辑 PPTX（文字保持可编辑）/ PDF / HTML（免 key；需 Node 20+（以官网为准）；导出要 Chrome / Chromium / Edge；AGPL-3.0） | — | — | — | — | 免费开源（AGPL-3.0）；免 key；需 Node 20+（以官网为准）；导出要 Chrome / Chromium / Edge | → 卡：dashi-ppt-skill |
| canvas-design | 按设计哲学排的静态视觉作品（.png / .pdf）；不是 AI 生图 | — | — | — | — | ○ 按设计哲学排；不是 AI 生图（免 key；需装对应 skill） | — | — | 免 key；需装对应 skill | → 卡：canvas-design 等 2 个 |
| guizang-social-card-skill | 小红书图文 / 公众号封面：单文件 HTML 出图，一套 Editorial × Swiss 风格 | — | — | — | — | ○ 小红书 3:4 组图 + 公众号 21:9 / 1:1 封面；单文件 HTML → PNG（免 key；需装对应 skill；出 PNG 要浏览器截图；AGPL-3.0） | — | — | 免费（AGPL-3.0）；免 key；需装对应 skill；出 PNG 要浏览器截图 | → 卡：guizang-social-card-skill |
| kami | 给 agent 的纸张版式规则 + 模板：出 PDF / PNG / 可编辑 PowerPoint | — | — | — | — | ○ 纸面版式成品：版式规则 + 模板 → PDF / PNG / 可编辑 PowerPoint（简历 / 一页纸 / 研报 / slides / 推荐信 / 社交卡等，模板数以官网为准）（免 key；需装对应 skill） | — | — | 免费开源（MIT）；免 key；需装对应 skill | → 卡：kami |
| impeccable | 主稿定形后的收尾 / 打磨 / 去 AI 味：较全的界面工艺、审查与打磨 | — | — | — | — | — | ○ 较全工艺：critique / audit / polish；不与主导 SKILL 同时抢方向（免 key；需装对应 skill） | — | 免费开源（Apache-2.0）；免 key；需装对应 skill | → 卡：impeccable |
| apple-design-skill | 按 Apple 人机界面指南（HIG）审查并改进 UI 的 skill | — | — | — | — | — | ○ 按 Apple HIG 审 / 改 UI（Flutter / React Native / Tauri / Electron / SwiftUI / UIKit / AppKit）；主稿定形后用，不与主导 SKILL 抢方向（免 key；需装对应 skill） | — | 免费开源（MIT）；免 key；需装对应 skill | → 卡：apple-design-skill |
| huashu-design | 高保真原型 / 幻灯片 / 可视化 / 可编辑 PPTX / 信息图等；多方向初稿候选 + 多维度专家评审 | — | — | — | — | — | — | △ 网页 / App 原型 / 幻灯片 / 可视化 / 可编辑 PPTX / 信息图等；多方向初稿候选 + 多维度专家评审 + 设计体检；只在用户点名或需求确实模糊要出方向时用（需装对应 skill；先问用户） | 免费开源（MIT）；免 key；可选云能力要自己的 key；需装对应 skill；先问用户 | → 卡：huashu-design 等 4 个 |
| archify | 把想法 / 文档 / 代码库变成可交互、可编辑的 HTML 图示 | — | — | — | — | — | — | △ 独立 HTML 交互图示（可离线 Shift+E 直接编辑），带架构诊断与一页纸回答，可导 .excalidraw / .pptx（免 key；需装对应 skill；先问用户） | 免费开源（Apache-2.0）；免 key；需装对应 skill；先问用户 | → 卡：archify |
| visual-explainer | 把终端 / 代码输出变成带好看排版的 HTML 说明页与图示 | — | — | — | — | — | — | △ 自包含 HTML 说明页 / 幻灯片（手绘风图示、diff 评审、计划评审、数据表，可动画回放）；常规用法只要浏览器（免 key；需装对应 skill；先问用户） | 免费开源（MIT）；免 key；需装对应 skill；先问用户 | → 卡：visual-explainer |

- 选型（新 UI / 重塑既有界面）：普通新 UI / 重塑既有界面 → frontend-design（多数新 UI 的主导 SKILL，轻量审美指引）；要先出一套系统化设计方向（配色 / 字体 / 风格 / 版式 / 反模式 / 交付前清单）→ ui-ux-pro-max（按产品类型检索设计系统，定方向后再交给主导 SKILL 出稿）；要定 UI 动效 / 交互与设计细节 → emilkowalski/skills（作主导 SKILL 的参考）；要出完整 landing page 且过检查门 → 下一列 design-taste-frontend / hallmark。
- 选型（成套公司官网 / 产品 / 店铺落地页（含真实浏览器检查门））：要出完整 landing page 且过检查门 → design-taste-frontend 或 hallmark 二选一（两者都与 frontend-design 二选一；design-taste-frontend 要 Node 22+（以官网为准）与 Chrome/Edge/Chromium；hallmark 要 Node 18+（以官网为准），浏览器检查另需 puppeteer-core 与 Chrome）；只审一页有没有 AI 味 → hallmark 的 /hallmark audit；只要轻量审美指引 → frontend-design。
- 选型（可编辑 PPTX（.pptx））：要正文能在 PowerPoint 里改字、按脚本来做（含校验）→ pptx；要好看优先、能在浏览器里改完直接导出可编辑 PPTX → dashi-ppt-skill（正文可在 PowerPoint 里改字；要 PowerPoint 原生精细编辑用 pptx）；要好看优先、可接受图片版 .pptx（正文不能在 PowerPoint 里改字，演讲者备注可编辑）→ guizang-ppt-skill（走预设 P01：出 HTML → 无头浏览器逐页截图 → python-pptx 打包）。
- 选型（HTML 演示 / 幻灯片）：要 HTML 演示 / 幻灯片 → guizang-ppt-skill（要交 .pptx 走上一列的图片版打包，走预设 P01）。
- 选型（静态海报 / 视觉图（.png / .pdf））：通用静态海报 / 视觉图 → canvas-design（按设计哲学排；不是 AI 生图）；小红书图文 / 公众号封面 → guizang-social-card-skill；纸面感 / 可打印的成品（一页纸 / 报告 / 简历 / 社交卡）→ kami。都不是 AI 生图。
- 选型（主稿定形后的审查 / 打磨 / 去 AI 味）：主导定形后用 impeccable 收尾（不与主导 SKILL 同时抢方向）；要按 Apple 人机界面指南（HIG）审 / 改移动端 / 桌面端 UI → apple-design-skill（定形后用，不与主导 SKILL 抢方向）；只想单独做一遍去 AI 味清理 → 备选里的 unslop-ui。
- 选型（高保真原型 / 可视化（换线先问用户））：换线备选 huashu-design（三方向初稿 + 专家评审）、archify（可交互 / 可编辑的架构图 / 流程图 / 一页纸可视化）、visual-explainer（把系统 / diff / 计划变好看的 HTML 说明页 / 图示）——三者都是 △，只在用户点名或需求确实模糊要出方向时用，先问用户；它们的评审不得当交付前自检 / 自评分。

**备选（不进武器表，按需取）**

- 主题配色统一（slides / 文档 / 报表 / HTML）→ ○ theme-factory：预设主题（可现场生成新主题；套数以官网为准；稳定少改）；配套 skill `theme-factory`（anthropics/skills，Apache-2.0）；配 pptx / canvas-design / HTML 演示使用；文档 https://github.com/anthropics/skills/blob/main/skills/theme-factory/SKILL.md ；网站 https://github.com/anthropics/skills
- 图示 / 架构图 / 流程图 / 数据图表补充 → ○ diagram-design：输出 HTML / SVG / PNG（图示种数以官网为准）；可导入 draw.io / Mermaid / Excalidraw / PlantUML，可按品牌色；按需读它的 SKILL.md；不算主导设计 SKILL；配套 skill `diagram-design`（MIT）；官网画廊 https://cathrynlavery.github.io/diagram-design/ ；文档 https://github.com/cathrynlavery/diagram-design/blob/main/README.md ；网站 https://diagramdesign.dev
- 复杂多组件网页 artifact → ○ web-artifacts-builder：面向 claude.ai 复杂多组件 HTML artifact；要 Node 18+（以官网为准）与 npm 依赖（Parcel / Tailwind / shadcn/ui）；稳定少改；配套 skill `web-artifacts-builder`（anthropics/skills，Apache-2.0）；文档 https://github.com/anthropics/skills/blob/main/skills/web-artifacts-builder/SKILL.md ；网站 https://github.com/anthropics/skills
- 仅 Anthropic 品牌规范 → ○ brand-guidelines：只适用 Anthropic 自家品牌（别家品牌用它没用）；稳定少改；配套 skill `brand-guidelines`（anthropics/skills，Apache-2.0）；文档 https://github.com/anthropics/skills/blob/main/skills/brand-guidelines/SKILL.md ；网站 https://github.com/anthropics/skills
- 只想单独做一遍去 AI 味清理（清 AI 味文案、装饰 chrome 与图表杂物，不做版式重设计）→ ○ unslop-ui：成熟度待观察 → 留备选（收尾 / 打磨默认走武器表里的 impeccable，它是同功能的备选）；配套 skill `unslop-ui`（felipebasurto/unslop-ui，先读它的 SKILL.md）；文档 https://github.com/felipebasurto/unslop-ui/blob/main/skills/unslop-ui/SKILL.md ；网站 https://skills.sh/felipebasurto/unslop-ui ；同类 heydamir/unslop（CC-BY-4.0）、erkamyaman/unslop-anything（带 CLI 检测器）
- 素材站 / 资源 / 参考站 / 组件站 / 检查器 → 见「二、武器配套 · 1）通用配套（多工具共用）」。

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

**技能目录 / 规范 / 参考**（查 skill、查规范、查素材；不是武器）
- Anthropic 示例技能仓 anthropics/skills：官方示例 skill 集合（Apache-2.0）→ https://github.com/anthropics/skills
- skills.sh：查各 skill 的安装量与安装命令 → https://skills.sh
- Agent Skills 规范：Anthropic 维护的 Agent Skills 开放规范 → https://agentskills.io
- 开源照片素材：Wikimedia Commons 授权照片（按需署名；hallmark 默认用这套开源照片）→ https://commons.wikimedia.org
- 组件库文档：shadcn/ui 组件文档（web-artifacts-builder 的 SKILL 引用）→ https://ui.shadcn.com/docs/components

**各工具配套（一工具一卡）**

**frontend-design** ○（主导：新 UI / 重塑界面）
- 武器 id：frontend-design
- aliases：frontend-design、前端设计、网页设计、UI 设计、界面审美、避免模板感
- 干什么：轻量审美指引：方向、字体、布局、避免模板感（含反 AI 模板感清单：排版禁忌、动效克制、避免常见 AI 配色等）；多数新 UI / 重塑既有界面的主导 SKILL
- 最佳用法：普通新 UI / 重塑既有界面选它当主导 SKILL；与 design-taste-frontend 二选一；定形后的打磨配 impeccable。
- 入口：当次环境里已装才有 `frontend-design` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费开源（Apache-2.0）
- 门槛：免 key；Apache-2.0；需装对应 skill（npx skills add anthropics/skills --skill frontend-design 或 /plugin install example-skills@anthropic-agent-skills）
- 何时选：新 UI / 重塑既有界面、只要轻量审美指引时
- 不适用：要出完整 landing page 并过检查门（用 design-taste-frontend / hallmark）
- 配套 skill：frontend-design（anthropics/skills，先读它的 SKILL.md）；同仓可配 canvas-design / theme-factory / web-artifacts-builder / brand-guidelines
- 升级配件：impeccable——从 frontend-design 起步的打磨 / 审查 skill（多命令 + 确定性检测），作定形后收尾；taste-skill（design-taste-frontend）——成套落地页 + 真实浏览器检查门，与 frontend-design 二选一；Hallmark——Together AI 的反 AI 味设计 skill（主题库 + sloplint 检查），README 点名参考 frontend-design；skills CLI（npx skills）——通用 skill 安装器 https://github.com/vercel-labs/agent-skills
- 专属资源：anthropics/skills 示例技能仓——同仓多个示例 skill（含 frontend-design / canvas-design / theme-factory / web-artifacts-builder 等）https://github.com/anthropics/skills ；skills.sh 目录页——整仓安装量与 skill 列表 https://skills.sh/anthropics/skills ；Agent Skills 规范——Anthropic 维护的 Agent Skills 开放规范 https://agentskills.io
- 文档：https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md ；使用说明 https://support.claude.com/en/articles/12512176-what-are-skills
- 网站：https://github.com/anthropics/skills
- 定位：补充（多数新 UI 的主导 SKILL）

**ui-ux-pro-max** ○（新 UI / 重塑界面的设计系统检索 · 候选）
- 武器 id：ui-ux-pro-max
- aliases：ui-ux-pro-max、UI UX Pro Max、uipro、ui-ux-pro-max-cli、设计系统生成、UI 设计规则库
- 干什么：按产品类型 / 行业检索推荐页面版式结构、UI 风格、配色、字体搭配、效果与反模式，并生成一份可交付前核对的设计系统清单；覆盖多种技术栈规范
- 最佳用法：新 UI / 重塑既有界面开工前，先用它按产品类型出设计系统（风格 / 配色 / 字体 / 版式 / 反模式 / 交付前清单）定方向，再交给主导 SKILL 出稿；与 frontend-design（轻量审美指引）可先后配合
- 入口：npm install -g ui-ux-pro-max-cli 后 uipro init --ai claude；或 Claude Code 里 /plugin marketplace add nextlevelbuilder/ui-ux-pro-max-skill 再 /plugin install ui-ux-pro-max@ui-ux-pro-max-skill
- 成本：Basic 开源版免费；Premium 付费版（品牌 / logo / 图标等）以 uupm.cc 为准
- 门槛：免 key；需装 CLI 或插件；Basic 免费；Premium 以官网为准
- 何时选：要为新 UI / 重塑既有界面先定一套系统化设计方向（配色 / 字体 / 风格 / 版式）时
- 不适用：只要轻量审美指引（用 frontend-design）；要成套落地页 + 浏览器检查门（用 design-taste-frontend / hallmark）
- 配套 skill：ui-ux-pro-max（CLI 装到当前 agent 的 skills；先读它的 SKILL.md）
- 升级配件：Premium 版（uupm.cc，以官网为准）；同作者 3dviz-pro-max
- 专属资源：内置检索库（UI 风格 / 配色 / 字体 / 行业规则 / 技术栈规范，数量以官网为准）
- 文档：https://github.com/nextlevelbuilder/ui-ux-pro-max-skill#readme
- 网站：https://uupm.cc/
- 定位：补充（新 UI / 重塑界面的设计系统检索 · 候选）

**emilkowalski/skills** ○（UI 交互 / 动效决策参考 · 候选）
- 武器 id：emilkowalski-skills
- aliases：emilkowalski skills、aiforui、设计工程 skills、emil-design-eng、动画决策、UI 动效
- 干什么：面向设计师和工程师的 UI 决策 skill：帮助判断动画、交互与设计细节有没有选对（基于作者在 Vercel、Linear 的工程经验）
- 最佳用法：新 UI / 重塑既有界面要定动效、交互细节时，作主导 SKILL 的参考；装好后按对应 SKILL.md 用
- 入口：npx skills@latest add emilkowalski/skills；或 Claude Code 里 /plugin marketplace add emilkowalski/skills → /plugin install emil@emilkowalski
- 成本：免费开源（MIT）
- 门槛：免 key；需装对应 skill
- 何时选：要定 UI 动效、交互与设计细节时
- 不适用：要成套落地页打法与浏览器检查门（用 design-taste-frontend / hallmark）；要完整设计系统检索（用 ui-ux-pro-max）
- 配套 skill：emilkowalski/skills（先读它的 SKILL.md）
- 专属资源：作者 newsletter 与 aiforui.dev 站点内容
- 文档：https://github.com/emilkowalski/skills#readme
- 网站：https://aiforui.dev/skills
- 定位：补充（UI 交互 / 动效决策参考 · 候选）

**design-taste-frontend** ○（成套落地页主导 SKILL）
- 武器 id：design-taste-frontend
- aliases：design-taste-frontend、tasteskill、成套落地页、公司官网、landing page、检查门、反 AI 感
- 干什么：成套公司官网 / 产品 / 店铺落地页打法 + 真实浏览器检查门（要 Node 22+（以官网为准）与 Chrome/Edge/Chromium）；要出完整 landing page 并过检查门时用
- 最佳用法：要完整 landing page 且过检查门时选它当主导 SKILL（与 hallmark 二选一）；与 frontend-design 二选一（不同时用）；定形后的打磨配 impeccable。
- 入口：当次环境里已装才有 `design-taste-frontend` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费开源（MIT）
- 门槛：免 key、免账号；要 Node 22+（以官网为准）与 Chrome/Edge/Chromium（ffmpeg 可选）；需装对应 skill
- 何时选：成套公司官网 / 产品 / 店铺落地页，要过检查门时
- 不适用：只要轻量审美指引 / 普通新 UI 重塑（用 frontend-design）；不要浏览器检查门、更要 AI 味审校（用 hallmark）
- 配套 skill：design-taste-frontend（主 skill，先读它的 SKILL.md）；同仓 taste-copywriting（可 --skill taste-copywriting 单独装）
- 升级配件：taste-skill-classics——旧版与其它风格（soft / minimalist / brutalist / gpt-taste / Stitch 等）按名调用 https://github.com/Leonxlnx/taste-skill-classics ；TasteCode 桌面版——Taste Skill 的桌面 app（免费开源），内置 design agent https://tastecode.dev ；npx skills CLI——npx skills add Leonxlnx/taste-skill --skill design-taste-frontend https://github.com/vercel-labs/agent-skills ；Claude Code 插件市场——/plugin marketplace add Leonxlnx/taste-skill → /plugin install taste-skill@taste-skill https://github.com/Leonxlnx/taste-skill
- 专属资源：examples 实出示例——桌面 + 手机布局示例 https://github.com/Leonxlnx/taste-skill/tree/main/examples ；CHANGELOG——版本变更 https://github.com/Leonxlnx/taste-skill/blob/main/CHANGELOG.md ；checker / finish gate 脚本——scripts/gate.mjs 在真实浏览器里跑检查门，随 skill 分发 https://github.com/Leonxlnx/taste-skill
- 文档：https://github.com/Leonxlnx/taste-skill/blob/main/README.md ；CHANGELOG https://github.com/Leonxlnx/taste-skill/blob/main/CHANGELOG.md
- 网站：https://tasteskill.dev
- 定位：补充（成套落地页主导 SKILL）

**hallmark** ○（成套落地页 + 审校 · 候选）
- 武器 id：hallmark
- aliases：hallmark、anti-slop、落地页主题、sloplint、Hallmark redesign、Hallmark audit
- 干什么：成套页面设计 skill：从主题库按页面任务选主题（主题数以官网为准），围绕访客要做的事排页，用真实浏览器 sloplint 在多个宽度查 AI 味；支持 /hallmark redesign 与 /hallmark audit
- 最佳用法：要出完整 landing page 且要过检查门时，与 design-taste-frontend 二选一当主导；或用 /hallmark audit 单独审一页
- 入口：npx skills add nutlope/hallmark -g；或 /plugin marketplace add nutlope/hallmark 后 /plugin install hallmark@hallmark
- 成本：免费开源（MIT）
- 门槛：免 key；需 Node 18+（以官网为准）；浏览器检查（sloplint --render / 截图）另需 puppeteer-core 与 Chrome，缺它们时只跑静态检查
- 何时选：要成套落地页 / 要审一页有没有 AI 味时
- 不适用：只要轻量审美指引（用 frontend-design）；不要浏览器检查门时
- 配套 skill：hallmark（先读它的 SKILL.md）
- 专属资源：主题库、sloplint 脚本、开源照片库（Wikimedia Commons 授权照片，按需署名）
- 文档：https://github.com/Nutlope/hallmark#readme
- 网站：https://www.usehallmark.com
- 定位：补充（成套落地页 + 审校 · 候选）

**pptx** ○（可编辑 PPTX 主导 SKILL）
- 武器 id：pptx
- aliases：pptx、PPT、可编辑 PPTX、做 PPT、幻灯片、演示文稿
- 干什么：创建 / 编辑 / 读取可编辑 PPTX（.pptx）；按它里面的脚本来做（含校验）
- 最佳用法：可编辑 PPTX 交付形态的主导 SKILL；按它里面的脚本来做（含校验）。
- 入口：当次环境里已装才有 `pptx` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费开源（Apache-2.0）
- 门槛：免 key；Apache-2.0；需装对应 skill；读 / 改 / 校验脚本要 Python（python-pptx），生成走 Node（pptxgenjs），转 PDF / 缩略图要 LibreOffice（soffice）
- 何时选：要交可编辑 PPTX（.pptx）时
- 不适用：要 HTML 演示 / 幻灯片（用 guizang-ppt-skill）；要好看优先、能在浏览器里改完直接导出可编辑 PPTX（用 dashi-ppt-skill）
- 配套 skill：pptx（anthropics/skills，先读它的 SKILL.md）；可配 theme-factory 套统一配色与字体主题
- 升级配件：pptxgenjs——新建 deck 的 JS 库（skill 环境里预装，直接 require）https://www.npmjs.com/package/pptxgenjs ；python-pptx——读 / 改 / 校验脚本的依赖（slide_text.py、thumbnail.py 等）https://pypi.org/project/python-pptx/ ；LibreOffice（soffice）——转 PDF / 出缩略图；skill 自带 scripts/office/soffice.py 包装 https://www.libreoffice.org/ ；theme-factory——同仓：给 deck 套统一配色与字体主题 https://github.com/anthropics/skills/tree/main/skills/theme-factory ；academic-pptx-skill（社区）——学术会议 / 答辩 PPTX，声明配合 Anthropic pptx skill 用 https://github.com/Gabberflast/academic-pptx-skill ；ref-to-pptx-skill（社区）——从视觉参考拆解到可编辑 PPTX https://github.com/forguse/ref-to-pptx-skill
- 专属资源：scripts/ 全套脚本——slide_text.py / thumbnail.py / add_slide.py / clean.py / apply_theme.js / office/validate.py https://github.com/anthropics/skills/tree/main/skills/pptx/scripts ；skills.sh 目录页——安装量与 skill 列表 https://skills.sh/anthropics/skills ；同仓文档系列 skill——docx / xlsx / pdf（见 anthropics/skills）
- 文档：https://github.com/anthropics/skills/blob/main/skills/pptx/SKILL.md
- 网站：https://github.com/anthropics/skills
- 定位：补充（可编辑 PPTX 主导 SKILL）

**guizang-ppt-skill** ○（HTML 演示主导 SKILL）
- 武器 id：guizang-ppt-skill
- aliases：guizang-ppt-skill、HTML 演示、HTML PPT、翻页 PPT、电子杂志、瑞士国际主义
- 干什么：高审美 HTML 演示（单文件 HTML 横向翻页 PPT）：A「电子杂志 × 电子墨水」/ B「瑞士国际主义」；含演讲者视图、讲稿备注等
- 最佳用法：要 HTML 演示 / 幻灯片时选它当主导 SKILL，先读它的 SKILL.md 按流程走（含它自带的 validate-presenter-mode.mjs 校验）；要交好看优先的图片版 .pptx → 看预设 P01（出单文件 HTML → 无头浏览器逐页截图 → python-pptx 打包；正文不能在 PowerPoint 里改字）；更新节奏放缓，用前看 README / CHANGELOG。
- 入口：当次环境里已装才有 `guizang-ppt-skill` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费（AGPL-3.0）
- 门槛：免 key；免费；许可 AGPL-3.0（改版分发要同协议）；需装对应 skill；校验脚本要 Node，截图打包要 Chrome/Chromium 与 python-pptx
- 何时选：要 HTML 演示 / 幻灯片时；或要好看优先、可接受图片版 .pptx 时
- 不适用：要正文能在 PowerPoint 里改字的可编辑 PPTX（用 pptx / dashi-ppt-skill）
- 配套 skill：guizang-ppt-skill（先读它的 SKILL.md）；同作者 guizang-social-card-skill（小红书图文 / 公众号封面）、guizang-material-illustration（材质插画 / 图表美化）、guizang-s-prompt（提示词库）
- 升级配件：guizang-social-card-skill——同作者：小红书图文与公众号 21:9 / 1:1 封面，同一套 Editorial × Swiss 视觉系统 https://github.com/op7418/guizang-social-card-skill ；guizang-material-illustration——同作者：材质插画、带字解释图、图表美化 https://github.com/op7418/guizang-material-illustration ；guizang-s-prompt——同作者提示词库 https://github.com/op7418/guizang-s-prompt ；Cola Skill 分发页——作者 README 列出的第三方平台使用入口 https://colaskill.com/guizang-ppt-skill/ ；360 安全龙虾 SkillHub 页——作者 README 列出的分发渠道（非官方源）https://skillhub.360.com/skills/op7418/guizang-ppt-skill/guizang-ppt-skill
- 专属资源：assets 模板——风格模板（A 电子杂志 / B 瑞士国际主义，以仓库为准） + motion.min.js + 截图背景 https://github.com/op7418/guizang-ppt-skill/tree/main/assets ；references/ 规范集——checklist.md / layouts(-swiss).md / themes(-swiss).md / presenter-mode.md / image-prompts.md / swiss-layout-lock.md https://github.com/op7418/guizang-ppt-skill/tree/main/references ；scripts/ 校验脚本——validate-presenter-mode.mjs / validate-swiss-deck.mjs / check-presenter-runtime-sync.mjs / gz-theme.mjs https://github.com/op7418/guizang-ppt-skill/tree/main/scripts
- 文档：https://github.com/op7418/guizang-ppt-skill/blob/main/README.md
- 网站：https://github.com/op7418/guizang-ppt-skill
- 定位：补充（HTML 演示主导 SKILL）

**dashi-ppt-skill** ○（可编辑 PPTX 备选 · 候选）
- 武器 id：dashi-ppt-skill
- aliases：dashi-ppt-skill、大师 PPT、dashi、可编辑 PPTX 导出、浏览器编辑器 PPT
- 干什么：把文档交给 agent 生成自带编辑控制台的网页 PPT：点字改字、换图、调版式 / 配色 / 图表，再导出离线 HTML / PDF / 可编辑 PPTX（文字保持可编辑）
- 最佳用法：要 .pptx 且希望好看、正文能在 PowerPoint 里改字时，用它当主导：先选主题 → 生成 → 浏览器里改 → 导出可编辑 PPTX；要 PowerPoint 原生表格 / 复杂动画时用 pptx
- 入口：npx dashi-ppt-skill@latest（README 的安装 / 更新命令；国内可用 npmmirror）
- 成本：免费开源（AGPL-3.0；导出引擎子包为专有组件、随 skill 用，以仓库 LICENSE 为准）
- 门槛：免 key；要 Node 20+（以官网为准）；导出 PPTX / PDF 要 Chrome / Chromium / Edge；许可 AGPL-3.0（导出引擎子包为专有组件，随 skill 用、不得单独再分发）
- 何时选：要好看、能导出可编辑 PPTX 的演示文稿时
- 不适用：要 PowerPoint 原生精细编辑（用 pptx）；要纯 HTML 横向翻页演示（用 guizang-ppt-skill）
- 配套 skill：dashi-ppt-skill（先读它的 SKILL.md）
- 专属资源：内置主题与版式库、页面控制台、图表 / 分析模型版式（数量以官网为准）
- 文档：https://github.com/chuspeeism/dashi-ppt-skill#readme
- 网站：https://github.com/chuspeeism/dashi-ppt-skill
- 定位：补充（可编辑 PPTX 备选 · 候选）

**canvas-design** ○（静态视觉图主导 SKILL）
- 武器 id：canvas-design
- aliases：canvas-design、静态海报、视觉图、海报设计、PNG、PDF、设计哲学
- 干什么：按设计哲学排的静态视觉作品（.png / .pdf）；不是 AI 生图
- 最佳用法：静态海报 / 视觉图选它当主导 SKILL。
- 入口：当次环境里已装才有 `canvas-design` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费开源（Apache-2.0）
- 门槛：免 key；Apache-2.0；需装对应 skill；自带 canvas-fonts 字体（数量以官网为准）；产出设计哲学 .md + .pdf / .png
- 何时选：要做静态海报 / 视觉图（.png / .pdf）时
- 不适用：要 AI 生图 / 照片（它不是 AI 生图）；要小红书图文 / 公众号封面（用 guizang-social-card-skill）
- 配套 skill：canvas-design（anthropics/skills，先读它的 SKILL.md）；同仓 algorithmic-art（p5.js 生成艺术）为姊妹 skill
- 升级配件：algorithmic-art（同仓）——p5.js 生成艺术 / 算法艺术 https://github.com/anthropics/skills/tree/main/skills/algorithmic-art ；theme-factory（同仓）——统一配色与字体主题 https://github.com/anthropics/skills/tree/main/skills/theme-factory
- 专属资源：canvas-fonts 字体库——随 skill 自带的字体库，排版时直接用 https://github.com/anthropics/skills/tree/main/skills/canvas-design/canvas-fonts ；skills.sh 目录页——安装量与 skill 列表 https://skills.sh/anthropics/skills
- 文档：https://github.com/anthropics/skills/blob/main/skills/canvas-design/SKILL.md
- 网站：https://github.com/anthropics/skills
- 定位：补充（静态视觉图主导 SKILL；稳定少改）

**guizang-social-card-skill** ○（静态海报 / 视觉图 · 社交封面 · 候选）
- 武器 id：guizang-social-card-skill
- aliases：guizang-social-card-skill、小红书图文、公众号封面、social card、封面图
- 干什么：生成小红书 3:4 组图和公众号 21:9 + 1:1 封面，自带版式与主题，单文件 HTML → PNG
- 最佳用法：要小红书图文 / 公众号封面类静态图时选它当主导，按 SKILL.md 选版式与主题，出单文件 HTML 后截图成 PNG
- 入口：npx skills add https://github.com/op7418/guizang-social-card-skill --skill guizang-social-card-skill
- 成本：免费（AGPL-3.0）
- 门槛：免 key；需装对应 skill；出 PNG 要浏览器截图（以 README 为准）；许可 AGPL-3.0（改版分发要同协议）
- 何时选：要做小红书图文 / 公众号封面时
- 不适用：要通用海报 / 抽象视觉图（用 canvas-design）；要 HTML 演示 PPT（用 guizang-ppt-skill）
- 配套 skill：guizang-social-card-skill（先读它的 SKILL.md）
- 升级配件：同作者 guizang-ppt-skill（演示）、guizang-material-illustration（材质插画）
- 专属资源：内置版式与主题（数量以官网为准）
- 文档：https://github.com/op7418/guizang-social-card-skill#readme
- 网站：https://github.com/op7418/guizang-social-card-skill
- 定位：补充（静态海报 / 视觉图 · 社交封面 · 候选）

**kami** ○（静态版式成品 · 纸面 · 候选）
- 武器 id：kami
- aliases：kami、紙、Kami paper、版式模板、PDF 版式、一页纸
- 干什么：给 AI agent 的版式规则和模板，导出 PDF、PNG 与可编辑 PowerPoint；内置多种文档模板（简历 / 一页纸 / 研报 / slides / 推荐信 / 变更日志 / 作品集）与社交卡
- 最佳用法：要纸面感 / 可打印的静态成品（PDF / PNG）或可编辑 PPT 时选用；按 SKILL.md 选模板再填内容
- 入口：npx skills add tw93/kami -a claude-code codex cursor -g -y；或 Claude Code 里 /plugin marketplace add tw93/kami 后 /plugin install kami@kami
- 成本：免费开源（MIT）
- 门槛：免 key；需装对应 skill（依赖以 README 为准）
- 何时选：要做一页纸 / 报告 / 简历 / 社交卡等纸面版式成品时
- 不适用：要网页 UI / 落地页（用 frontend-design / design-taste-frontend）
- 配套 skill：kami（先读它的 SKILL.md）
- 升级配件：同作者 Kaku（写作）、Waza（工程习惯）
- 专属资源：内置文档模板（数量以官网为准）；官网 https://kami.tw93.fun
- 文档：https://github.com/tw93/kami#readme
- 网站：https://kami.tw93.fun
- 定位：补充（静态版式成品 · 纸面 · 候选）

**impeccable** ○（定形后收尾）
- 武器 id：impeccable
- aliases：impeccable、界面打磨、审查、audit、polish、critique、设计审查
- 干什么：主稿定形后的收尾 / 打磨 / 去 AI 味：较全的界面工艺、审查与打磨（critique / audit / polish 等；多命令分组 + 确定性检测器（免 LLM / key）+ live 浏览器模式）
- 最佳用法：主稿定形后的收尾，或用户点名审查 / 打磨 / 去 AI 味时用；不与主导 SKILL 同时抢方向。
- 入口：当次环境里已装才有 `impeccable` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找；或按官方文档装
- 成本：免费开源（Apache-2.0）
- 门槛：免费、无需账号；需装对应 skill；npx impeccable install 要 Node（仅 npx 用），skill 自带引擎二进制；Chrome 扩展 / VS Code 扩展可选
- 何时选：主稿定形后要收尾 / 打磨 / 审查，或用户点名审查 / 打磨 / 去 AI 味时
- 不适用：主导稿还没定形时（定形后才用；不与主导 SKILL 同时抢方向）；要按 Apple HIG 审移动端 / 桌面端 UI（用 apple-design-skill）
- 配套 skill：impeccable（pbakaus/impeccable，多命令；npx impeccable install 装到各 agent；先读它的 SKILL.md）
- 升级配件：Impeccable Chrome 扩展——在任意网页叠加检测结果 https://chromewebstore.google.com/detail/impeccable/bdkgmiklpdmaojlpflclinlofgjfpabf ；Impeccable VS Code 扩展（Copilot）——VS Code 里装 skill（不带 hook）https://marketplace.visualstudio.com/items?itemName=renaissance-geek.impeccable ；npx impeccable detect CLI——终端 / CI 扫描（--github / --sarif / --gitlab）https://impeccable.style/docs ；Claude Code 插件市场——/plugin marketplace add pbakaus/impeccable → /plugin install https://github.com/pbakaus/impeccable ；impeccable-lite（社区轻量移植）——单 SKILL.md 的移植 https://github.com/ilindaniel/impeccable-lite
- 专属资源：impeccable.style 文档 / 教程——各命令逐条文档、教程与案例 https://impeccable.style/docs ；impeccable.style/reference——规则与参考文档、浏览器扩展入口 https://impeccable.style/reference ；案例：Neo Mirai——从 mockup 到上线页的完整案例 https://impeccable.style/cases/neo-mirai
- 文档：https://impeccable.style/docs
- 网站：https://impeccable.style
- 定位：补充（定形后收尾）

**apple-design-skill** ○（定形后审查 · Apple HIG · 候选）
- 武器 id：apple-design-skill
- aliases：apple-design-skill、Apple HIG、HIG 审查、apple design review、iOS 设计审查
- 干什么：对照 Apple 人机界面指南（HIG）审查并改进移动端 / 桌面端 UI，覆盖 Flutter、React Native、Tauri、Electron、SwiftUI、UIKit、AppKit，带设计工艺视角
- 最佳用法：主稿定形后要按 Apple 风格审一遍 / 改一遍时用；不和主导 SKILL 同时抢方向
- 入口：npx skills add dickwu/apple-design-skill
- 成本：免费开源（MIT）
- 门槛：免 key；需装对应 skill
- 何时选：UI 定形后要按 Apple HIG 做审查 / 改进时
- 不适用：要从零出页面或纯审美指引（用主导 SKILL / frontend-design）
- 配套 skill：apple-design-skill（先读它的 SKILL.md）
- 专属资源：HIG 参考条目、对比度检查器、评估提示（以 README 为准）
- 文档：https://github.com/dickwu/apple-design-skill#readme
- 网站：https://apple-design-skill.lifefarmer.ca
- 定位：补充（定形后审查 · Apple HIG · 候选）

**huashu-design** △（换线先问用户）
- 武器 id：huashu-design
- aliases：huashu-design、话术设计、高保真原型、可视化、三方向初稿、专家评审
- 干什么：高保真原型 / 幻灯片 / 可视化 / 可编辑 PPTX / 信息图 / 网页 / App 原型 / App Store 宣传图 / 小红书图文 / 动画等；多方向初稿候选 + 多维度专家评审 + 设计体检；风格库（数量以官网为准）
- 最佳用法：只在用户选了它，或需求确实模糊需要出方向时用，不默认接管所有视觉活；先问用户；它的评审不得当交付前自检 / 自评分。
- 入口：当次环境里已装才有 `huashu-design` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费开源（MIT）
- 门槛：免 key；核心链路本地零 key；可选云能力（如豆包 TTS、AI 看片评审）要自己的 key，用前先问用户；需装对应 skill；换线先问用户
- 何时选：用户点名它，或需求确实模糊要出方向时（先问用户）
- 不适用：默认接管所有视觉活（只在用户点名或需求确实模糊要出方向时用，先问用户）
- 配套 skill：huashu-design（alchaincyf，先读它的 SKILL.md）；花叔家族 huashu-skills 总目录、huashu-motion（发布片）、huashu-art-motion（艺术动画）
- 升级配件：huashu-motion——同作者：商业级产品宣传片 / 发布片 skill https://github.com/alchaincyf/huashu-motion ；huashu-art-motion——同作者：艺术动画 / 解说动画 https://github.com/alchaincyf/huashu-art-motion ；huashu-skills 总目录——花叔全部开源 skill 总目录 + 机器可读 skills.json https://github.com/alchaincyf/huashu-skills ；huashu-design-en（第三方镜像）——第三方自动英译镜像（非官方）https://github.com/pc-software-org/huashu-design-en
- 专属资源：references/ 风格样张与手册——风格样张（网页 / PPT / 信息图 / App / 中文与东亚 / 小红书分区）+ directions.md、design-styles.md 等（风格数以官网为准）https://github.com/alchaincyf/huashu-design/tree/master/references ；scripts/ 工具集——design_lint.py（设计体检）、style.py、ref_board.py、hd.py、pptx_preview.py 等 https://github.com/alchaincyf/huashu-design/tree/master/scripts ；官网指南——官方图文指南与安装速查 https://www.huasheng.ai/skills/huashu-design/
- 文档：https://github.com/alchaincyf/huashu-design/blob/master/README.md （英文 README.en.md）
- 网站：https://www.huasheng.ai/skills/huashu-design/
- 定位：补充（换线先问用户）

**archify** △（高保真原型 / 可视化 · 候选）
- 武器 id：archify
- aliases：archify、架构图、交互图示、one-page answer、Architecture Diagnosis、可编辑图示
- 干什么：给 agent 用：生成独立 HTML 的交互图示（可离线 Shift+E 直接编辑），带架构诊断与一页纸回答，可导出 .excalidraw / .pptx
- 最佳用法：要交互式架构图 / 流程图 / 一页纸可视化时用；换线前先问用户
- 入口：按 README 安装（llms.txt 指引 / 官网 archify.si/start 选 agent）
- 成本：免费开源（Apache-2.0）
- 门槛：免 key；需装对应 skill；换线先问用户
- 何时选：要做可交互 / 可编辑的架构图、流程图、一页纸可视化时
- 不适用：要品牌化静态图示（用备选 diagram-design）；要网页 UI / 原型（用主导 SKILL）
- 配套 skill：archify（先读它的 SKILL.md）
- 升级配件：官网 archify.si（Mermaid 编辑器 / gallery / guide）
- 专属资源：图示类型、预设样式（含手绘预设）、诊断与导出能力（数量以官网为准）
- 文档：https://github.com/tt-a1i/archify#readme
- 网站：https://archify.si
- 定位：补充（换线先问用户；高保真原型 / 可视化 · 候选）

**visual-explainer** △（高保真原型 / 可视化 · 候选）
- 武器 id：visual-explainer
- aliases：visual-explainer、HTML 说明页、diff review、plan review、手绘图示
- 干什么：把系统架构、diff、计划、数据表等复杂内容生成自包含 HTML 页（含手绘风图示与回放动画），在浏览器里看
- 最佳用法：要讲清一个系统 / 一次 diff / 一份计划，或要交互式图示时用；换线前先问用户
- 入口：按 README 安装（Claude Code 插件市场 / MCP / Pi，以 README 为准）
- 成本：免费开源（MIT）
- 门槛：免 key；需装对应 skill；常规用法只要浏览器，可选 MCP / PPTX 工具要少量 Node 依赖；换线先问用户
- 何时选：要把复杂内容做成好看的 HTML 说明页 / 图示时
- 不适用：要品牌化静态图示（用备选 diagram-design）；要网页 UI / 原型（用主导 SKILL）
- 配套 skill：visual-explainer（先读它的 SKILL.md）
- 专属资源：示例（examples/）、MCP 服务 visual-explainer-mcp、PPTX 导出 utility（以 README 为准）
- 文档：https://github.com/nicobailon/visual-explainer#readme
- 网站：https://github.com/nicobailon/visual-explainer
- 定位：补充（换线先问用户；高保真原型 / 可视化 · 候选）

## 三、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

### P01 好看优先的图片版 .pptx（guizang-ppt-skill）

摘要：要 .pptx、好看优先、又能接受正文不在 PowerPoint 里改字时——用 guizang-ppt-skill 出单文件 HTML 演示 → 无头浏览器逐页截 1920×1080 → python-pptx 打包成图片版 .pptx（每页整幅图 + 可编辑演讲者备注）。

- **适用**：用户要 .pptx / 演示文稿，好看、设计感优先，可接受正文不能在 PowerPoint 里改字（演讲者备注可编辑）。
- **骨架（步骤 + 每步交付）**：① 选风格、落模板：按 guizang-ppt-skill 的 SKILL.md 走——A「电子杂志 × 电子墨水」/ B「瑞士国际主义」→ 拷对应模板 → 选主题（如 forest-ink）→ 交付：单文件 index.html 草稿。② 填页 + 写讲稿：按它的版式排页、填内容与图片，每页写演讲者备注 → 交付：完整 HTML 演示。③ 自检 + 校验：按它的 checklist 逐项对，跑它自带的 validate-presenter-mode.mjs → 交付：校验通过。④ 逐页截图：无头 Chrome / Chromium 把 HTML 每页截成 1920×1080 PNG → 交付：每页一张图。⑤ 打包：python-pptx 把截图一页一张铺满成 16:9 .pptx，讲稿写进每页「演讲者备注」→ 交付：图片版 .pptx。⑥ 改稿：回 HTML 改完，重跑 ④⑤（不要直接改 .pptx）。
- **适配规则**：风格 A/B、主题可换；截图尺寸跟着 .pptx 页尺寸走；「正文是图、备注可编辑」的分工不变——要正文可编辑就换 pptx 路线。
- **注意**：交付时写明：.pptx 每页是一整幅图，正文不能在 PowerPoint 里改字、只有演讲者备注可编辑。
- **不适用**：要正文能在 PowerPoint 里改字的可编辑 PPTX → pptx；只要 HTML 演示、不要 .pptx → 直接按 guizang-ppt-skill 卡走。

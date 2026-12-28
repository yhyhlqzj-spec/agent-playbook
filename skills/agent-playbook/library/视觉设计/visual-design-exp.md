---
name: visual-design-exp
description: 〈视觉设计〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: visual-design
updated: 2026-12-28
---

# 视觉设计 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段摆给用户挑；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 该功能下它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent visual-design`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。
> **一类活只选一个主导 SKILL**，别几个同时抢方向。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：新 UI / 重塑既有界面 → 成套落地页 → 可编辑 PPTX → HTML 演示 → 静态海报 / 视觉图 → 主稿定形后的审查 / 打磨 / 去 AI 味 → 高保真原型 / 可视化（换线先问用户））；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `frontend-design`、`pptx` 等设计 SKILL）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换渲染栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少模型 / 模板 / 组件等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：8 行 × 10 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 新 UI / 重塑既有界面 | 成套公司官网 / 产品 / 店铺落地页（含真实浏览器检查门） | 可编辑 PPTX（.pptx） | HTML 演示 / 幻灯片 | 静态海报 / 视觉图（.png / .pdf） | 主稿定形后的审查 / 打磨 / 去 AI 味 | 高保真原型 / 可视化（换线先问用户） | 门槛 / 成本 |
|---|---|---|---|---|---|---|---|---|---|
| frontend-design | 轻量审美指引：方向、字体、布局、避免模板感 | ○ 方向、字体、布局、避免模板感；多数新 UI 的主导 SKILL（免 key；需装对应 skill） | — | — | — | — | — | — | 免 key；需装对应 skill |
| design-taste-frontend | 成套公司官网 / 产品 / 店铺落地页打法 + 真实浏览器检查门 | — | ○ 成套打法 + 真实浏览器检查门（需装对应 skill；要 Node 22+ 与 Chrome/Edge/Chromium） | — | — | — | — | — | 需装对应 skill；要 Node 22+ 与 Chrome/Edge/Chromium |
| pptx | 创建 / 编辑 / 读取可编辑 PPTX（.pptx），按它里面的脚本来做（含校验） | — | — | ○ 按它里面的脚本来做（含校验；免 key；需装对应 skill） | — | — | — | — | 免 key；需装对应 skill |
| guizang-ppt-skill | 高审美 HTML 演示（单文件 HTML 横向翻页 PPT） | — | — | — | ○ 单文件 HTML 横向翻页 PPT（免 key；需装对应 skill） | — | — | — | 免 key；需装对应 skill |
| canvas-design | 按设计哲学排的静态视觉作品（.png / .pdf）；不是 AI 生图 | — | — | — | — | ○ 按设计哲学排；不是 AI 生图（免 key；需装对应 skill） | — | — | 免 key；需装对应 skill |
| impeccable | 主稿定形后的收尾 / 打磨 / 去 AI 味：较全的界面工艺、审查与打磨 | — | — | — | — | — | ○ 较全工艺：critique / audit / polish；与 unslop-ui 二选一，不与主导 SKILL 同时抢方向（免 key；需装对应 skill） | — | 免 key；需装对应 skill |
| unslop-ui | 只做最后一遍清理：去 AI 味文案与装饰、图表杂物 | — | — | — | — | — | ○ 只最后一遍清理：去 AI 味文案、装饰 chrome（eyebrow、01/02/03 编号、多余 badge / 箭头）与图表杂物，不做版式重设计；与 impeccable 二选一（免 key；需装对应 skill） | — | 免 key；需装对应 skill |
| huashu-design | 用 HTML 做高保真原型、幻灯片、可视化；自带三方向初稿和专家评审 | — | — | — | — | — | — | △ 用 HTML 做高保真原型 / 可视化；自带三方向初稿和专家评审；只在用户点名或需求确实模糊要出方向时用（需装对应 skill；先问用户） | 免 key；需装对应 skill；先问用户 |

- 选型（新 UI / 重塑既有界面）：普通新 UI / 重塑既有界面 → frontend-design（多数新 UI 的主导 SKILL，轻量审美指引）；要出完整 landing page 且过检查门 → 下一列 design-taste-frontend。
- 选型（成套公司官网 / 产品 / 店铺落地页（含真实浏览器检查门））：要出完整 landing page 且过检查门 → design-taste-frontend（与 frontend-design 二选一；要 Node 22+ 与 Chrome/Edge/Chromium）。
- 选型（可编辑 PPTX（.pptx））：可编辑 PPTX → pptx（按它里面的脚本来做，含校验；guizang-ppt-skill 产出 HTML，不是 PPTX）。
- 选型（HTML 演示 / 幻灯片）：要 HTML 演示 / 幻灯片 → guizang-ppt-skill。
- 选型（静态海报 / 视觉图（.png / .pdf））：静态海报 / 视觉图 → canvas-design（按设计哲学排；不是 AI 生图）。
- 选型（主稿定形后的审查 / 打磨 / 去 AI 味）：主导定形后才用 impeccable 或 unslop-ui 收尾（二选一：impeccable 较全工艺；unslop-ui 只最后一遍清理；不与主导 SKILL 同时抢方向）。
- 选型（高保真原型 / 可视化（换线先问用户））：换线备选 huashu-design △（只在用户点名或需求确实模糊要出方向时用，先问用户；它的评审不得当交付前自检 / 自评分）。

**备选（不进武器表，按需取）**

- 主题配色统一（slides / 文档 / 报表 / HTML）→ ○ theme-factory（10 套预设主题 + 可现场生成新主题）
- 图示 / 架构图 / 流程图 / 数据图表补充 → ○ diagram-design（输出 HTML / SVG / PNG，50+ 种；按需读它的 SKILL.md；不算主导设计 SKILL）
- 复杂多组件网页 artifact → ○ web-artifacts-builder；仅 Anthropic 品牌规范 → ○ brand-guidelines
- 移动端 App 屏 → △ design-mobile-apps（用 Sleek；要 `SLEEK_API_KEY`，没配好不可用——先停下说清缺什么、怎么替代；先问用户）

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

暂无。

**各工具配套（一工具一卡）**

**frontend-design** ○（主导：新 UI / 重塑界面）
- 武器 id：frontend-design
- aliases：frontend-design、前端设计、网页设计、UI 设计、界面审美、避免模板感
- 干什么：轻量审美指引（方向、字体、布局、避免模板感）；多数新 UI / 重塑既有界面的主导 SKILL
- 最佳用法：普通新 UI / 重塑既有界面选它当主导 SKILL；与 design-taste-frontend 二选一；定形后的打磨配 impeccable / unslop-ui。
- 入口：当次环境里已装才有 `frontend-design` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：按所用工具
- 门槛：无（需装对应 skill）
- 何时选：新 UI / 重塑既有界面、只要轻量审美指引时
- 不适用：要出完整 landing page 并过检查门（用 design-taste-frontend）
- 配套 skill：frontend-design（先读它的 SKILL.md；没装先问用户）
- 定位：补充（多数新 UI 的主导 SKILL）

**design-taste-frontend** ○（成套落地页主导 SKILL）
- 武器 id：design-taste-frontend
- aliases：design-taste-frontend、tasteskill、成套落地页、公司官网、landing page、检查门、反 AI 感
- 干什么：成套公司官网 / 产品 / 店铺落地页打法 + 真实浏览器检查门（要 Node 22+ 与 Chrome/Edge/Chromium）；要出完整 landing page 并过检查门时用
- 最佳用法：要完整 landing page 且过检查门时选它当主导 SKILL；与 frontend-design 二选一（不同时用）；定形后的打磨配 impeccable / unslop-ui。
- 入口：当次环境里已装才有 `design-taste-frontend` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：按所用工具
- 门槛：要 Node 22+ 与 Chrome/Edge/Chromium；需装对应 skill
- 何时选：成套公司官网 / 产品 / 店铺落地页，要过检查门时
- 不适用：只要轻量审美指引 / 普通新 UI 重塑（用 frontend-design）
- 配套 skill：design-taste-frontend（先读它的 SKILL.md；没装先问用户）
- 定位：补充（成套落地页主导 SKILL）

**pptx** ○（可编辑 PPTX 主导 SKILL）
- 武器 id：pptx
- aliases：pptx、PPT、可编辑 PPTX、做 PPT、幻灯片、演示文稿
- 干什么：创建 / 编辑 / 读取可编辑 PPTX（.pptx）；按它里面的脚本来做（含校验）
- 最佳用法：可编辑 PPTX 交付形态的主导 SKILL；按它里面的脚本来做（含校验）。
- 入口：当次环境里已装才有 `pptx` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：按所用工具
- 门槛：无（需装对应 skill）
- 何时选：要交可编辑 PPTX（.pptx）时
- 不适用：要 HTML 演示 / 幻灯片（用 guizang-ppt-skill）
- 配套 skill：pptx（先读它的 SKILL.md；没装先问用户）
- 定位：补充（可编辑 PPTX 主导 SKILL）

**guizang-ppt-skill** ○（HTML 演示主导 SKILL）
- 武器 id：guizang-ppt-skill
- aliases：guizang-ppt-skill、HTML 演示、HTML PPT、翻页 PPT、电子杂志、瑞士国际主义
- 干什么：高审美 HTML 演示（单文件 HTML 横向翻页 PPT）：A「电子杂志 × 电子墨水」/ B「瑞士国际主义」；含演讲者视图、讲稿备注等
- 最佳用法：要 HTML 演示 / 幻灯片时选它当主导 SKILL；产出是 HTML 演示，不是可编辑 PPTX。
- 入口：当次环境里已装才有 `guizang-ppt-skill` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费
- 门槛：无（免费；需装对应 skill）
- 何时选：要 HTML 演示 / 幻灯片时
- 不适用：要可编辑 PPTX（用 pptx）
- 配套 skill：guizang-ppt-skill（先读它的 SKILL.md；没装先问用户）
- 定位：补充（HTML 演示主导 SKILL）

**canvas-design** ○（静态视觉图主导 SKILL）
- 武器 id：canvas-design
- aliases：canvas-design、静态海报、视觉图、海报设计、PNG、PDF、设计哲学
- 干什么：按设计哲学排的静态视觉作品（.png / .pdf）；不是 AI 生图
- 最佳用法：静态海报 / 视觉图选它当主导 SKILL。
- 入口：当次环境里已装才有 `canvas-design` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：按所用工具
- 门槛：无（需装对应 skill）
- 何时选：要做静态海报 / 视觉图（.png / .pdf）时
- 不适用：要 AI 生图 / 照片（它不是 AI 生图）
- 配套 skill：canvas-design（先读它的 SKILL.md；没装先问用户）
- 定位：补充（静态视觉图主导 SKILL）

**impeccable** ○（定形后收尾，二选一）
- 武器 id：impeccable
- aliases：impeccable、界面打磨、审查、audit、polish、critique、设计审查
- 干什么：主稿定形后的收尾 / 打磨 / 去 AI 味：较全的界面工艺、审查与打磨（critique / audit / polish 等）
- 最佳用法：主稿定形后的收尾，或用户点名审查 / 打磨 / 去 AI 味时用；与 unslop-ui 二选一，不与主导 SKILL 同时抢方向。
- 入口：当次环境里已装才有 `impeccable` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：按所用工具
- 门槛：无（需装对应 skill）
- 何时选：主稿定形后要收尾 / 打磨 / 审查，或用户点名审查 / 打磨 / 去 AI 味时
- 不适用：主导稿还没定形时（定形后才用；不与主导 SKILL 同时抢方向）
- 配套 skill：impeccable（先读它的 SKILL.md；没装先问用户）
- 定位：补充（定形后收尾，与 unslop-ui 二选一）

**unslop-ui** ○（定形后清理，二选一）
- 武器 id：unslop-ui
- aliases：unslop-ui、去 AI 味、去 slop、清理装饰、图表杂物、最后一遍清理
- 干什么：只做最后一遍清理——去 AI 味文案、装饰 chrome（eyebrow、01/02/03 编号、多余 badge / 箭头）与图表杂物，不做版式重设计
- 最佳用法：主稿定形后最后一遍清理用；与 impeccable 二选一，不与主导 SKILL 同时抢方向。
- 入口：当次环境里已装才有 `unslop-ui` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：按所用工具
- 门槛：无（需装对应 skill）
- 何时选：主稿定形后要去 AI 味、清理装饰与图表杂物时
- 不适用：要版式重设计（只做最后一遍清理）
- 配套 skill：unslop-ui（先读它的 SKILL.md；没装先问用户）
- 定位：补充（定形后清理，与 impeccable 二选一）

**huashu-design** △（换线先问用户）
- 武器 id：huashu-design
- aliases：huashu-design、话术设计、高保真原型、可视化、三方向初稿、专家评审
- 干什么：用 HTML 做高保真原型、幻灯片、可视化；自带三方向初稿和专家评审
- 最佳用法：只在用户选了它，或需求确实模糊需要出方向时用，不默认接管所有视觉活；先问用户；它的评审不得当交付前自检 / 自评分。
- 入口：当次环境里已装才有 `huashu-design` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：按所用工具
- 门槛：无（需装对应 skill；换线先问用户）
- 何时选：用户点名它，或需求确实模糊要出方向时（先问用户）
- 不适用：默认接管所有视觉活（只在用户点名或需求确实模糊要出方向时用，先问用户）
- 配套 skill：huashu-design（先读它的 SKILL.md；没装先问用户）
- 定位：补充（换线先问用户）

## 三、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

暂无。

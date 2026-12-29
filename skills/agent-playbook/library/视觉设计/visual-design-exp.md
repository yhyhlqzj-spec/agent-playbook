---
name: visual-design-exp
description: 〈视觉设计〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: visual-design
updated: 2026-12-29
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

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：新 UI / 重塑既有界面 → 成套落地页 → 可编辑 PPTX → HTML 演示 → 静态海报 / 视觉图 → 主稿定形后的审查 / 打磨 / 去 AI 味 → 高保真原型 / 可视化（换线先问用户））；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `frontend-design`、`pptx` 等设计 SKILL）、手册型武器（《手册名》手册，`工具简介` 写一句它是管什么的）。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换渲染栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的武器都填上；换渲染栈 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少模型 / 模板 / 组件等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：7 行 × 10 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 新 UI / 重塑既有界面 | 成套公司官网 / 产品 / 店铺落地页（含真实浏览器检查门） | 可编辑 PPTX（.pptx） | HTML 演示 / 幻灯片 | 静态海报 / 视觉图（.png / .pdf） | 主稿定形后的审查 / 打磨 / 去 AI 味 | 高保真原型 / 可视化（换线先问用户） | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|---|---|---|---|
| frontend-design | 轻量审美指引：方向、字体、布局、避免模板感 | ○ 方向、字体、布局、避免模板感；多数新 UI 的主导 SKILL（免 key；需装对应 skill） | — | — | — | — | — | — | 免 key；需装对应 skill | → 卡：frontend-design |
| design-taste-frontend | 成套公司官网 / 产品 / 店铺落地页打法 + 真实浏览器检查门 | — | ○ 成套打法 + 真实浏览器检查门（需装对应 skill；要 Node 22+ 与 Chrome/Edge/Chromium） | — | — | — | — | — | 需装对应 skill；要 Node 22+ 与 Chrome/Edge/Chromium | → 卡：design-taste-frontend |
| pptx | 创建 / 编辑 / 读取可编辑 PPTX（.pptx），按它里面的脚本来做（含校验） | — | — | ○ 按它里面的脚本来做（含校验；免 key；需装对应 skill） | — | — | — | — | 免 key；需装对应 skill | → 卡：pptx |
| guizang-ppt-skill | 高审美 HTML 演示（单文件 HTML 横向翻页 PPT） | — | — | ○ 图片版 .pptx：出 HTML → 无头浏览器逐页截图 → python-pptx 打包（每页整幅图 + 可编辑演讲者备注；正文不能在 PowerPoint 里改字；走法看预设 P01）（免 key；需装对应 skill） | ○ 单文件 HTML 横向翻页 PPT（免 key；需装对应 skill） | — | — | — | 免 key；需装对应 skill | → 卡：guizang-ppt-skill |
| canvas-design | 按设计哲学排的静态视觉作品（.png / .pdf）；不是 AI 生图 | — | — | — | — | ○ 按设计哲学排；不是 AI 生图（免 key；需装对应 skill） | — | — | 免 key；需装对应 skill | → 卡：canvas-design |
| impeccable | 主稿定形后的收尾 / 打磨 / 去 AI 味：较全的界面工艺、审查与打磨 | — | — | — | — | — | ○ 较全工艺：critique / audit / polish；不与主导 SKILL 同时抢方向（免 key；需装对应 skill） | — | 免 key；需装对应 skill | → 卡：impeccable |
| huashu-design | 用 HTML 做高保真原型、幻灯片、可视化；自带三方向初稿和专家评审 | — | — | — | — | — | — | △ 用 HTML 做高保真原型 / 可视化；自带三方向初稿和专家评审；只在用户点名或需求确实模糊要出方向时用（需装对应 skill；先问用户） | 免 key；需装对应 skill；先问用户 | → 卡：huashu-design |

- 选型（新 UI / 重塑既有界面）：普通新 UI / 重塑既有界面 → frontend-design（多数新 UI 的主导 SKILL，轻量审美指引）；要出完整 landing page 且过检查门 → 下一列 design-taste-frontend。
- 选型（成套公司官网 / 产品 / 店铺落地页（含真实浏览器检查门））：要出完整 landing page 且过检查门 → design-taste-frontend（与 frontend-design 二选一；要 Node 22+ 与 Chrome/Edge/Chromium）。
- 选型（可编辑 PPTX（.pptx））：要正文能在 PowerPoint 里改字 → pptx（按它里面的脚本来做，含校验）；要好看优先、可接受图片版 .pptx（正文不能在 PowerPoint 里改字，演讲者备注可编辑）→ guizang-ppt-skill（走预设 P01：出 HTML → 无头浏览器逐页截图 → python-pptx 打包）。
- 选型（HTML 演示 / 幻灯片）：要 HTML 演示 / 幻灯片 → guizang-ppt-skill（要交 .pptx 走上一列的图片版打包，走预设 P01）。
- 选型（静态海报 / 视觉图（.png / .pdf））：静态海报 / 视觉图 → canvas-design（按设计哲学排；不是 AI 生图）。
- 选型（主稿定形后的审查 / 打磨 / 去 AI 味）：主导定形后用 impeccable 收尾（不与主导 SKILL 同时抢方向）；只想单独做一遍去 AI 味清理 → 备选里的 unslop-ui。
- 选型（高保真原型 / 可视化（换线先问用户））：换线备选 huashu-design △（只在用户点名或需求确实模糊要出方向时用，先问用户；它的评审不得当交付前自检 / 自评分）。

**备选（不进武器表，按需取）**

- 主题配色统一（slides / 文档 / 报表 / HTML）→ ○ theme-factory（10 套预设主题 + 可现场生成新主题）
- 图示 / 架构图 / 流程图 / 数据图表补充 → ○ diagram-design（输出 HTML / SVG / PNG，50+ 种；按需读它的 SKILL.md；不算主导设计 SKILL）
- 复杂多组件网页 artifact → ○ web-artifacts-builder；仅 Anthropic 品牌规范 → ○ brand-guidelines
- 只想单独做一遍去 AI 味清理（清 AI 味文案、装饰 chrome 与图表杂物，不做版式重设计）→ ○ unslop-ui（收尾 / 打磨默认走武器表里的 impeccable，它是同功能的备选）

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
- 最佳用法：普通新 UI / 重塑既有界面选它当主导 SKILL；与 design-taste-frontend 二选一；定形后的打磨配 impeccable。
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
- 最佳用法：要完整 landing page 且过检查门时选它当主导 SKILL；与 frontend-design 二选一（不同时用）；定形后的打磨配 impeccable。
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
- 最佳用法：要 HTML 演示 / 幻灯片时选它当主导 SKILL，先读它的 SKILL.md 按流程走（含它自带的 validate-presenter-mode.mjs 校验）；要交好看优先的图片版 .pptx → 看预设 P01（出单文件 HTML → 无头浏览器逐页截图 → python-pptx 打包；正文不能在 PowerPoint 里改字）。
- 入口：当次环境里已装才有 `guizang-ppt-skill` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 网站：https://github.com/op7418/guizang-ppt-skill
- 成本：免费
- 门槛：无（免费；需装对应 skill；校验脚本要 Node，截图打包要 Chrome/Chromium 与 python-pptx）
- 何时选：要 HTML 演示 / 幻灯片时；或要好看优先、可接受图片版 .pptx 时
- 不适用：要正文能在 PowerPoint 里改字的可编辑 PPTX（用 pptx）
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

**impeccable** ○（定形后收尾）
- 武器 id：impeccable
- aliases：impeccable、界面打磨、审查、audit、polish、critique、设计审查
- 干什么：主稿定形后的收尾 / 打磨 / 去 AI 味：较全的界面工艺、审查与打磨（critique / audit / polish 等）
- 最佳用法：主稿定形后的收尾，或用户点名审查 / 打磨 / 去 AI 味时用；不与主导 SKILL 同时抢方向。
- 入口：当次环境里已装才有 `impeccable` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：按所用工具
- 门槛：无（需装对应 skill）
- 何时选：主稿定形后要收尾 / 打磨 / 审查，或用户点名审查 / 打磨 / 去 AI 味时
- 不适用：主导稿还没定形时（定形后才用；不与主导 SKILL 同时抢方向）
- 配套 skill：impeccable（先读它的 SKILL.md；没装先问用户）
- 定位：补充（定形后收尾）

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

### P01 好看优先的图片版 .pptx（guizang-ppt-skill）

摘要：要 .pptx、好看优先、又能接受正文不在 PowerPoint 里改字时——用 guizang-ppt-skill 出单文件 HTML 演示 → 无头浏览器逐页截 1920×1080 → python-pptx 打包成图片版 .pptx（每页整幅图 + 可编辑演讲者备注）。

- **适用**：用户要 .pptx / 演示文稿，好看、设计感优先，可接受正文不能在 PowerPoint 里改字（演讲者备注可编辑）。
- **骨架（步骤 + 每步交付）**：① 选风格、落模板：按 guizang-ppt-skill 的 SKILL.md 走——A「电子杂志 × 电子墨水」/ B「瑞士国际主义」→ 拷对应模板 → 选主题（如 forest-ink）→ 交付：单文件 index.html 草稿。② 填页 + 写讲稿：按它的版式排页、填内容与图片，每页写演讲者备注 → 交付：完整 HTML 演示。③ 自检 + 校验：按它的 checklist 逐项对，跑它自带的 validate-presenter-mode.mjs → 交付：校验通过。④ 逐页截图：无头 Chrome / Chromium 把 HTML 每页截成 1920×1080 PNG → 交付：每页一张图。⑤ 打包：python-pptx 把截图一页一张铺满成 16:9 .pptx，讲稿写进每页「演讲者备注」→ 交付：图片版 .pptx。⑥ 改稿：回 HTML 改完，重跑 ④⑤（不要直接改 .pptx）。
- **适配规则**：风格 A/B、主题可换；截图尺寸跟着 .pptx 页尺寸走；「正文是图、备注可编辑」的分工不变——要正文可编辑就换 pptx 路线。
- **注意**：交付时写明：.pptx 每页是一整幅图，正文不能在 PowerPoint 里改字、只有演讲者备注可编辑。
- **不适用**：要正文能在 PowerPoint 里改字的可编辑 PPTX → pptx；只要 HTML 演示、不要 .pptx → 直接按 guizang-ppt-skill 卡走。

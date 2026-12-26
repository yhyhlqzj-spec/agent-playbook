---
name: visual-design-exp
description: 〈视觉设计〉的武器库：一、工具与配套（能力 × 工具矩阵 + 合同卡：武器 id / 干什么 / 何时选 / 配套 skill / 定位）  二、预设（只作候选，不直接套用）
kind: experience
parent: visual-design
updated: 2026-12-26
---

# 视觉设计 · 武器库

> 只读当前这本主手册的武器库（别的手册的武器库不读；换手册 = 换阶段再查再读它的）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 必须用 · ○ 可选推荐 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 读法：拿当次需求对矩阵的行 → 看这一行能用谁（档位分先后、格子写分工）→ 到「各工具配套」读选中那个工具的那块；**一类活只选一个主导 SKILL**，别几个同时抢方向。

## 一、工具与配套

**能力 × 工具矩阵**（行 = 能力 / 需求；列 = 主工具或独立大 SKILL；格 = 档位 + 这一格它干什么 / 分工，干不了写 `—`）

| 能力（需求） | frontend-design | design-taste-frontend | pptx | guizang-ppt-skill | canvas-design | impeccable / unslop-ui |
|---|---|---|---|---|---|---|
| 新 UI / 重塑既有界面（轻量审美指引） | ○ 方向、字体、布局、避免模板感；多数新 UI 的主导 SKILL | —（要完整 landing page 并过检查门 → 用它那列） | — | — | — | — |
| 成套公司官网 / 产品 / 店铺落地页（含真实浏览器检查门） | —（轻量指引，不过检查门） | ○ 成套打法 + 真实浏览器检查门（要 Node 22+ 与 Chrome/Edge/Chromium） | — | — | — | — |
| 可编辑 PPTX（.pptx） | — | — | ○ 按它里面的脚本来做（含校验） | —（产出 HTML，不是 PPTX） | — | — |
| HTML 演示 / 幻灯片 | — | — | — | ○ 单文件 HTML 横向翻页 PPT；AGPL-3.0（对外分发 / 商用先看许可） | — | — |
| 静态海报 / 视觉图（.png / .pdf） | — | — | — | — | ○ 按设计哲学排；不是 AI 生图 | — |
| 主稿定形后的审查 / 打磨 / 去 AI 味 | — | — | — | — | — | ○ 二选一（impeccable 较全工艺；unslop-ui 只最后一遍清理）；不与主导 SKILL 同时抢方向 |

- 选型：一类活只选一个主导 SKILL——普通新 UI / 重塑既有界面 → frontend-design；要出完整 landing page 且过检查门 → design-taste-frontend（与 frontend-design 二选一）；可编辑 PPTX → pptx；HTML 演示 → guizang-ppt-skill；静态视觉图 → canvas-design；主导定形后才用 impeccable 或 unslop-ui 收尾（二选一）；换线备选 huashu-design △ 在「其它」块（只在用户点名或需求确实模糊要出方向时用，它的评审不得当交付前自检 / 自评分）。

**各工具配套**（合同卡：每个候选一块，只写一次）

**frontend-design** ○（主导：新 UI / 重塑界面）
- 武器 id：frontend-design
- aliases：frontend-design、前端设计、网页设计、UI 设计、界面审美、避免模板感
- 干什么：轻量审美指引（方向、字体、布局、避免模板感）；多数新 UI / 重塑既有界面的主导 SKILL
- 最佳用法：普通新 UI / 重塑既有界面选它当主导 SKILL；与 design-taste-frontend 二选一；定形后的打磨配 impeccable / unslop-ui。
- 入口：已装的 `frontend-design` skill（先读它的 SKILL.md）
- 成本：按所用工具
- 门槛：无
- 何时选：新 UI / 重塑既有界面、只要轻量审美指引时
- 配套 skill：frontend-design（已装；先读它的 SKILL.md）
- 定位：补充（多数新 UI 的主导 SKILL）

**design-taste-frontend** ○（成套落地页主导 SKILL）
- 武器 id：design-taste-frontend
- aliases：design-taste-frontend、tasteskill、成套落地页、公司官网、landing page、检查门、反 AI 感
- 干什么：成套公司官网 / 产品 / 店铺落地页打法 + 真实浏览器检查门（要 Node 22+ 与 Chrome/Edge/Chromium）；要出完整 landing page 并过检查门时用
- 最佳用法：要完整 landing page 且过检查门时选它当主导 SKILL；与 frontend-design 二选一（不同时用）；定形后的打磨配 impeccable / unslop-ui。
- 入口：已装的 `design-taste-frontend` skill（先读它的 SKILL.md）
- 成本：按所用工具
- 门槛：要 Node 22+ 与 Chrome/Edge/Chromium
- 何时选：成套公司官网 / 产品 / 店铺落地页，要过检查门时
- 配套 skill：design-taste-frontend（已装；先读它的 SKILL.md）
- 定位：补充（成套落地页主导 SKILL）

**pptx** ○（可编辑 PPTX 主导 SKILL）
- 武器 id：pptx
- aliases：pptx、PPT、可编辑 PPTX、做 PPT、幻灯片、演示文稿
- 干什么：创建 / 编辑 / 读取可编辑 PPTX（.pptx）；按它里面的脚本来做（含校验）
- 最佳用法：可编辑 PPTX 交付形态的主导 SKILL；按它里面的脚本来做（含校验）。
- 入口：已装的 `pptx` skill（先读它的 SKILL.md）
- 成本：按所用工具
- 门槛：无
- 何时选：要交可编辑 PPTX（.pptx）时
- 配套 skill：pptx（已装；先读它的 SKILL.md）
- 定位：补充（可编辑 PPTX 主导 SKILL）

**guizang-ppt-skill** ○（HTML 演示主导 SKILL）
- 武器 id：guizang-ppt-skill
- aliases：guizang-ppt-skill、HTML 演示、HTML PPT、翻页 PPT、电子杂志、瑞士国际主义
- 干什么：高审美 HTML 演示（单文件 HTML 横向翻页 PPT）：A「电子杂志 × 电子墨水」/ B「瑞士国际主义」；含演讲者视图、讲稿备注等
- 最佳用法：要 HTML 演示 / 幻灯片时选它当主导 SKILL；产出是 HTML 演示，不是可编辑 PPTX。
- 入口：已装的 `guizang-ppt-skill` skill（先读它的 SKILL.md）
- 成本：免费自用；对外分发 / 商用先看许可
- 门槛：AGPL-3.0（只本机用，对外分发 / 商用先看许可）
- 何时选：要 HTML 演示 / 幻灯片时
- 配套 skill：guizang-ppt-skill（已装；先读它的 SKILL.md）
- 定位：补充（HTML 演示主导 SKILL）

**canvas-design** ○（静态视觉图主导 SKILL）
- 武器 id：canvas-design
- aliases：canvas-design、静态海报、视觉图、海报设计、PNG、PDF、设计哲学
- 干什么：按设计哲学排的静态视觉作品（.png / .pdf）；不是 AI 生图
- 最佳用法：静态海报 / 视觉图选它当主导 SKILL。
- 入口：已装的 `canvas-design` skill（先读它的 SKILL.md）
- 成本：按所用工具
- 门槛：无
- 何时选：要做静态海报 / 视觉图（.png / .pdf）时
- 配套 skill：canvas-design（已装；先读它的 SKILL.md）
- 定位：补充（静态视觉图主导 SKILL）

**impeccable** ○（定形后收尾，二选一）
- 武器 id：impeccable
- aliases：impeccable、界面打磨、审查、audit、polish、critique、设计审查
- 干什么：主稿定形后的收尾 / 打磨 / 去 AI 味：较全的界面工艺、审查与打磨（critique / audit / polish 等）
- 最佳用法：主稿定形后的收尾，或用户点名审查 / 打磨 / 去 AI 味时用；与 unslop-ui 二选一，不与主导 SKILL 同时抢方向。
- 入口：已装的 `impeccable` skill（先读它的 SKILL.md）
- 成本：按所用工具
- 门槛：无
- 何时选：主稿定形后要收尾 / 打磨 / 审查，或用户点名审查 / 打磨 / 去 AI 味时
- 配套 skill：impeccable（已装；先读它的 SKILL.md）
- 定位：补充（定形后收尾，与 unslop-ui 二选一）

**unslop-ui** ○（定形后清理，二选一）
- 武器 id：unslop-ui
- aliases：unslop-ui、去 AI 味、去 slop、清理装饰、图表杂物、最后一遍清理
- 干什么：只做最后一遍清理——去 AI 味文案、装饰 chrome（eyebrow、01/02/03 编号、多余 badge / 箭头）与图表杂物，不做版式重设计
- 最佳用法：主稿定形后最后一遍清理用；与 impeccable 二选一，不与主导 SKILL 同时抢方向。
- 入口：已装的 `unslop-ui` skill（先读它的 SKILL.md）
- 成本：按所用工具
- 门槛：无
- 何时选：主稿定形后要去 AI 味、清理装饰与图表杂物时
- 配套 skill：unslop-ui（已装；先读它的 SKILL.md）
- 定位：补充（定形后清理，与 impeccable 二选一）

**其它（不进矩阵，按需取）**
- 主题配色统一（slides / 文档 / 报表 / HTML）→ ○ theme-factory（10 套预设主题 + 可现场生成新主题）
- 图示 / 架构图 / 流程图 / 数据图表补充 → ○ diagram-design（输出 HTML / SVG / PNG，50+ 种；按需读它的 SKILL.md；不算主导设计 SKILL）
- 复杂多组件网页 artifact → ○ web-artifacts-builder；仅 Anthropic 品牌规范 → ○ brand-guidelines
- 移动端 App 屏 → △ design-mobile-apps（用 Sleek；要 `SLEEK_API_KEY`，没配好不可用——先停下说清缺什么、怎么替代；先问用户）

**huashu-design** △（换线先问用户）
- 武器 id：huashu-design
- aliases：huashu-design、话术设计、高保真原型、可视化、三方向初稿、专家评审
- 干什么：用 HTML 做高保真原型、幻灯片、可视化；自带三方向初稿和专家评审
- 最佳用法：只在用户选了它，或需求确实模糊需要出方向时用，不默认接管所有视觉活；先问用户；它的评审不得当交付前自检 / 自评分。
- 入口：已装的 `huashu-design` skill（先读它的 SKILL.md）
- 成本：按所用工具
- 门槛：无
- 何时选：用户点名它，或需求确实模糊要出方向时（先问用户）
- 配套 skill：huashu-design（已装；先读它的 SKILL.md）
- 定位：补充（换线先问用户）

## 二、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

暂无。

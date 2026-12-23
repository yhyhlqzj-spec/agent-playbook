---
name: visual-design-exp
description: 〈视觉设计〉的武器库：一、工具与配套（能力 × 工具矩阵 + 各工具配套）  二、预设（只作候选，不直接套用）
kind: experience
parent: visual-design
updated: 2026-12-23
---

# 视觉设计 · 武器库

> 只读当前这本主手册的武器库（别的手册的武器库不读；换手册 = 换阶段再查再读它的）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 必须用 · ○ 可选推荐 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 读法：拿当次需求对矩阵的行 → 看这一行能用谁（档位分先后、格子写分工）→ 到「各工具配套」读选中那个工具的那块；**一类活只选一个主导 SKILL**，别几个同时抢方向。

## 一、工具与配套

**能力 × 工具矩阵**（行 = 能力 / 需求；列 = 主工具或独立大 SKILL；格 = 档位 + 这一格它干什么 / 分工，干不了写 `—`）

| 能力（需求） | frontend-design | design-taste-frontend | pptx | guizang-ppt-skill | canvas-design | impeccable / unslop-ui | huashu-design |
|---|---|---|---|---|---|---|---|
| 新 UI / 重塑既有界面（轻量审美指引） | ○ 方向、字体、布局、避免模板感；多数新 UI 的主导 SKILL | —（要完整 landing page 并过检查门 → 用它那列） | — | — | — | — | △ 用户点名或需求模糊时用 |
| 成套公司官网 / 产品 / 店铺落地页（含真实浏览器检查门） | —（轻量指引，不过检查门） | ○ 成套打法 + 真实浏览器检查门（要 Node 22+ 与 Chrome/Edge/Chromium） | — | — | — | — | △ 只在用户选了它或需求模糊时用 |
| 可编辑 PPTX（.pptx） | — | — | ○ 按它里面的脚本来做（含校验） | —（产出 HTML，不是 PPTX） | — | — | — |
| HTML 演示 / 幻灯片 | — | — | — | ○ 单文件 HTML 横向翻页 PPT；AGPL-3.0（对外分发 / 商用先看许可） | — | — | △ 高保真原型 / 幻灯片 / 可视化，自带三方向初稿 |
| 静态海报 / 视觉图（.png / .pdf） | — | — | — | — | ○ 按设计哲学排；不是 AI 生图 | — | — |
| 主稿定形后的审查 / 打磨 / 去 AI 味 | — | — | — | — | — | ○ 二选一（impeccable 较全工艺；unslop-ui 只最后一遍清理）；不与主导 SKILL 同时抢方向 | — |

- 选型：一类活只选一个主导 SKILL——普通新 UI / 重塑既有界面 → frontend-design；要出完整 landing page 且过检查门 → design-taste-frontend（与 frontend-design 二选一）；可编辑 PPTX → pptx；HTML 演示 → guizang-ppt-skill；静态视觉图 → canvas-design；主导定形后才用 impeccable 或 unslop-ui 收尾（二选一）；huashu-design △ 只在用户点名或需求确实模糊要出方向时用，它的评审不得当交付前自检 / 自评分。

**各工具配套**（每个候选一块，只写一次）

**frontend-design** ○ —— 干什么：轻量审美指引（方向、字体、布局、避免模板感）；多数新 UI / 重塑既有界面的主导 SKILL
- 搭配：与 design-taste-frontend 二选一；定形后的打磨配 impeccable / unslop-ui
- 文档：它的 SKILL.md

**design-taste-frontend** ○ —— 干什么：成套公司官网 / 产品 / 店铺落地页打法 + 真实浏览器检查门（要 Node 22+ 与 Chrome/Edge/Chromium）；要出完整 landing page 并过检查门时用
- 搭配：与 frontend-design 二选一（不同时用）；定形后的打磨配 impeccable / unslop-ui
- 文档：它的 SKILL.md

**pptx** ○ —— 干什么：创建 / 编辑 / 读取可编辑 PPTX（.pptx）；按它里面的脚本来做（含校验）
- 用法：可编辑 PPTX 交付形态的主导 SKILL
- 文档：它的 SKILL.md

**guizang-ppt-skill** ○ —— 干什么：高审美 HTML 演示（单文件 HTML 横向翻页 PPT）：A「电子杂志 × 电子墨水」/ B「瑞士国际主义」；含演讲者视图、讲稿备注等
- 注意：产出是 HTML 演示，不是可编辑 PPTX；许可证 AGPL-3.0（只本机用，对外分发 / 商用先看许可）
- 文档：它的 SKILL.md

**canvas-design** ○ —— 干什么：按设计哲学排的静态视觉作品（.png / .pdf）；不是 AI 生图
- 用法：静态海报 / 视觉图
- 文档：它的 SKILL.md

**impeccable / unslop-ui** ○ —— 干什么：主稿定形后的收尾 / 打磨 / 去 AI 味（二选一）
- impeccable：较全的界面工艺、审查与打磨（critique / audit / polish 等）；主稿定形后的收尾，或用户点名审查 / 打磨 / 去 AI 味时用
- unslop-ui：只做最后一遍清理——去 AI 味文案、装饰 chrome（eyebrow、01/02/03 编号、多余 badge / 箭头）与图表杂物，不做版式重设计
- 注意：两者二选一；不与主导 SKILL 同时抢方向
- 文档：各自的 SKILL.md

**huashu-design** △ —— 干什么：用 HTML 做高保真原型、幻灯片、可视化；自带三方向初稿和专家评审
- 注意：**只在用户选了它，或需求确实模糊需要出方向时用**，不默认接管所有视觉活；先问用户；它的评审不得当交付前自检 / 自评分
- 文档：它的 SKILL.md

**其它（不进矩阵，按需取）**
- 主题配色统一（slides / 文档 / 报表 / HTML）→ ○ theme-factory（10 套预设主题 + 可现场生成新主题）
- 图示 / 架构图 / 流程图 / 数据图表补充 → ○ diagram-design（输出 HTML / SVG / PNG，50+ 种；按需读它的 SKILL.md；不算主导设计 SKILL）
- 复杂多组件网页 artifact → ○ web-artifacts-builder；仅 Anthropic 品牌规范 → ○ brand-guidelines
- 移动端 App 屏 → △ design-mobile-apps（用 Sleek；availability = needs-key，要 `SLEEK_API_KEY`，不是开箱可用——没配好先停下说清缺什么、怎么替代；先问用户）

## 二、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

暂无。

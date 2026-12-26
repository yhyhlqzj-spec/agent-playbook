---
name: ai-editing
description: 视频制作 / 剪辑的调度表：按片种 / 需求从流水线清单（pipelines/）选一条参考流程，再按阶段读副手册章、风格包、格式模板与武器库合同卡；核心生产工具 OpenMontage，补充武器 OpenFilm / video-shotcraft / OpenMotion / Popost / remocn / bencho / remotionlab / MOSS TTS 等。覆盖知识讲解、信息流广告、直播录屏粗剪、口播成片、实拍采访长剪、混剪卡点、参考片体检；含多版风格帧、文案与配音（候选 MOSS / 豆包 / 即梦 / Fish / 本地 Piper 等由用户挑）、分镜表式方案、字幕包装与声音层；工具门槛（API key / 登录 / 付费）写清、遇到停下问用户；不承诺转化率、审美高级或卡点极准。
keywords: 剪辑, 剪片, 剪个片, 剪片子, 出片, 成片, 粗剪, 混剪, 卡点, 信息流广告, 直播录屏, 口播成片, 知识讲解, 知识类科普制作, 科普讲解, 科普视频, 原理讲解, 加字幕, 加音效, 音效, 配音, 口播短视频, 口播视频, 包装, 导出成片, 导出视频, video editing, video edit, edit video, montage, short video, short clip, clip, trim video, long recording, recording, subtitle, voiceover, export video, feed ad, 风格帧, 风格方案, 风格定调, 多版风格, 风格帧对比, 项目讨论, 文案方向, 口播文案, 展示内容, 要表现的点, 制作方案, 分镜表, 策划表, 素材盘点, 分镜, 分镜方案, 素材评估, 竖屏科普, 口误, 废话, 审美, 排版, 字体, 版式, 视觉设计, 3D, 三维, Blender, Three.js, remocn, 视频切分, 切镜头, 镜头边界, 场景检测, 拆镜头, 串帧, 片段检查, OpenMontage, OpenFilm, video-shotcraft, OpenMotion, Popost, bencho, remotionlab, MOSS, MOSS TTS, moss-tts, 音色克隆, 音色设计, 配音候选, 声音挑选, 门槛, 需key, API key, 登录墙, 付费工具, 镜头配方卡, 电影感产品片, 组件目录, 免费音效, 调度表, 流水线清单, 流水线, 阶段章, 风格包, 格式模板, 合同卡, 武器卡, ffmpeg, ffprobe, 切段, 转码, 封装, 混音, 响度
when: 用户要做视频时
category: 视频制作
updated: 2026-12-26
---

# AI剪辑 · 调度表

> 参考标准流程，不是指令：可以增删、合并、调序；用什么工具、走哪条线，按当次任务判断。
> 核心生产工具是 **OpenMontage**（默认先看它，按它的流水线 + 阶段导演说明走）；工具与补充武器见武器库 `ai-editing-exp`（合同卡：干什么 / 入口 / 成本 / 门槛 / 何时选 / 配套 skill）。

## 一、何时用 / 何时不用

- **用**：用户要做视频 / 剪片 / 出成片 / 风格帧 / 加字幕 / 配音 / 包装 / 从策划到成片 / 拆解参考片。
- **不用**：单个音频处理；纯文案；从零生成画面（那是生成类的活）。

## 二、调度表（按片种 / 需求选一条流水线清单）

| 片种 / 要做的事 | 流水线清单（先读它） | 对口 OpenMontage 流水线（指路） | 定位 |
|---|---|---|---|
| 没点名片种；知识讲解 / 知识类科普 / 原理讲解 / 动画解说 | `pipelines/explainer.yaml` | animated-explainer | 默认参考标准流程 |
| 信息流广告短视频 | `pipelines/feed-ad.yaml` | hybrid（参考） | 片种候选（先说一声，用户点头再照它走） |
| 直播录屏粗剪 | `pipelines/live-clip.yaml` | clip-factory | 片种候选（先说一声） |
| 口播成片 | `pipelines/talking-head.yaml` | talking-head / avatar-spokesperson | 片种候选（先说一声） |
| 实拍采访 / 单机位口播长剪 | `pipelines/interview-long.yaml` | clip-factory / hybrid（参考） | 片种候选（先说一声） |
| 混剪卡点 | `pipelines/montage.yaml` | documentary-montage | 片种候选（先说一声） |
| 参考片体检 / 拉片 | `pipelines/reference-teardown.yaml` | —（它的参考片分析可借） | 片种候选（先说一声） |
| 其它片型（动画 / 数字人口播 / 角色动画 / 电影感 / 播客改制 / 翻译配音 / 录屏演示 / 长片切条…） | 照 OpenMontage 自带的流水线清单（pipeline_defs）挑对口那条 | 同名 | 按它对口那条走 |

## 三、参考标准流程（5 步调度，不是硬步骤）

1. **选线**：按调度表挑流水线清单（`pipelines/`；模板 `pipelines/_template.yaml`）→ 读它：阶段、产物、可用武器、停点、预算、扩展位。片种候选线命中先说一声，用户点头再照它走；没点名片的，走默认的 `pipelines/explainer.yaml`。
2. **每阶段开工**：先读该阶段的副手册章（`stages/`，开头的**前置表**写着吃上一步产物、读哪个风格包、用哪个附加 skill、可用武器、输出格式）→ 按常驻指令 3) 重跑 `list.mjs --weapons "<下一阶段的任务>"` 查武器 / 附加 skill → 做。
3. **交产物**：按 `formats/` 里对应的格式模板交（如 `formats/scene_plan.md`）；产物按流水线 YAML 的 `artifacts` 走。
4. **停点**：`confirm` 的阶段做完停下给用户看（结论先行：做了什么 / 给用户看什么 / 选项 + 推荐 + 代价 / 下步做什么），用户拍板再往下；`report` 做完说一声就过；`none` 不用停。简单活、用户明确授权合并的，写清跳过哪些确认。
5. **交付**：定版才交（成品 + 路径 / 链接）；阶段可增删、合并、调序，跳过的阶段说一句。

**预算与门槛**：默认 0 元（零密钥路线）；要花钱先问用户（见 YAML 的 `budget`）。工具 / 站点要 API key、登录账号、付费才能用的，先读武器库合同卡「门槛」一行：不绕过、不默默降级，停下说清「不用会怎样 / 用了好在哪 / 大概花多少」，用户定了再走；参考站登录墙同样处理（统一口径见 `references/现场找工具.md`「遇门槛」）。
**口味规矩**：见 `stages/90-taste.md`。

## 四、指路

- 流水线清单 → `pipelines/`（模板 `pipelines/_template.yaml`）
- 阶段章 → `stages/`（01 调研 … 08 交付；口味规矩 `stages/90-taste.md`）
- 风格包 → `styles/`（模板 `styles/_template.md`）
- 阶段产物格式模板 → `formats/`
- 武器卡 / 补充武器 / 核心工具 → 武器库 `ai-editing-exp`
- 整套可选打法 → 武器库「预设」索引（只作候选，先问用户；细节已拆进 `pipelines/` 与 `styles/`）
- 阶段交接（要生画面、写文案 / 脚本、核事实、对标拆解…）→ 按常驻指令 3) 重跑 `list.mjs --weapons "<下一阶段的任务>"`；选中工具块里的配套 SKILL 先读、升级配件逐项过，写进阶段汇报。

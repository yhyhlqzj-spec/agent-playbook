---
name: ai-editing-exp
description: 〈AI剪辑〉的武器库：一、工具与配套（能力 × 工具矩阵 + 合同卡：武器 id / 干什么 / 入口 / 成本 / 门槛 / 何时选 / 配套 skill / 定位）；二、预设索引（只作候选，不直接套用；细节已拆到 pipelines/ 与 styles/）
kind: experience
parent: ai-editing
updated: 2026-12-26
---

# AI剪辑 · 武器库

> 只读当前这本主手册的武器库（别的手册的武器库不读；换手册 = 换阶段再查再读它的）。
> **定位**：**OpenMontage 是核心生产工具**（核心主线，整条成片默认先看它）；它已有的能力对应的现有工具标「**已被覆盖、默认不首选**」（保留不删，用前说明为什么不用主线）；它没有的（OpenFilm、video-shotcraft、MOSS TTS、remocn、bencho、remotionlab、OpenMotion、Popost 等）标「**补充**」；配音候选（豆包 / 即梦 TTS、MOSS TTS 等）并列摆给用户挑，不默认谁。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 必须用 · ○ 可选推荐 · △ 换线先问用户（档位口径见全局 references/现场找工具.md）。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用；预设的流程细节已搬进 `pipelines/` 与 `stages/`，风格搬进 `styles/`，这里只留索引。
> 读法：拿当次需求对矩阵的行 → 看这一行能用谁（按定位与档位分先后、格子写分工）→ 到合同卡读选中那个工具的那块（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 配套 skill / 升级配件）；**先看门槛**——要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级；升级配件过一遍，用不上的说一句为什么；按阶段查武器 → 读对应流水线 YAML 的 `stages[].weapons`。

## 一、工具与配套

**能力 × 工具矩阵**（速查表；行 = 能力 / 需求；列 = 主工具或独立大 SKILL，**首位 OpenMontage 是核心主线、先看它**；列名括注是定位：核心 / 补充 / 已被覆盖 / 配音候选；格 = 档位 + 定位 + 这一格它干什么 / 分工，干不了写 `—`；**同一行几把 ★ 时：首位是默认先看的主线，其它列的 ★ 是各自那条线的对口工具——按当次任务 / 片种挑，不是同一活都要用**）

| 能力（需求） | OpenMontage（核心） | OpenFilm（补充） | Remotion（已被覆盖） | video-shotcraft（补充） | ffmpeg / ffprobe（已被覆盖） | 豆包 / 即梦 TTS（配音候选） | faster-whisper / WhisperX（已被覆盖） |
|---|---|---|---|---|---|---|---|
| 剪片 / 出成片（整条总装） | ★ 核心主线：整条成片默认先看它，按它的流水线 + 阶段导演说明走；它内置 / 已集成的工具直接用，不自己手搓 | ★ 补充：实拍信息流整线总装（真人窗 / 字幕 / 音效 / BGM / 终版 / 导出）——OpenMontage 无专门对口时用它 | ★ 已被覆盖·备选：多素材动效 / 知识讲解 / 纯动效线（手写代码） | ★ 补充（对口时）：电影感产品片（镜头配方卡 / 卡点 / 声音设计） | ○ 已被覆盖·单项可用：整条总装不走它；只做切段 / 拼接 / 转码 / 封装 / 混音这类单项活 | — | — |
| 字幕（关键词 / 中外对照 / 逐字） | ★ 流水线内自动字幕（逐词时间戳 / 烧录；版式按当次风格包要求做） | ★ 补充：自带字幕轨（样式 / 入场动效在它里面做） | ★ 已被覆盖·备选：官方 remotion-captions 在代码里做 | — | ○ 已被覆盖·单项可用：压字幕（ffmpeg-skill caption.py 从 SRT 生成；改一条要重烧整片） | — | — |
| 配音（口播 / 旁白 / 多角色） | ★ 流水线内配音（本地 Piper 免费离线；豆包 / Fish Audio 等按配置；先查内置 TTS 是否可用，不可用走外部 TTS + 转写回喂；候选摆给用户挑，另见下方 MOSS TTS 卡） | — | — | — | — | ○ 配音候选：豆包 / 即梦（豆包带字符级时间戳，即梦按接口核）；与 MOSS / Fish Audio / 本地 Piper 一起摆给用户挑，不默认谁 | — |
| 时间轴 / 字幕对齐（词级时间戳、停顿） | ★ 自带转写（WhisperX）与逐词时间戳，随流水线走 | ○ 补充：自带 | ○ 已被覆盖·备选：画面 / 字幕 / 混音读同一份 timeline | — | ○ ffprobe 查时长 / 帧数 | ○ 配音自带 transcript 就用；不带的另配转写 | ○ 已被覆盖（没有 transcript 时 ★）：转写词级时间戳 / 强制对齐 |
| 转场 / 动效 / 包装（卡片、强调、描线、运动模糊） | ★ 流水线内动效 / 包装（渲染走 Remotion / HyperFrames；可用场景与组件按它的工具清单） | ★ 补充：自带组件（时间线总装里的动效 / 包装） | ★ 已被覆盖·备选：手写 + 升级配件（见下方 Remotion 卡） | ○ 补充：相机运动优先读它的 camera 卡 | — | — | — |
| 素材处理（抽帧、切段、拼接、转码、去气口、封装、混音、响度） | ★ 流水线内剪辑 / 混音 / 调色 / 抽帧（底层 FFmpeg）；只做这批单项活直接走 ffmpeg 列 | — | ○ 渲染导出（remotion-render） | — | ★ 已被覆盖·单项可用：抽帧拼图、按镜头切段（场景检测 → 重编码切割）、拼接、转码、封装、混音、响度 | — | — |
| 参考片体检 / 拉片（切点、抽帧拼图、字幕轴） | ○ 能从参考片起手（拆参考结构 → 改编方案；不等于参考片体检流水线） | — | ○ 取样帧 / 半幅草稿 | — | ○ 抽帧 / 联系表 / 场景检测 | — | ○ 转写字幕时间轴 |
| 镜头语言 / 分镜参考 | ○ 流水线内 scene_plan 分镜 + 创意 skill（镜头语言细例看 video-shotcraft） | — | ○ 官方 skills 的 markup（transitions 等） | ★ 补充：镜头语言 / 审美规则 / 卡点 / 声音设计 | — | — | — |

- **选型**：**整条成片默认先看 OpenMontage ★（核心主线：选它就按它的流水线 + 阶段导演说明走，AI 按当次项目自适应；它内置 / 已集成的工具直接用，不自己手搓）**。按当次任务也可走表里对口的线，由 AI 按任务挑、在方案里说明理由；本机缺依赖 / 没装 / 它的流水线清单里没有对口片型 → 照「缺 SKILL / 工具」停下说清三件事（缺什么 + 建议装什么 / 怎么接 + 影响什么）等用户定，或推荐走对口的线。对口的线：整条实拍信息流 → OpenFilm ★（补充）；多素材动效 / 知识讲解 / 纯动效 → Remotion ★（已被覆盖、备选）；电影感产品片 → video-shotcraft ★（补充，引擎仍走 Remotion）；只做切段 / 转码 / 封装 / 混音 / 响度 → ffmpeg ★（已被覆盖、单项可用）；对已成片只加字幕（含中英两行对照）→ 直接走 ffmpeg 列（ffmpeg-skill ○）；配音 → 声音阶段把候选（MOSS / 豆包 / 即梦 / Fish Audio / 本地 Piper 等）摆给用户挑，不默认谁（候选表见 `stages/03-script.md` 配音挑选停点）；没有带 transcript 的配音 → faster-whisper / WhisperX ★。「其它」块里的 △ 换线 / 换栈备选（OpenMotion、Popost、换整条渲染栈等）按 △ 口径：用户点名或当次任务合适时先问用户再走。
- **定位**（核心 / 补充 / 已被覆盖 / 配音候选）：核心 = 默认首选，它有的能力先看它；补充 = 它没有的，按当次任务对上才用；已被覆盖 = 它已有等价能力的旧工具，保留不删、默认不首选，要用先说明为什么不用主线（删不删等用户点头）；配音候选 = 配音挑选时并列摆给用户挑，不默认谁。

**各工具配套**（合同卡：每个候选一块，只写一次；★ 必须用 · ○ 可选推荐 · △ 换线先问用户）
- 字段：武器 id / aliases / 干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 配套 skill / 定位（按需加升级配件 / 边界 / 文档 / 待验证）。
- **门槛**：写清四件事——免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**OpenMontage** ★（核心主线）
- 武器 id：openmontage
- aliases：OpenMontage、全栈制片、制片流水线、解说视频、知识讲解、动画解说
- 干什么：全栈制片系统（核心主线）：编码 Agent 按流水线 + 阶段导演 skill 调 Python 工具，从调研 → 提案 → 脚本 → 分镜 → 素材 → 剪辑 → 渲染 → 自检跑一条片（解说 / 动画 / 数字人口播 / 角色动画 / 电影感预告 / 长片切条 / 纪录片混剪 / 混合 / 翻译配音 / 播客改制 / 录屏演示 / 真人口播等流水线）；渲染走 Remotion / HyperFrames / FFmpeg，配音含本地 Piper 与豆包 / Fish Audio 等，转写 WhisperX；带本地看板 Backlot（阶段、审批门、花费）和渲染后技术自检（ffprobe、抽帧、音量、字幕流——不判审美 / 内容对错）。选中它就按它的流水线走，AI 按当次项目自适应
- 最佳用法：整条成片先看它——按当次片种选它的流水线，按 `AGENT_GUIDE.md` + 流水线阶段导演说明走；内置 / 已集成的工具直接用，不自造轮子；它的自审关口不引入，需要用户拍板的检查点自己停。
- 入口：仓库 `OpenMontageInc/OpenMontage`、openmontage.video；装法 / 首次启动看仓库 README 与官方安装文档（编码助手接线、Python / Node / FFmpeg 依赖）；没装 → 按「缺 SKILL / 工具」停下说清三件事、等用户同意再装；装法参数不抄进手册
- 成本：开源免费（AGPL-3.0）；默认 0 元零密钥路线（本地 Piper 配音、FFmpeg 等）；按配置用付费 TTS / 生成 API 另计；官方桌面端 Studio 闭源、不在仓库内（免费层 + 积分）
- 门槛：免费路线 = 零密钥：本地 Piper 配音（要先在它里面配好；内置 TTS 未配好时 `tts_selector` 报不可用，口播改走外部 TTS + 转写回喂，按 `stages/03-script.md` 配音挑选停点选）+ FFmpeg 等，可出成片（能力受限）；要云配音 / 生成 API = 按配置填对应服务的 API key + 按量付费；要 Studio 桌面端 = 登录账号 + 积分（闭源、不在仓库内）；要跑它 = 自带编码助手账号（Claude Code / Codex 等）。付费 / 登录后多的是云 TTS、生成 API 与 Studio 功能；大概花多少看所配服务，以各官网为准。
- 何时选：整条成片默认先看它；按当次片种选它的流水线（见 `pipelines/*.yaml` 的 `openmontage` 字段）
- 配套 skill：它的 `AGENT_GUIDE.md`（Agent 操作约定，先读）+ `pipeline_defs/`（YAML 流水线：阶段、工具、验收门）+ `skills/pipelines/`（各阶段导演说明）+ `skills/meta/`（审片 / 检查点）——路径按仓库现状、本机未实测；按当次选中的流水线读对应阶段说明，用到再读
- 定位：核心生产工具（默认主线）
- 边界：默认 guided、多道人工审批；必须有自己的编码助手（Claude Code / Codex 等，用自己账号）；「零付费」仅指不用付费 API key 的受限路线；AGPL-3.0（自用出片一般不受影响，对外分发 / 服务先核）；它的自审关口不引入——检查点只保留停下来给用户看
- 待验证（本机未实测）：中文旁白与字幕、审批暂停 / 恢复、花费、成片质量、与其它线的边界，边用边核（问题回记记忆）

**OpenFilm** ★（补充）
- 武器 id：openfilm
- aliases：OpenFilm、网页写视频、实拍信息流、信息流整线、真人窗
- 干什么：用网页写视频（`film.html`、`window.film`）：动效 / 动画 / 讲解片 / 剪辑 / 导出；实拍信息流整线总装（真人窗、字幕、音效、BGM、终版）
- 最佳用法：整条实拍信息流 / 要时间线总装 + 真人窗 + 现成包装时走它；按它的 openfilm SKILL 流程写 `film.html`、渲染导出。
- 入口：`npx -y openfilm@latest`（它的 openfilm SKILL 里）；流程照它的 SKILL / 文档走
- 成本：未实测（看它文档）
- 门槛：未实测（看它文档）；遇到要 key / 登录 / 付费先停下问用户（不绕过、不默默降级）。
- 何时选：整条实拍信息流；要时间线总装 / 真人窗 / 现成包装，而 OpenMontage 没有专门对口流水线时（补充线，在方案里说明理由）
- 配套 skill：openfilm（已装；先读它的 SKILL.md 再动手）
- 定位：补充（实拍信息流整线总装）

**Remotion** ★（已被覆盖）
- 武器 id：remotion
- aliases：Remotion、React 视频、代码渲染视频、纯动效、多素材动效
- 干什么：React 代码渲染视频引擎；知识类 / 多素材动效讲解 / 纯动效主线
- 最佳用法：手写代码做纯动效 / 知识讲解时用 React 组件渲染；按阶段读官方子 SKILL，升级配件合适的装进项目本地。
- 入口：Remotion 官方文档（`remotion.dev/templates`、`remotion.dev/docs/resources`）；工程里 `npx remotion add @remotion/<包>` 装升级配件
- 成本：本地渲染免费；许可看 remotion-license（个人与 ≤3 人组织免费）；云渲染另计
- 门槛：免费路线 = 本地渲染 + 个人与 ≤3 人组织许可免费，能出成片；要云渲染（Remotion Lambda 等）= 云账号 + 按量另计；>3 人组织商用要看 remotion-license 商业许可；具体价格以官网为准。
- 何时选：手写代码做纯动效 / 知识讲解（备选）；OpenMontage 渲染走 Remotion 时它的配套 skill 用得上；已被覆盖、默认不首选（用前说明为什么不用主线）
- 配套 skill：Remotion 官方 skills——先读入口 `remotion-best-practices`（它分流），**到了哪个阶段就读哪个子 SKILL**：新工程 `remotion-create` / 画面动画 `remotion-markup` / 字幕 `remotion-captions` / 导出 `remotion-render` / 预览 `remotion-studio` / 可编辑结构 `remotion-interactivity` / 媒体 `remotion-multimedia`（只读入口不算；阶段报告写清读了哪些）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方包，版本与 `remotion` 锁同一号（如 4.0.550），`npx remotion add @remotion/<包>` 装进项目本地 `node_modules`
  - 转场 → `@remotion/transitions`（TransitionSeries 现成转场：淡入淡出 / 滑入 / 擦除…）
  - 文字出框 / 字号自适应 → `@remotion/layout-utils`（算字宽、fitText）
  - 拖影 / 运动模糊 → `@remotion/motion-blur`（Trail / CameraMotionBlur）
  - 描线 / 沿线运动 → `@remotion/paths`
  - 复杂时间线（分段 / yoyo / stagger）→ `@remotion/gsap`（`useGsapTimeline()`；要同行另装 `gsap`）
  - CSS 动画 / 变换辅助 → `@remotion/animation-utils`
  - 3D → `@remotion/three`（要另装 `three` + `@react-three/fiber`；要做 3D 才装）
  - 装法：轻量那几个（transitions / layout-utils / motion-blur / paths / animation-utils + gsap、gsap）按分镜预告的场景先装对口的，拿不准再整套装；一次只用上一两件也正常，没用上的写一句为什么
  - 组件库另算：官方 Elements（45 个现成组件，标题 / 背景 / 图表…）走官方 `remotion-elements` skill（`npx remotion elements use <url>`），不是上面这种 npm 配件包
- 定位：已被覆盖、默认不首选（保留作备选；OpenMontage 渲染也走 Remotion）
- 文档 / 网站：Remotion 官方文档、`remotion.dev/templates`、`remotion.dev/docs/resources`；社区组件目录 remocn（https://remocn.dev，MIT，未实装验证）

**video-shotcraft** ★（补充）
- 武器 id：video-shotcraft
- aliases：video-shotcraft、镜头配方卡、电影感产品片、镜头语言、相机卡、声音设计
- 干什么：用 Remotion 做电影感产品视频 / 镜头语言：镜头配方卡、审美规则、卡点、声音设计；交付后可开浏览器工作台 Motion Workbench（镜头 / 转场 / 字幕 / 音效分轨改），可选导出剪映草稿（镜头 / 字幕 / SFX / BGM 分轨；官方仅 macOS 实测，Windows 未验证）
- 最佳用法：做电影感产品片 / 查镜头语言细例 / 相机运动时读它的镜头配方卡与规则；引擎走 Remotion，卡点用它的节拍脚本 + 方法论；交付后可用 Motion Workbench 分轨改或导出剪映草稿（Windows 未验证）。
- 入口：它的 SKILL.md（流程照它走；验收 / 推广话术不照搬）；没装按「缺 SKILL / 工具」停下说清三件事
- 成本：未实测（看它文档）
- 门槛：未实测（看它文档）；遇到要 key / 登录 / 付费先停下问用户。
- 何时选：对口时——电影感产品片、找镜头语言细例、相机运动优先读它的 camera 卡（换画幅要整表重标只在个别卡写明，如 cursor-flyover；不是每张卡通用，按当次画布 / 画幅核）
- 配套 skill：它自己的 SKILL.md；搭配：引擎走 Remotion；卡点走它的节拍分析脚本 + 卡点方法论（依赖另装）
- 定位：补充

**ffmpeg / ffprobe** ★（已被覆盖·单项可用）
- 武器 id：ffmpeg
- aliases：ffmpeg、ffprobe、切段、转码、封装、抽帧、混音、响度、去气口、压字幕
- 干什么：抽帧拼图、音轨、规格帧数；按镜头切段（场景检测 → 重编码切割，不用流拷贝）；封装、混音、响度
- 最佳用法：只做切段 / 转码 / 封装 / 混音 / 响度 / 抽帧 / 压字幕这类单项活直接走命令行；整条成片的底层由 OpenMontage 调它。
- 入口：系统命令行 `ffmpeg` / `ffprobe`
- 成本：免费开源
- 门槛：无（免费开源本地命令行，无需 key / 登录）；配套 ffmpeg-skill 的转写要另装本地语音引擎（免费离线、需装依赖）。
- 何时选：只做切段 / 转码 / 封装 / 混音 / 响度 / 抽帧 / 压字幕这类单项活；或 OpenMontage 流水线内底层用到（整条总装不走它）
- 配套 skill：ffmpeg-skill ○（本地一条链：切段、去气口、重构图、压字幕、图文包装、导出、check 验规格、look 抽帧看图；整片响度默认不做——用户要求或规格写了目标才做，4.0+ 平台预设 / 模板默认按平台目标校正响度、只量不改要显式关；转写要另装本地语音引擎、不是默认开；review 页是本地快照：点片段 / 字幕写返修指令、复制给 Agent 重渲，不是在线直接改；改一条字幕要重烧整片）
- 定位：已被覆盖、默认不首选；单项可用
- 文档：ffmpeg / ffprobe 官方文档

**豆包 / 即梦 TTS** ○（配音候选）
- 武器 id：tts
- aliases：豆包 TTS、即梦、AI 配音、语音合成、口播配音、旁白配音
- 干什么：云配音候选之一（中文自然、音色多）；豆包带字符级时间戳，即梦按接口核
- 最佳用法：要云配音 → 选能同时吐时间标记 / transcript 的；豆包走 OpenMontage 内置 `doubao_tts`（`DOUBAO_SPEECH_API_KEY`，默认开时间戳）或各自 API；整篇一段 text 一次出；选定写进 `formats/script.md`。
- 入口：各自文档；OpenMontage 内置 `doubao_tts`（豆包）；即梦按各自接口
- 成本：云 TTS 按量计费 / 额度（以官网 / 控制台为准）
- 门槛：免费额度看各自活动（以官网为准）；要 **API key + 登录账号**（豆包 `DOUBAO_SPEECH_API_KEY` + 火山 / 豆包账号，即梦按各自账号）；付费 / 充值后多的是更高并发、更多音色与用量；价格以官网 / 控制台为准。
- 何时选：AI 配音候选之一——声音阶段和 MOSS / Fish Audio / 本地 Piper 一起摆给用户挑（见 `stages/03-script.md`），用户选中再用，不默认。
- 配套 skill：—
- 定位：配音候选（不默认首选）

**MOSS TTS** ○（补充·配音候选）
- 武器 id：moss
- aliases：MOSS、MOSS TTS、moss-tts、mosi、mosi.cn、音色克隆、声音克隆、音色设计、语音合成、AI 配音、口播配音、旁白配音
- 干什么：云配音候选（moss-tts 系列：2.0 Flash / 2.0 Pro 预览、1.5 Flash、1.0 Pro、多人 `moss-ttsd-1.0`）：中文口播自然，支持音色克隆 / 音色设计、`[pause Ns]` 停顿、拼音 / IPA 指定读音；2.0 Flash 可设目标时长，Pro 不支持。
- 最佳用法：先备好 `voice_id`（音色克隆 / 音色设计走它的音色设计接口或注册已有音色——不接受内联参考音频）；整篇一段 text 一次出；要控时长选 2.0 Flash 设 `expected_duration_sec`；不带字幕时间戳——要字幕轴另配转写（faster-whisper 等免费本地，或它家 `moss-transcribe-diarize-pro`）。
- 入口：mosi.cn（API）/ platform.moss.cn/docs（官方文档）；合成 `POST /v1/audio/speech`，音色设计 `POST /v1/audio/voice/generations`
- 成本：按字符计费——`moss-tts-2.0-flash-preview` / `moss-tts-2.0-pro-preview` ¥0.20 / 万字符；`moss-tts-1.5-flash`（官方推荐）/ `moss-tts-1.0-pro` / `moss-ttsd-1.0` ¥2 / 万字符；音色设计 ¥0.20 / 万字符；转写 `moss-transcribe-diarize-pro` ¥2 / 小时（最长 60 分钟）；新用户注册送 30 积分（30 天有效）；以官网 / 控制台为准。
- 门槛：免费路线 = 新用户注册送 30 积分（30 天有效，只能先试一点；以官网为准），没有免费离线路线；正式用要 **API key**（mosi.cn 注册 / 控制台获取，环境变量名按当次接入定）+ 登录账号 + 充值；付费后多的是不限量的语音合成 / 音色设计 / 多人配音 / 转写。遇到要 key / 充值停下问用户，不绕过、不默默降级。
- 何时选：AI 配音候选之一（要中文口播、音色克隆 / 设计，或用户点名 MOSS 时）；声音阶段和其他候选一起摆给用户挑（见 `stages/03-script.md` 配音挑选停点），不默认。
- 配套 skill：—
- 定位：补充（配音候选）
- 待验证：本机端到端实测（音色质量、与豆包 / Fish / 本地 Piper 对比）、字幕转写接法；官方文档 2026-12-25 已核

**faster-whisper / WhisperX** ○（已被覆盖；没有 transcript 时 ★）
- 武器 id：whisper
- aliases：转写、语音转文字、词级时间戳、字幕对齐、强制对齐、faster-whisper、WhisperX
- 干什么：没有 transcript 时转写词级时间戳 / 强制对齐
- 最佳用法：配音自带 transcript 时直接用、不重跑；不带 transcript（MOSS / Piper / 部分 Fish）或参考片体检时，跑本地转写拿词级时间戳 / 强制对齐；OpenMontage 自带 WhisperX 时沿主线。
- 入口：各自文档
- 成本：本地开源免费（要自己装）
- 门槛：无（本地开源免费，无需 key / 登录）；要装依赖 / 下模型（占磁盘，较大模型可能几百 MB–GB 级，先问用户）。
- 何时选：没有带 transcript 的配音时（如选 MOSS / Piper / 不带时间戳的 Fish）；OpenMontage 自带转写（WhisperX），优先走主线
- 配套 skill：—
- 同类备选：whisper-webgpu、Whisper / whisper.cpp、FunASR、SenseVoice（转写）；stable-ts、aeneas、MFA（对齐）
- 定位：已被覆盖；没有 transcript 时 ★

**其它（不进速查表，按需取）**

**Three.js**（已被覆盖）
- 武器 id：threejs
- aliases：Three.js、3D、三维、three.js
- 干什么：3D 渲染库；进 Remotion 走 `@remotion/three`（要另装 `three` + `@react-three/fiber`）
- 最佳用法：要在视频里做 3D 时，进 Remotion 走 `@remotion/three`，另装 `three` + `@react-three/fiber`。
- 入口：threejs.org
- 成本：免费开源
- 门槛：无（免费开源本地 npm 包，无需 key / 登录）。
- 何时选：要在视频里做 3D 时
- 配套 skill：—
- 定位：已被覆盖

**Blender**（补充）
- 武器 id：blender
- aliases：Blender、3D 建模、三维渲染
- 干什么：3D 建模 / 渲染；渲出的素材进 OpenMontage / Remotion / OpenFilm / ffmpeg
- 最佳用法：要 3D 建模 / 渲染素材时用，渲出的素材再进 OpenMontage / Remotion / OpenFilm / ffmpeg。
- 入口：blender.org
- 成本：免费开源（要装先问用户）
- 门槛：无（免费开源本地软件，无需 key / 登录）；安装属改环境，先问用户。
- 何时选：要 3D 渲染素材时
- 配套 skill：—
- 定位：补充（待核）

**HyperFrames**（已被覆盖·主线内部可用）
- 武器 id：hyperframes
- aliases：HyperFrames、渲染器、渲染栈
- 干什么：另一套渲染方式；OpenMontage 流水线里可直接当渲染器用（属主线内部，不算换栈）
- 最佳用法：走 OpenMontage 时可直接在它的流水线里当渲染器用（属主线内部），走它自带的 compose 工具调用；若它调 `npx` 在线解析不通，直接用同一 CLI 的本机离线入口（node 跑它包里的 bin）做 lint / check / snapshot / render，结果一致；脱离主线单拿它当渲染栈才算换线，先问用户。
- 入口：看它文档
- 成本：看它文档
- 门槛：未实测（看它文档）；在 OpenMontage 内部使用时随主线配置；单独当渲染栈遇到 key / 登录 / 付费停下问用户。
- 何时选：走 OpenMontage 时它内部可直接用；脱离主线单拿它当渲染栈才算换线 → 先问用户；已试暂不换，留备选
- 配套 skill：—
- 定位：已被覆盖

**OpenMotion**（补充·△ 换线先问·⚠️ 未验证）
- 武器 id：openmotion
- aliases：OpenMotion、参考片复刻、模板改编、动效片、Motion.md
- 干什么：Agent 驱动的全栈视频工作室（HTML/CSS/JS 写视频）：参考视频 / 链接（链接打不开时要自己给片子与时间码）→ Motion.md 拆解（镜头顺序、时长、转场、声音落点）并可复刻成可编辑工程；模板改编；原创动效片导演；Studio 里改时间线 / 字幕 / 素材并导出 MP4；图片 / 视频 / 音乐 / TTS 用 Studio 的 Model Gateway + BYOK 生成；仓库另有 100+ 个可选动效 / 风格配方 skill（library/skills，多为配方草稿、尚无成片对照）。另一套独立工具，和核心主线 OpenMontage 不是一家
- 最佳用法：参考片复刻成可编辑工程 / 模板改编 / 原创动效片时用它；先读 `openmotion` 入口，按工作流读对应子 skill；参考视频链接打不开时自己给片子与时间码。
- 入口：仓库 `nexu-io/openmotion`（Apache-2.0）；官网 / 模板库 open-design.ai（300+ 篇线上 Motion.md 复刻指南）；接入形态：云端版 / 桌面端 / 本地源码（本地源码除 Node + FFmpeg 外还要 Chrome/Chromium；Node 版本 README 两处写得不一样，以正文为准）；Agent 可走云端 MCP（OAuth）或本地 MCP / CLI；装法、MCP 配置与工具清单看它 README 与官方安装文档
- 成本：开源（Apache-2.0）；云端 / BYOK 生成按模型另计（未实测）
- 门槛：免费路线 = 本地源码版（Apache-2.0，要 Node + FFmpeg + Chrome/Chromium）；要登录 = 云端版 / 云端 MCP（OAuth）；要 API key + 付费 = Studio 的 Model Gateway + BYOK 生成（按模型计费，未实测）。免费 / 登录 / 付费后的差别以它文档为准；遇到门槛停下问用户。
- 何时选：换线先问用户——参考片复刻成可编辑工程 / 模板改编 / 原创动效片
- 配套 skill（核心 5 个制作入口 + 入口 / 媒体，用到再读）：`openmotion`（入口：首次用 / 选工作流）/ `openmotion-recreate`（参考片复刻成可编辑工程）/ `openmotion-template-to-video`（模板改编）/ `openmotion-director`（原创动效片：叙事、动作、声音、审片）/ `openmotion-production`（改现有工程、预览、排错、导出）/ `openmotion-video-to-template`（做成可复用模板）；另有 `openmotion-media`（单项素材生成）；`openmotion-design`、`openmotion-game` 非剪辑主线
- 定位：补充（△ 换线先问）
- 待验证：本机接入方式（云端 / 本地）与实测出片效果；与 OpenMontage / Remotion / OpenFilm 的边界等测完再定

**Popost**（补充·△ 换线先问·⚠️ 部分已试、其余未验证）
- 武器 id：popost
- aliases：Popost、爆款复刻、社媒链接复刻、参考片复刻、剪映草稿
- 干什么：社媒爆款复刻工具——Agent Skill + CLI，两条入口：贴社媒链接（14 个平台）→ 云端 popost.ai 解析成 PostBundle；本地参考片 → 本机量测出草稿工程（不用账号）；按参考结构复刻视频或图文轮播，交付 MP4 / 可编辑工程 / 图片；本地 Studio 可写剪映专业版 / CapCut 草稿（同机，复杂效果按段烘焙、字幕样式要在剪映里重设）；模板以图文 / 轮播配方为主（199 套社区配方 + 5 套通用）
- 最佳用法：贴社媒链接（14 平台）复刻 → 云端 popost.ai 解析成 PostBundle；本地参考片复刻 → 本机量测出草稿工程（不用账号）；要剪映草稿走本地 Studio（同机，复杂效果按段烘焙）。
- 入口：仓库 `PopostAI/popost`、popost.ai
- 成本：本地编辑 / 渲染 / 基础导出可无账号；链接解析与托管模型走 popost.ai 云端，要账号 + 积分
- 门槛：免费路线 = 本地参考片复刻 / 本机编辑 / 渲染 / 基础导出，可无账号出 MP4（已试：保留原片模式有声，默认静帧重建模式无音轨）；要登录账号 + 付费 / 积分 = 链接解析与托管模型（云端 popost.ai）、托管配音 / 生成 / 转写；付费 / 登录后多的是 14 平台链接解析、模板配方与托管模型。价格 / 积分以 popost.ai 为准（未实测）；遇到门槛停下问用户。
- 何时选：换线先问用户——社媒链接复刻 / 本地参考片复刻
- 配套 skill：它的 `popost` SKILL.md（贴链接复刻 / 模板改编；用到再读；要求点名后整条流程走 Popost）
- 边界：许可 = Apache 2.0 + 附加条款（组织内用、给客户交片可；对外 SaaS / 多租户、商业分发要书面授权；不得去品牌标识）；与参考片体检的量测 / 重建重叠，但替代不了人工复核
- 已试（定性）：本地参考片复刻路线可无账号出 MP4（保留原片模式有声，默认静帧重建模式无音轨）
- 待验证：链接解析耗时与积分；模板配方与托管配音 / 生成 / 转写；复刻后改稿体验；剪映草稿导出与重开后可编辑性；与 OpenMontage / OpenFilm / Remotion 的真实对比
- 定位：补充（△ 换线先问）

**remocn**（补充）
- 武器 id：remocn
- aliases：remocn、组件目录、现成组件、Remotion 组件
- 干什么：Remotion 社区组件目录（现成组件）
- 最佳用法：找现成 Remotion 组件时去 remocn.dev 翻，组件按 MIT 授权逐条核（未实装验证）。
- 入口：https://remocn.dev
- 成本：免费（MIT，未实装验证）
- 门槛：无（免费浏览，MIT）；装进项目时按 npm 本地依赖处理（免事先批准，报备）。
- 何时选：找现成 Remotion 组件时
- 配套 skill：—
- 定位：补充

**bencho**（补充）
- 武器 id：bencho
- aliases：bencho、免费音效、音效库、音效素材、成片参考
- 干什么：Bencho 免费音效；bencho.dev 也是真实成片参考（社群，非官方）
- 最佳用法：找免费音效 / 看真实成片参考时上 bencho.dev 实际打开看（不用判断代替访问、不静默跳过）；43 个免费 block 免登录可看 Code；复用用户已有标签页、不新开注册。
- 入口：bencho.dev
- 成本：免费（授权逐条核）；Pro / 付费另计
- 门槛：免费路线 = 43 个免费 block 免登录可看 Code、免费音效（授权逐条核）；要登录 = `Add to bench`、Bencho MCP；要付费 = Pro blocks（200+，年费 / 买断两种，价格以站点为准）；登录 / 付费后多的是 200+ Pro blocks 与 MCP。遇登录墙让用户自己登录（不找账号、不绕过），并说清不登录 / 不参考会明显影响最终效果；付费告诉用户但不强迫，不充钱就用免费部分；打不开 / 限流说清卡在哪、要用户做什么，等解决再继续；它只是搜集弹药 / 找写法，后续按当次能用的材料做。
- 何时选：找免费音效 / 看真实成片（登录墙让用户自己登）
- 配套 skill：—
- 定位：补充

**remotionlab**（补充）
- 武器 id：remotionlab
- aliases：remotionlab、成片参考、真实成片、参考片库
- 干什么：真实成片参考（社群，非官方）
- 最佳用法：看真实成片、找审美参考时上 remotionlab.com 实际打开看（不用判断代替访问、不静默跳过）；详情页能看部分代码，复用用户已有标签页、不新开注册。
- 入口：remotionlab.com
- 成本：免费（浏览部分代码）；完整源码要登录账号
- 门槛：免费路线 = 详情页看部分代码；要登录 = 完整源码要登录账号（Clerk：GitHub / Google / 邮箱，用户自己登）；未提付费（以站点为准）；登录后多的是完整源码。遇登录墙让用户自己登录（不找账号、不绕过），并说清不登录 / 不参考会明显影响最终效果；打不开 / 限流说清卡在哪、要用户做什么，等解决再继续；它只是搜集弹药 / 找写法，后续按当次能用的材料做。
- 何时选：看真实成片、找审美参考
- 配套 skill：—
- 定位：补充

**动效检查器**（用户明确要求检查才用）
- 武器 id：checkers
- aliases：动效检查、质检、remotion-lint、remotion-qa、mographc、Frame Lens
- 干什么：动效检查提示
- 最佳用法：用户明确要求检查时才用（mographc / remotion-lint / remotion-qa / Frame Lens），只当提示器不当权威。
- 入口：mographc、remotion-lint、remotion-qa、Frame Lens
- 成本：看各自工具
- 门槛：看各自工具（未实测）；遇到要 key / 登录 / 付费停下问用户。
- 何时选：用户明确要求检查才用；只当提示器不当权威
- 配套 skill：—
- 定位：补充（用户明确要求才用）

**字体 / 图标 / 插画 / 音效资源**（补充资源）
- 武器 id：assets
- aliases：字体、图标、插画、音效、免费素材、思源、Noto、Lucide、Freesound
- 干什么：找字体、图标、插画、音效
- 最佳用法：素材阶段找字体 / 图标 / 插画 / 音效时用；优先 OFL / 免费可商用来源，授权逐条核。
- 入口：字体：思源 / Noto（OFL 可商用）；图标 / 插画 / 音效：Lucide、unDraw、Kenney、Freesound（逐条核授权）、Pixabay（核官网许可）、Bencho 免费音效
- 成本：免费 ≠ 可商用，授权拿不准先核
- 门槛：多数免费、免登录下载（思源 / Noto、Lucide、unDraw、Kenney、Freesound、Pixabay）；Freesound / Pixabay 部分素材或下载可能要登录账号，Bencho 见 bencho 卡；免费 ≠ 可商用，授权拿不准先核；付费 / 授权不明先问用户。
- 何时选：素材阶段找资源时
- 配套 skill：—
- 定位：补充

**方法参考 skill**（补充·只借方法，不作渲染 / 交付入口）
- 武器 id：method
- aliases：方法参考、导演流程、分镜方法、动效方法、video-director、motion-designer、motionmaxxing
- 干什么：导演流程 / 分镜 / 动效方法
- 最佳用法：写分镜、找动效逻辑时只借方法（video-director 导演流程 / 分镜、motion-designer 代码动效 / beat map、motionmaxxing motion graphics），不作渲染 / 交付入口。
- 入口：—（只借方法，不作渲染 / 交付入口）
- 配套 skill：video-director（导演流程 / 分镜）、motion-designer（代码动效 / beat map）、motionmaxxing（motion graphics）
- 成本：免费（本机已装 skill）
- 门槛：无（本机已装 skill，免费；无需 key / 登录）。
- 何时选：写分镜、找动效逻辑时只借方法
- 定位：补充

**换渲染栈备选**（△ 换栈先问）
- 武器 id：stack
- aliases：换渲染栈、Motion Canvas、Revideo、lemo-opuscar、anime.js
- 干什么：换整条渲染栈的备选
- 最佳用法：换栈前先问用户；只在用户点名或现栈确实不合适时考虑（HyperFrames 已试暂不换、留备选；Motion Canvas / Revideo / lemo-opuscar / anime.js v4）。
- 入口：HyperFrames（已试暂不换，留备选）/ Motion Canvas / Revideo / lemo-opuscar / anime.js v4
- 成本：看各自文档
- 门槛：看各自文档（未实测）；换栈先问用户；遇到 key / 登录 / 付费停下问用户。
- 何时选：换栈先问用户
- 配套 skill：—
- 定位：补充（△ 换栈先问）

## 二、预设（只作候选：查到告知用户「有可选预设，要不要用」，用户选了才参考，不直接套用）

> 预设原本的流程细节已搬进 `pipelines/`（流水线清单）与 `stages/`（阶段章），风格搬进 `styles/`（风格包），产物模板在 `formats/`；这里只留索引与一句话摘要。工具按上文选型句：默认先看 OpenMontage 核心主线；按当次任务也可走表里对口的线。

- **P01 信息流广告短视频**（A01–A05：钩子—卖点—转化、信息密度分层、包装三层、中英两行字幕、节奏卡点）→ 流水线 `pipelines/feed-ad.yaml`；风格 `styles/feed-ad.md`
- **P02 直播录屏粗剪**（L01–L03：语义完整高光提取、无旁白时间线、听不清处补字幕）→ `pipelines/live-clip.yaml`
- **P03 口播成片**（O01–O03：跟拍画面组织、气口删留、包装层级）→ `pipelines/talking-head.yaml`
- **P04 实拍采访 / 单机位口播长剪**（O04–O09：路线四选一、逐句 EDL、单机位画面、字幕与重对轴、声音、待定字）→ `pipelines/interview-long.yaml`
- **P05 知识讲解 / 知识类科普制作**（8 阶段、配方表、制作口径、录屏讲解、口播出镜、清单式科普）→ 已并入默认流程 `pipelines/explainer.yaml`；配方表 `stages/04-scene-plan.md`；制作口径 `stages/06-edit.md`
- **P06 混剪卡点**（M01–M03：节拍落点、转场强度分级、少字幕落点）→ `pipelines/montage.yaml`
- **P07 参考片体检（拉片 / 拆解）**（三层分工 + 人工复核点）→ `pipelines/reference-teardown.yaml`
- **P08 风格帧驱动成片（通用流程示例）** → 已并入默认流程 `pipelines/explainer.yaml`；风格帧附表 `formats/proposal_packet.md`；分镜表 `formats/scene_plan.md`；口味规矩 `stages/90-taste.md`

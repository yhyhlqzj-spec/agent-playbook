---
name: ai-editing-exp
description: 〈AI剪辑〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: ai-editing
updated: 2026-12-28
---

# AI剪辑 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要写文案 / 脚本、AI 生成画面、AI 配音语音，按武器表最后三行的《写作》/《AI生成》/《AI语音》手册去读那几本的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段摆给用户挑；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 这一步它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill / 升级配件）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent ai-editing`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本矩阵按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（加工 → 字幕 → 转写 → 看片校验 → 增强 → 配乐音效 → 素材 → 3D → 图表动画 → 录屏 → 文案 / 口播稿 / 脚本（写作） → 设计系统 / 版式审美 → 成片 → 生成 / 语音；末尾一列门槛 / 成本）。`工具简介` 列 = 一句话说清这个武器是干什么的（小白也能看懂）。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在**这一列这个功能**下能干的活 + 门槛短标（`key: …` / `免 key`）；干不了写 `—`。表后 `- 选型（功能）：…` 说清什么情况挑谁。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `video-director`、`motion-designer`、`motionmaxxing`、`frontend-design` 等设计 SKILL）、手册型武器（《写作》手册、《AI生成》手册、《AI语音》手册）。不是武器：素材站 / 参考站 / 组件站（→「通用配套」）、换渲染栈 / 换工具栈备选（→「备选」）、配套 skill（挂工具卡下）。
> **不设上限**：能干这个功能的工具都列出来。

**功能 × 武器矩阵（整本一张：37 行 × 39 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 剪辑（切段 / 拼接 / 去气口 / 换画幅） | 调色 | 音频处理（混音 / 响度 / 降噪） | 转码 / 封装 | 字幕生成 / 烧录 | 取已有字幕 | 本地转写 / 词级时间戳 | 云端转写 | 人脸跟踪 / 构图数据 | 看片 / 抽帧 / 出片校验 | 人脸 / 肤质增强 | 抠图 / 去背景 | 超分 / 放大 | 配乐（整曲 / 器乐） | 配乐跟画面 / 剪辑点 | 带人声 / 歌词歌曲 | 音效 / SFX | 音乐节拍混剪 | 下载参考视频 / 字幕 | 按段落选片 / 语料库检索 | 3D 世界 / 地形飞越 | 单个 3D 资产（道具 / 角色） | 资产库 / GLTF 导入 | 视频里用 3D / 渲染 | 代码高亮图 | 数学公式 / 演算动画 | 录屏（自动 / 专业） | 文案 / 口播稿 / 脚本（写作） | 设计系统 / 版式审美 | HTML/CSS/GSAP 动效片 / 渲染器 | 整条实拍信息流 / 总装 | 纯动效 / 知识讲解 | 电影感产品片 / 镜头语言 | 参考片复刻 / 社媒爆款 | AI 生成画面 | AI 配音 / 语音 | 门槛 / 成本 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|---|
| ffmpeg / ffprobe | 剪视频的万能命令行 | ○ 切段 / 拼接 / 去气口 / 换画幅 / 展示卡 / 兜底（免 key；改画幅 / 人脸跟踪配 opencv / mediapipe） | ○ 调色（滤镜） | ○ 音频增强 / 混音 / 响度 / 降噪 | ○ 转码 / 封装 | ○ 加字幕 / 烧录字幕 / 压字幕 / 软字幕混流（免 key；样式烧字幕走 Remotion） | — | — | — | — | ○ 抽帧 / 截图、场景 / 镜头切点、时长 / 音频 / 规格校验（ffprobe；免 key） | ○ 整帧磨皮 / 锐化 / 提亮 / 降噪（滤镜，不做人脸定位；眼部增强配 opencv / mediapipe） | ○ 绿幕 chromakey 抠像 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 快速 / 自动化录屏：录屏 / 录区域 / 录声（免 key） | — | — | — | — | — | — | — | — | — | 免费本地；免 key |
| BMTS-Lite | 跟着音乐节拍自动混剪 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ★ 一首音乐 + 多段素材自动卡点混剪、自动画幅 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（Python 3.11 环境） |
| faster-whisper / WhisperX | 本地把语音转成文字 | — | — | — | — | — | — | ○ 本地转写 / 词级时间戳 / 强制对齐 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip 依赖 + 模型权重） |
| Azure Speech | 云端语音转文字 | — | — | — | — | — | — | — | ○ 词级时间戳、多语种自动识别、说话人分离（key: AZURE_SPEECH_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：AZURE_SPEECH_KEY + REGION / ENDPOINT |
| DashScope ASR | 阿里云语音转文字 | — | — | — | — | — | — | — | ○ 中英识别、词级时间戳，适合字幕对齐（key: DASHSCOPE_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：DASHSCOPE_API_KEY；音频须公网 URL |
| Mistral | Mistral 的语音转文字 | — | — | — | — | — | — | — | ○ Voxtral 转写：分段 / 说话人 / 上下文偏置（key: MISTRAL_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：MISTRAL_API_KEY |
| youtube-transcript-api | 拉 YouTube 现成字幕 | — | — | — | — | — | ○ 拉 YouTube 已有字幕 / 自动字幕，不用下视频 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip）；免 key |
| opencv / mediapipe | 识别人脸位置和眼部 | — | — | — | — | — | — | — | — | ○ 逐采样帧人脸检测：主脸框 bbox + 置信度，供自动重构 / 构图（无姿态 / 关键点） | — | ○ 眼部增强：去黑眼圈、提亮、锐化 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip） |
| rembg | 一键去背景 | — | — | — | — | — | — | — | — | — | — | — | ○ 抠图 / 去背景：透明底、纯色换背景 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip） |
| ElevenLabs | AI 生成配乐和音效 | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 整曲人声 / 器乐配乐，自定 3–600 秒（key: ELEVENLABS_API_KEY） | ○ 传视频，按画面生成同步配乐与音效，可分出多轨（key: ELEVENLABS_API_KEY） | — | ○ 随画面同步生成音效，可分出多轨（key: ELEVENLABS_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：ELEVENLABS_API_KEY |
| Google Lyria | AI 生成器乐配乐 | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ Lyria 文生器乐 / 风格配乐（key: GEMINI_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：GEMINI_API_KEY / GOOGLE_API_KEY |
| Suno | AI 写歌 | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 器乐 / 任意流派（key: SUNO_API_KEY） | — | ○ 完整歌曲（人声 + 歌词），可用时长 / 模型档位以官网为准（key: SUNO_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：SUNO_API_KEY（渠道：sunoapi.org 第三方） |
| MiniCut | 超分、配乐、音效一把抓 | — | — | — | — | — | — | — | — | — | — | — | — | ○ 成片超分 / 放大（MiniCut CLI 调 Topaz 云端；按 credits 计费） | ○ 按提示词生成配乐（MiniCut 账号下的 Lyria） | ○ 本地按剪辑点配乐，不加 credits | ○ Lyria 模型，可带唱（MiniCut 账号） | ○ 文字生成 0.5–22 秒单条音效 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 按 credits 计费（MiniCut CLI）；先报价确认 |
| yt-dlp | 下载网上的视频 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 按 URL 下载视频 / 音频 / 元数据 / 网站已有字幕文件 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip；YouTube 还要 Deno） |
| CLIP | 按文字找片段 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 文本到片段排序、视觉 kNN、MMR 去重（要先有语料库） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（numpy / transformers / torch）；首跑下权重 |
| Three.js | 网页里做 3D 画面 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 代码里写 3D 场景（Remotion 走 @remotion/three） | — | ○ 可直接加载 GLTF / PBR 资产 | ○ 进 Remotion 渲染 3D 画面 | — | — | — | — | — | — | — | — | — | — | — | — | 免费开源 npm；免 key |
| Blender | 3D 建模渲染软件 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 建模 / 渲染大场景素材 | ○ 建模（手工做 3D 资产） | — | ○ 渲出的素材进剪辑线 | — | — | — | — | — | — | — | — | — | — | — | — | 免费开源软件；免 key；装前先问用户 |
| Atlas Cloud | 文字生成 3D 模型 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 文生带贴图 PBR GLB（key: ATLASCLOUD_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：ATLASCLOUD_API_KEY |
| Meshy | 文字 / 图片生成 3D 模型 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 文生 / 图生 / 多视图转 3D，草稿档便宜（key: MESHY_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：MESHY_API_KEY（需付费套餐 + credits） |
| fal.ai | 3D 模型和配乐 API | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 定时长器乐配乐（ElevenLabs Music 经 fal）（key: FAL_KEY） | — | — | — | — | — | — | — | ○ 图生 / 文生 3D（Hunyuan Rapid：OBJ + 独立贴图 / MTL）、多物体重建（SAM 3D Objects：带贴图 GLB）（key: FAL_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：FAL_KEY |
| Pygments | 代码出高亮图 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 带主题 / 行号 / 标题的代码卡片图 | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip） |
| manim | 数学公式动画 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ ManimCE 数学 / 公式动画：写 Python 场景代码出片 | — | — | — | — | — | — | — | — | — | — | 免费本地（pip；要 FFmpeg + LaTeX） |
| Cap | 带鼠标高亮的录屏 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 摄像头画中画、光标高亮、点击效果（录制在 Cap 界面完成） | — | — | — | — | — | — | — | — | — | 客户端个人免费；商用要授权；要装 Cap |
| Remotion | React 写代码生成视频 | — | — | — | — | ○ 样式烧字幕（词级高亮 / 分页）（免 key；需 Node（版本以官网为准）+ npx） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 用 @remotion/three 渲染 3D 画面（配 Three.js） | — | — | — | — | — | ○ React 渲染栈 | ★ 代码渲染成片 / 片段 + ffmpeg 混流封装（首选） | ★ React 组件 + 官方 skills | ○ 引擎（配 video-shotcraft） | — | — | — | 本地免费（个人 / ≤3 人）；云渲染另计 |
| video-shotcraft | 电影感镜头配方 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 审美规则（aesthetic-rules） | — | — | — | ★ 镜头配方卡、相机运动、审美规则 | — | — | — | 免费开源；要 Node + npm |
| OpenMotion | 复刻参考片的工作室 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | △ 原创动效片导演 | △ 可复刻参考片（无独立镜头配方，镜头语言首选 video-shotcraft） | △ 参考片 → 可编辑工程 / 模板改编 | — | — | 免费本地源码 / 云版 OAuth / BYOK 另计 |
| Popost | 复刻爆款 / 剪映草稿 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | △ 社媒链接 / 本地参考片复刻，可导剪映草稿 | — | — | 本地基础导出免账号；链接解析 / 托管模型要账号积分 |
| HyperFrames | HTML 写动效视频 | — | — | — | — | ○ 字幕条等现成 block（yt-lower-third、shader transitions 等；不支持逐词字幕烧录） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ HTML/CSS/GSAP 渲染栈（Node ≥22 + npx + ffmpeg） | ○ HTML/CSS/GSAP 渲染栈 | ○ 动效字 / 产品 promo / 发布片 | △ 高动效产品 promo / 发布片（无镜头配方，镜头语言首选 video-shotcraft） | — | — | — | 本地免费：Node ≥22 + FFmpeg + npx hyperframes；免 key |
| video-director | 整条短片导演一条龙 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 6 秒–3 分钟整条短片导演：动效 + 素材混编、产品发布 / 讲解 / 品牌片 | ○ 讲解片 / 知识类短片 | ○ 产品发布片 / 品牌片 | — | — | — | 免费；要 python3 + HyperFrames |
| motion-designer | 代码做动态短视频 | — | — | — | — | ○ 素材上加 lower thirds / 字幕 | — | — | — | — | — | — | — | — | ○ 按小节做 / 剪配乐（可选本地配音 Chatterbox / Kokoro） | — | — | — | ○ 按节拍卡点 | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 代码出片：讲解 / 动态字 / 数据视频（seek(t) 逐帧可检） | — | — | — | ○ 可选本地配音（Chatterbox / Kokoro） | 免费；Node + Python + FFmpeg（doctor 自检） |
| motionmaxxing | 专业动效广告片 | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 有 ElevenLabs key 可写稿配音配乐 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 发布片 / 产品 promo / 功能揭晓 / 品牌 sting（GSAP 运行时 + 自检闸门） | ○ 社媒广告 / CTA 短片 | — | ○ 有 ElevenLabs key 可配音 | 免费；Chrome + FFmpeg + HyperFrames |
| frontend-design | 网页 UI 审美指引 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 轻量审美指引：方向 / 字体 / 版式（只借对齐 / 层级，别把视频当网页排；免 key） | — | — | — | — | — | — | — | 免费；免 key（需装对应 skill） |
| design-taste-frontend | 成套落地页版式系统 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 成套落地页版式系统 + 检查门（只借对齐 / 层级，别把视频当网页排；Node 22+ 与 Chrome） | — | — | — | — | — | — | — | 免费；要 Node 22+ 与 Chrome/Edge/Chromium（需装对应 skill） |
| unslop-ui | 去 AI 味清理 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 定形后去 AI 味：清理装饰 / 填充文案（只借对齐 / 层级，别把视频当网页排；免 key） | — | — | — | — | — | — | — | 免费；免 key（需装对应 skill） |
| 《写作》手册 | 写文案 / 口播稿 / 脚本 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 查依据 / 核实事实（第二版查证）/ 口语检查·去书面腔 / 口播稿衔接·信息密度 / AI 味检查 / 说明文写作·改写；读《写作》手册武器库 `writing-exp`，查 `list.mjs --weapons "<任务>" --parent writing`（门槛依工具） | — | — | — | — | — | — | — | — | 按《写作》各工具门槛 |
| 《AI生成》手册 | AI 画图 / 生成视频 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 真正跑图 / 跑视频、出片 / 写 / 改生图提示词 / 生视频分镜 / 镜头方法 / 成套单件图 → 总览海报（拼版，不重新生成）；读《AI生成》手册武器库 `ai-gen-exp`，查 `list.mjs --weapons "<任务>" --parent ai-gen`（门槛依工具） | — | 按《AI生成》各工具门槛 |
| 《AI语音》手册 | AI 配音 / 数字人 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ★ 中文口播 / 多语言 / 音色克隆 / 字幕时间戳 / 数字人 / 口型 / 变声 / 实时语音；读《AI语音》手册武器库 `ai-voice-exp`，查 `list.mjs --weapons "<任务>" --parent ai-voice`（门槛依工具） | 按《AI语音》各工具门槛 |

- 选型（剪辑（切段 / 拼接 / 去气口 / 换画幅））：切段 / 拼接 / 去气口 / 换画幅 / 展示卡直接走 `ffmpeg / ffprobe`；按音乐节拍自动混剪首选 `BMTS-Lite`；整片成片要剪辑 + 总装的，首选 `Remotion`（见「整条实拍信息流 / 总装」列）。
- 选型（调色）：调色用 `ffmpeg / ffprobe` 滤镜；要精细调色 / LUT 也走它。
- 选型（音频处理（混音 / 响度 / 降噪））：音频增强 / 混音 / 响度 / 降噪用 `ffmpeg / ffprobe`。
- 选型（转码 / 封装）：转码 / 封装 / 改容器用 `ffmpeg / ffprobe`。
- 选型（字幕生成 / 烧录）：压字幕 / 软字幕混流走 `ffmpeg / ffprobe`；样式化烧字幕（词级高亮 / 分页）走 `Remotion`；字幕条 block 走 `HyperFrames`；只要在素材上叠 lower thirds / 字幕 → `motion-designer`（整条代码短片顺带的附带能力）。
- 选型（取已有字幕）：YouTube 已有字幕走 `youtube-transcript-api`。
- 选型（本地转写 / 词级时间戳）：没有现成字幕轴走 `faster-whisper / WhisperX`（说话人分离要 whisperx + HF_TOKEN）。
- 选型（云端转写）：不想装依赖走 `Azure Speech` / `DashScope ASR` / `Mistral`（DashScope 的音频须公网 URL）。
- 选型（人脸跟踪 / 构图数据）：要人脸框 / 构图数据走 `opencv / mediapipe`（只给人脸框 + 置信度，无姿态）。
- 选型（看片 / 抽帧 / 出片校验）：抽帧 / 场景切点 / 规格校验走 `ffmpeg / ffprobe`（ffprobe）。
- 选型（人脸 / 肤质增强）：整帧磨皮 / 锐化 / 提亮 / 降噪用 `ffmpeg / ffprobe` 滤镜（不做人脸定位）；眼部增强走 `opencv / mediapipe`。
- 选型（抠图 / 去背景）：抠图去背景走 `rembg`；绿幕抠像走 `ffmpeg / ffprobe`。
- 选型（超分 / 放大）：成片超分放大走 `MiniCut`（按 credits 计费，先报价确认）。
- 选型（配乐（整曲 / 器乐））：整曲器乐配乐 `Google Lyria` / `Suno` / `fal.ai` / `MiniCut` / `ElevenLabs`；motion-designer 也能按小节做 / 剪配乐；motionmaxxing 有 key 可写稿配乐。
- 选型（配乐跟画面 / 剪辑点）：配乐跟着画面 / 剪辑点走 `ElevenLabs`（传视频）或 `MiniCut`（本地按剪辑点配乐）。
- 选型（带人声 / 歌词歌曲）：带唱完整歌曲走 `Suno` 或 `MiniCut`。
- 选型（音效 / SFX）：单条音效走 `MiniCut`；`ElevenLabs` 可随画面同步生成音效。
- 选型（音乐节拍混剪）：音乐节拍自动混剪首选 `BMTS-Lite`；`motion-designer` 也能按节拍卡点。
- 选型（下载参考视频 / 字幕）：下参考视频 / 网站已有字幕文件走 `yt-dlp`；给已有视频加字幕 / 烧录走 `ffmpeg / ffprobe` 或 `Remotion`。
- 选型（按段落选片 / 语料库检索）：按段落选片 / 语料库检索走 `CLIP`（先有语料库）。
- 选型（3D 世界 / 地形飞越）：整片 3D 世界 / 地形飞越用 `Three.js` 写场景，或 `Blender` 建模 / 渲素材。
- 选型（单个 3D 资产（道具 / 角色））：单个道具 / 角色资产按 key 选 `Atlas Cloud` / `Meshy` / `fal.ai`（图生优先 `fal.ai` / `Meshy`）；`Blender` 可手工建模。
- 选型（资产库 / GLTF 导入）：加载 GLTF / PBR 资产用 `Three.js`。
- 选型（视频里用 3D / 渲染）：视频里用 3D 走 `Three.js`（`@remotion/three`）或 `Blender` 渲出来；`Remotion` 是渲染宿主。
- 选型（代码高亮图）：代码卡片图走 `Pygments`。
- 选型（数学公式 / 演算动画）：数学 / 公式动画走 `manim`（ManimCE 写 Python 场景代码）。
- 选型（录屏（自动 / 专业））：快速 / 自动化 / 无头录屏用 `ffmpeg / ffprobe`；要摄像头画中画、光标高亮、点击效果走 `Cap`。
- 选型（文案 / 口播稿 / 脚本（写作））：口播文案 / 文案方向 / 口播稿 / 脚本 / 旁白 / 广告文案 / 改稿润色 → 读《写作》手册武器库 `writing-exp`（查 `list.mjs --weapons "<任务>" --parent writing`）；用户给了定稿文案 / 口播稿的，口播逐字照原稿，不擅自润色改字。
- 选型（设计系统 / 版式审美）：真实成片画面优先；`video-shotcraft` 的 aesthetic-rules / 镜头配方卡；网页设计 SKILL 只借对齐 / 层级（别把视频当网页排）——轻量审美指引 `frontend-design`，成套落地页版式系统 + 检查门 `design-taste-frontend`，定形后去 AI 味 `unslop-ui`。
- 选型（HTML/CSS/GSAP 动效片 / 渲染器）：HTML/CSS/GSAP 渲染栈 → `HyperFrames`；React 组件渲染 → `Remotion`。
- 选型（整条实拍信息流 / 总装）：首选 `Remotion`（代码渲染成片 / 片段 + `ffmpeg` 混流封装）；要「导演 + 分镜 + 样片 + 成片」一条龙（动效 + 素材混编，6 秒–3 分钟）→ `video-director`；HTML/CSS/GSAP 渲染 → `HyperFrames`。
- 选型（纯动效 / 知识讲解）：首选 `Remotion`（React 组件 + 官方 skills）；HTML/CSS/GSAP 动效 → `HyperFrames`；`video-director` 讲解片 / 知识类短片；`motion-designer` 代码出片（讲解 / 动态字 / 数据视频）；`OpenMotion` 原创动效片导演（换线先问用户）。
- 选型（电影感产品片 / 镜头语言）：镜头语言 / 镜头配方卡 / 相机运动 / 审美规则首选 `video-shotcraft`（引擎 Remotion）；发布片 / 产品 promo / 功能揭晓 / 品牌 sting → `motionmaxxing`；产品发布片 / 品牌片 → `video-director`；高动效产品 promo → `HyperFrames`（换线先问用户）；`OpenMotion` 可复刻参考片（换线先问用户）。
- 选型（参考片复刻 / 社媒爆款）：参考片 → 可编辑工程 / 模板改编 → `OpenMotion`（换线先问用户）；社媒链接 / 本地参考片复刻、导剪映草稿 → `Popost`（换线先问用户）；社媒广告 / CTA 短片 → `motionmaxxing`。
- 选型（AI 生成画面）：真正跑图 / 跑视频、出片 / 写 / 改生图提示词 / 生视频分镜 / 镜头方法 / 成套单件图 → 总览海报（拼版，不重新生成） → 读《AI生成》手册武器库 `ai-gen-exp`（查 `list.mjs --weapons "<任务>" --parent ai-gen`；模型按当次环境装的，不登记模型清单）。
- 选型（AI 配音 / 语音）：中文口播 / 多语言 / 音色克隆 / 字幕时间戳 / 数字人 / 口型 / 变声 / 实时语音 → 首选读《AI语音》手册武器库 `ai-voice-exp`（查 `list.mjs --weapons "<任务>" --parent ai-voice`）；做 motion-designer 片子时只想本地配音（Chatterbox / Kokoro）→ `motion-designer` 的可选配音；做 motionmaxxing 动效片且手头有 ElevenLabs key → `motionmaxxing` 可配音（两者都是整条代码短片顺带的附带能力，正式配音仍首选《AI语音》手册）。

**备选（不进武器表，按需取）**

- 换渲染栈 / 换工具栈备选（不是武器；要用户点头才换，不进武器表）：Motion Canvas / Revideo / lemo-opuscar / anime.js v4。
- 素材站 / 资源 / 参考站 / 组件站 / 检查器 → 见「二、武器配套 · 1）通用配套（多工具共用）」。

## 二、武器配套

> 先看「1）通用配套」（素材 / 资源 / 参考站 / 检查器，多工具共用）；再用「各工具配套」一工具一卡：武器 id、aliases、干什么、最佳用法、入口、成本、门槛、何时选、不适用、配套 skill、升级配件、专属资源、文档、网站、定位。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

**素材来源**（实拍视频 / 图片 / 现成 BGM / 音效）
- 实拍视频 / B-roll：Pexels、Pixabay（免费 key，额度以官网为准）；免 key 源：Videvo、archive.org、NASA、Wikimedia。
- 实拍图片 / 空镜：Pexels、Pixabay（免费 key）、Unsplash。
- 现成 BGM / 音效：Pixabay 音乐（免 key 搜、按时长筛）、Freesound（CC 授权素材）、Bencho 免费音效（bencho.dev）；用户自有曲库直接用。
- 这些站点不是武器；取哪条素材按当次素材清单确认。

**资源**（字体 / 图标 / 插画 / 3D 资产）
- 字体：思源 / Noto；图标 / 插画：Lucide、unDraw；3D 资产：Kenney（CC0；直链以官网为准，失效就手动下 zip 或换源）。
- 多数免费、免登录下载；Freesound / Pixabay 部分素材或下载可能要登录账号；付费的先问用户。

**参考作品 / 组件站**
- remocn（https://remocn.dev）：Remotion 社区组件目录（现成组件）。
- remotionlab（remotionlab.com）：真实成片参考（社群，非官方）；免费看部分代码，完整源码要登录账号（用户自己登）。
- bencho（bencho.dev）：免费音效 + 真实成片参考（社群，非官方）；有免费 block 免登录可看 Code；Add to bench / Bencho MCP 要登录；Pro blocks 付费（数量 / 价格以站点为准）。遇登录墙让用户自己登录（不找账号、不绕过），并说清不登录 / 不参考会明显影响最终效果；付费告诉用户但不强迫，不充钱就用免费部分；打不开 / 限流说清卡在哪、要用户做什么，等解决再继续；它只是搜集弹药 / 找写法，后续按当次能用的材料做。

**检查器（用户明确要求才用）**：mographc / remotion-lint / remotion-qa / Frame Lens——只当提示器、不当权威；遇到要 key / 登录 / 付费停下问用户。

**各工具配套（一工具一卡）**

**ffmpeg / ffprobe** ○（补充·单项可用 / 剪辑与看片校验兜底）
- 武器 id：ffmpeg
- aliases：ffmpeg、ffprobe、切段、转码、封装、抽帧、混音、响度、去气口、压字幕、调色、切镜头、镜头切点、字幕、加字幕、中文字幕、烧录字幕、字幕烧录、软字幕、硬字幕
- 干什么：切段 / 拼接 / 改画幅 / 去气口 / 绿幕 / 展示卡 / 调色 / 音频增强 / 混音 / 响度 / 转码 / 封装 / 加字幕 / 烧录字幕 / 压字幕 / 抽帧 / 场景切点 / 出片校验——「剪辑」「看片 / 抽帧 / 出片校验」两列的免费本地兜底
- 最佳用法：单项活直接走命令行；整片流程里的重活、要精细控制的活也回它（自动重构要人脸框先配 `opencv / mediapipe`；样式烧字幕走 Remotion）
- 入口：系统命令行 `ffmpeg` / `ffprobe`
- 成本：免费开源
- 门槛：无（免费开源本地命令行，无需 key / 登录）；用配套 ffmpeg-skill 需较新的 FFmpeg 与 Python（版本要求以配套 skill 文档为准）；配套 ffmpeg-skill 的转写要另装本地语音引擎、不是默认开
- 何时选：只做切段 / 转码 / 封装 / 混音 / 响度 / 加字幕 / 烧录字幕 / 抽帧 / 压字幕这类单项活；给视频加字幕 / 烧录时；或别的工具干不了 / 要精细控制时兜底
- 不适用：要样式化词级字幕（走 Remotion）；要 AI 看片拆解 / 拉片（抽帧给腿，判断自己做，或另用看片类 skill）
- 配套 skill：ffmpeg-skill ○（本地一条链：切段、去气口、重构图、压字幕、图文包装、导出、check 验规格、look 抽帧看图；整片响度默认不做——用户要求或规格写了目标才做，4.0+ 平台预设 / 模板默认按平台目标校正响度、只量不改要显式关；转写要另装本地语音引擎、不是默认开；review 页是本地快照：点片段 / 字幕写返修指令、复制给 Agent 重渲，不是在线直接改；改一条字幕要重烧整片）
- 文档：ffmpeg / ffprobe 官方文档
- 定位：补充（单项可用 / 兜底）

**BMTS-Lite** ○（补充）
- 武器 id：bmts-lite
- aliases：BMTS-Lite、音乐节拍混剪、卡点混剪、自动卡点
- 干什么：一首音乐 + 多段素材自动卡点混剪、自动画幅
- 最佳用法：要「音乐一响、画面跟着拍子自动切」的混剪时用它；先装好环境（见门槛）
- 入口：BMTS-Lite 仓库（clone 后按 README 装）；设 `BGM_MONTAGE_LITE_PYTHON` / `BGM_MONTAGE_LITE_ROOT`
- 成本：免费本地
- 门槛：免费路线 = 本地全功能免费（免 key / 免登录）；待装：clone BMTS-Lite + 独立 Python 3.11 环境并装 requirements-runtime.txt；设 `BGM_MONTAGE_LITE_PYTHON`（不是该解释器跑时）与 `BGM_MONTAGE_LITE_ROOT`；FFmpeg / ffprobe 在 PATH
- 何时选：要做音乐节拍混剪时
- 不适用：不要节拍卡点的普通剪辑（走 ffmpeg / 成片工具）
- 配套 skill：`ffmpeg`、`video-toolkit`
- 文档：BMTS-Lite 仓库 README
- 定位：补充

**faster-whisper / WhisperX** ○（补充·没有 transcript 时用）
- 武器 id：whisper
- aliases：转写、语音转文字、词级时间戳、字幕对齐、强制对齐、faster-whisper、WhisperX
- 干什么：没有 transcript 时转写词级时间戳 / 强制对齐；说话人分离另装 whisperx + HF_TOKEN
- 最佳用法：配音自带 transcript 时直接用、不重跑；不带 transcript（如 MOSS / Piper / 部分 Fish）时，跑本地转写拿词级时间戳 / 强制对齐；要强制对齐用 WhisperX 本体（whisperx.align，无需 HF_TOKEN）——要用 whisperx + HF_TOKEN 的说话人分离才走 diarize 分支，否则对齐被丢弃。同类备选（不单列卡片）：whisper-webgpu、Whisper / whisper.cpp、FunASR、SenseVoice（转写）；stable-ts、aeneas、MFA（对齐）
- 入口：faster-whisper / WhisperX 各自文档
- 成本：本地开源免费（要自己装）
- 门槛：无（本地开源免费，无需 key / 登录）；要装依赖 / 下模型（占磁盘，较大模型可能几百 MB–GB 级，先问用户）；说话人分离要 whisperx + HF_TOKEN，直接用 WhisperX align 无需登录
- 何时选：没有带 transcript 的配音时（如选 MOSS / Piper / 不带时间戳的 Fish）；或要词级字幕轴时
- 不适用：已有准确 transcript（直接用）；不能装依赖 / 不想下模型 → 云端转写（Azure Speech / DashScope ASR / Mistral）
- 配套 skill：—
- 文档：faster-whisper / WhisperX 文档
- 定位：补充（没有 transcript 时用）

**Azure Speech** ○（补充·云端转写）
- 武器 id：azure-speech
- aliases：Azure Speech、Azure STT、云端转写、语音转文字、多语种转写、说话人分离
- 干什么：云端语音转文字：词级时间戳、多语种自动识别、说话人分离
- 最佳用法：不想装本地依赖、要多语种 / 说话人分离时走它
- 入口：Azure Speech 官方 SDK / API（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：AZURE_SPEECH_KEY +（AZURE_SPEECH_REGION 或 AZURE_SPEECH_ENDPOINT）（渠道：Azure）+ 按量付费；付费后可用云端转写（词级时间戳 / 多语种 / 说话人分离）；价格以官网为准
- 何时选：要云端转写 / 多语种 / 说话人分离时
- 不适用：要本地免费离线 → faster-whisper / WhisperX
- 配套 skill：`azure-speech-to-text`
- 文档：Azure Speech 官方文档
- 定位：补充

**DashScope ASR** ○（补充·云端转写）
- 武器 id：dashscope-asr
- aliases：DashScope、阿里云语音、DashScope ASR、云端转写、中英转写
- 干什么：阿里云 DashScope 语音转文字：中英识别、词级时间戳，适合字幕对齐
- 最佳用法：中英口播字幕对齐、不想本地装依赖时
- 入口：DashScope 官方 API（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：DASHSCOPE_API_KEY（渠道：阿里云 DashScope）+ 按量付费；付费后可用中英识别 / 词级时间戳；音频须为公网可访问 URL（不支持本地路径，需先上传到公网）；价格以官网为准
- 何时选：中英字幕对齐、要云端转写时
- 不适用：音频只在本地、不想上传公网 → 本地 faster-whisper / WhisperX
- 配套 skill：`dashscope`
- 文档：DashScope 官方文档
- 定位：补充

**Mistral** ○（补充·云端转写）
- 武器 id：mistral
- aliases：Mistral、Voxtral、云端转写、语音转文字
- 干什么：Mistral Voxtral 语音转文字：分段 / 说话人 / 上下文偏置
- 最佳用法：要云端转写、上下文偏置（术语表）时
- 入口：Mistral 官方 API（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：MISTRAL_API_KEY（渠道：官方 Mistral）+ 按量付费；付费后可用 Voxtral 转写（分段 / 说话人 / 上下文偏置）；价格以官网为准
- 何时选：云端转写，要分段 / 说话人 / 上下文偏置时
- 不适用：本地免费离线 → faster-whisper / WhisperX
- 配套 skill：`provider-refresh-oct23`
- 文档：Mistral 官方文档
- 定位：补充

**youtube-transcript-api** ○（补充）
- 武器 id：youtube-transcript-api
- aliases：YouTube 字幕、拉字幕、已有字幕、自动字幕、youtube-transcript-api
- 干什么：按视频 URL / ID 拉 YouTube 已有字幕 / 自动字幕，不用下视频
- 最佳用法：参考片已有（自动）字幕时直接拉，别转写
- 入口：Python 包 `youtube-transcript-api`（按官方文档用）
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key，需联网）；待装：pip install youtube-transcript-api
- 何时选：源是 YouTube 且已有字幕 / 自动字幕时
- 不适用：非 YouTube 源 / 没有字幕（转写走 faster-whisper / 云端转写）
- 配套 skill：—
- 文档：youtube-transcript-api 文档
- 定位：补充

**opencv / mediapipe** ○（补充）
- 武器 id：opencv-mediapipe
- aliases：opencv、mediapipe、人脸跟踪、人脸检测、构图数据、眼部增强
- 干什么：逐采样帧人脸检测（主脸框 bbox + 置信度，Haar 为 0）供自动重构 / 构图；眼部增强（去黑眼圈、提亮、锐化）
- 最佳用法：要人脸跟踪 / 构图数据 / 眼部增强时先装它；只给人脸框 + 置信度，无姿态 / 关键点
- 入口：Python 包 `opencv-python` / `mediapipe`
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：pip install opencv-python（必需）；可选 mediapipe（缺了或新版无 solutions 则退回 OpenCV Haar cascade）；眼部增强要 mediapipe + opencv-python + numpy（另需 FFmpeg；仅 opencv 只去黑眼圈；都没有就退回 ffmpeg 整帧提亮，非眼部）
- 何时选：自动改画幅 / 构图要人脸框；眼部增强时
- 不适用：整帧磨皮 / 提亮等不做人脸定位的 → ffmpeg / ffprobe；要姿态 / 关键点超出这行的能力
- 配套 skill：`ffmpeg`
- 文档：opencv / mediapipe 官方文档
- 定位：补充

**rembg** ○（补充）
- 武器 id：rembg
- aliases：rembg、抠图、去背景、透明底、换背景
- 干什么：去背景 / 透明底 / 纯色换背景
- 最佳用法：要透明底或纯色换背景时用；批量需调用方循环逐张跑
- 入口：Python 包 `rembg`（按官方文档用）
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：pip install rembg
- 何时选：抠图 / 去背景时
- 不适用：绿幕抠像（走 ffmpeg chromakey）；整段视频逐帧抠像先问用户（量大）
- 配套 skill：`ffmpeg`
- 文档：rembg 官方文档
- 定位：补充

**ElevenLabs** ○（补充·音乐）
- 武器 id：elevenlabs-music
- aliases：ElevenLabs、ElevenLabs Music、按画面配乐、整曲配乐、背景音乐
- 干什么：按视频生成同步配乐（传视频，按画面生成同步音乐与音效，可分出多轨）；整曲人声 / 器乐配乐（自定 3–600 秒，须传 duration_seconds）
- 最佳用法：配乐要跟着画面 / 剪辑点时传视频；整曲定时长配乐传 duration_seconds
- 入口：ElevenLabs 官方 API / SDK（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：ELEVENLABS_API_KEY（需开通 video-to-music 权限；渠道：官方 ElevenLabs）+ 按量付费；付费后可用整曲配乐 / 按画面配乐 / 音效；价格以官网为准；⚠️ 调用前显式传 model，当前模型名以官方文档为准
- 何时选：配乐要跟着画面 / 剪辑点；或要整曲人声 / 器乐配乐
- 不适用：要带歌词的完整歌曲 → Suno / MiniCut；要定时长器乐 → Google Lyria / fal.ai
- 配套 skill：`provider-refresh-oct23`、`music`、`elevenlabs`
- 文档：ElevenLabs 官方文档
- 定位：补充

**Google Lyria** ○（补充·音乐）
- 武器 id：google-lyria
- aliases：Google Lyria、Lyria、器乐配乐、文生配乐
- 干什么：Google Lyria 文生器乐配乐
- 最佳用法：要一段器乐 / 风格配乐时
- 入口：Google 官方 API（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：GEMINI_API_KEY / GOOGLE_API_KEY（或 GOOGLE_APPLICATION_CREDENTIALS；渠道：官方 Google）+ 按量付费；付费后可用文生器乐 / 风格配乐；价格以官网为准
- 何时选：要文生器乐 / 风格配乐时
- 不适用：要带唱歌曲 → Suno / MiniCut
- 配套 skill：`lyria`
- 文档：Google Lyria 官方文档
- 定位：补充

**Suno** ○（补充·音乐）
- 武器 id：suno
- aliases：Suno、生成歌曲、带人声歌曲、歌词歌曲、AI 歌曲
- 干什么：Suno 完整歌曲（人声 + 歌词）、器乐；可用时长 / 模型档位以官网为准
- 最佳用法：要带人声 / 歌词的完整歌曲或任意流派器乐时
- 入口：Suno API（渠道：sunoapi.org 第三方）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：SUNO_API_KEY（渠道：sunoapi.org 第三方 Suno API，非官方直连）+ 按量付费；付费后可用完整歌曲（人声 + 歌词）/ 任意流派器乐；价格 / 额度以站点为准
- 何时选：要带唱歌曲 / 任意流派配乐时
- 不适用：只要短器乐片段 → Google Lyria / fal.ai
- 配套 skill：`music`
- 文档：sunoapi.org 文档
- 定位：补充

**MiniCut** ○（补充）
- 武器 id：minicut
- aliases：MiniCut、超分、放大、生成配乐、音效、SFX、按剪辑点配乐
- 干什么：MiniCut CLI：成片超分 / 放大（调 Topaz 云端模型）、按提示词生成配乐 / 歌曲（Lyria 模型，可带唱）、本地按剪辑点配乐（不加 credits）、文字生成 0.5–22 秒单条音效
- 最佳用法：超分放大、生成配乐 / 歌曲、音效、按剪辑点配乐时用；付费前先 dry_run 报价、用户确认后带 approval 重跑
- 入口：MiniCut CLI（`minicut login`）
- 成本：MiniCut credits（先报价后扣）；本地按剪辑点配乐不加 credits
- 门槛：免费路线 = 本地按剪辑点配乐不加 credits（需装 CLI 并登录）；待装：MiniCut CLI（`minicut login`）；要账号 + credits = 超分 / 按提示词生成配乐 / 歌曲 / 单条音效；跑前 dry_run 报价，用户确认（approval）后才发单，无人确认不能跑；价格以官网为准
- 何时选：超分放大 / 按提示词生成配乐 / 带唱歌曲 / 单条音效 / 按剪辑点本地配乐时
- 不适用：免费无账号能做的 → ffmpeg / Google Lyria 等（按各自门槛）
- 配套 skill：`ffmpeg`、`lyria`、`music`、`sound-effects`
- 文档：MiniCut 文档
- 定位：补充

**yt-dlp** ○（补充）
- 武器 id：yt-dlp
- aliases：yt-dlp、下载视频、下载参考视频、视频下载
- 干什么：按 URL 下载视频 / 音频 / 元数据 / 网站已有字幕文件（只取网站自带文件，不做字幕加工）
- 最佳用法：要下参考视频 / 网站已有字幕文件时用 yt-dlp
- 入口：命令行 `yt-dlp`
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key / 免登录，需联网下载）；待装：pip install yt-dlp + ffmpeg（YouTube 还要 Deno）
- 何时选：要下参考视频 / 音频 / 网站已有字幕文件时
- 不适用：只要 YouTube 已有字幕 → youtube-transcript-api（不用下视频）；给已有视频加字幕 / 烧录 → ffmpeg（压字幕 / 软字幕混流）/ Remotion（样式烧字幕）
- 配套 skill：`video-download`
- 文档：yt-dlp 官方文档
- 定位：补充

**CLIP** ○（补充）
- 武器 id：clip
- aliases：CLIP、语义选片、按段落选片、语料库检索、文字搜片段
- 干什么：文本到片段排序、视觉 kNN、MMR 去重（按段落选片 / 语料库检索）
- 最佳用法：要先建语料库，再用文本检索片段排序
- 入口：Python 包 numpy / transformers / torch（按官方文档用）
- 成本：免费本地（首次运行会下载 CLIP 模型权重）
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：pip install numpy transformers torch；需先有语料库（自建）；首跑下 CLIP 权重
- 何时选：要按语义从大语料库里选片时
- 不适用：少量素材直接看缩略图 / 不用建库（走「通用配套 · 素材来源」）
- 配套 skill：—
- 文档：CLIP 文档
- 定位：补充

**Three.js** ○（补充）
- 武器 id：threejs
- aliases：Three.js、3D、三维、three.js
- 干什么：3D 渲染库：代码里写 3D 场景、加载 GLTF / PBR 资产、进 Remotion 渲染 3D 画面
- 最佳用法：要在视频里做 3D 时，进 Remotion 走 `@remotion/three`（另装 `three` + `@react-three/fiber`）
- 入口：threejs.org
- 成本：免费开源
- 门槛：无（免费开源本地 npm 包，无需 key / 登录）
- 何时选：要在视频里做 3D 时
- 不适用：要建模 / 渲染大场景素材 → Blender
- 配套 skill：—
- 文档：threejs.org 文档
- 定位：补充

**Blender** ○（补充）
- 武器 id：blender
- aliases：Blender、3D 建模、三维渲染
- 干什么：3D 建模 / 渲染；渲出的素材进 Remotion / ffmpeg 或任何剪辑线
- 最佳用法：要 3D 建模 / 渲染素材时用，渲出的素材再进剪辑线
- 入口：blender.org
- 成本：免费开源（要装先问用户）
- 门槛：无（免费开源本地软件，无需 key / 登录）；安装属改环境，先问用户
- 何时选：要 3D 渲染素材时
- 不适用：只做简单 3D 场景 → Three.js
- 配套 skill：—
- 网站：blender.org
- 定位：补充

**Atlas Cloud** ○（补充·云端）
- 武器 id：atlas-cloud
- aliases：Atlas Cloud、3D 资产生成、文生 3D、PBR GLB
- 干什么：文生带贴图 PBR GLB
- 最佳用法：要单个 3D 资产（道具 / 角色）时按 key 选它
- 入口：Atlas Cloud 官方 API（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：ATLASCLOUD_API_KEY（渠道：Atlas Cloud）+ 按量付费；付费后可用文生 3D（带贴图 PBR GLB）；价格以官网为准
- 何时选：文生 3D 资产时
- 不适用：要图生 / 多视图 → Meshy / fal.ai
- 配套 skill：`3d-asset-generation`、`threejs-loaders`、`threejs-materials`
- 文档：Atlas Cloud 文档
- 定位：补充

**Meshy** ○（补充·云端）
- 武器 id：meshy
- aliases：Meshy、3D 资产生成、图生 3D、多视图转 3D
- 干什么：Meshy 文生 / 图生 / 多视图转 3D，草稿 / 成品档
- 最佳用法：要单个 3D 资产（图生 / 多视图）时按 key 选它
- 入口：Meshy 官方 API（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：MESHY_API_KEY（渠道：官方 Meshy；需付费套餐 + API credits）；付费后可用文生 / 图生 / 多视图转 3D（含草稿 / 成品档）；价格以官网为准
- 何时选：要图生 / 多视图转 3D 时
- 不适用：要免费本地 → 这几家都要 key
- 配套 skill：`3d-asset-generation`、`threejs-loaders`、`threejs-materials`
- 文档：Meshy 官方文档
- 定位：补充

**fal.ai** ○（补充·云端）
- 武器 id：fal-ai
- aliases：fal.ai、fal、3D 资产生成、生成背景音乐、Hunyuan 3D
- 干什么：文生 / 图生 3D（Hunyuan Rapid，返回 OBJ + 独立贴图 / MTL，本行只下 OBJ、不取贴图 / MTL）、多物体重建（SAM 3D Objects，带贴图 GLB）；生成背景音乐（ElevenLabs Music 经 fal，定时长器乐配乐）
- 最佳用法：要图生 / 文生 3D 或定时长器乐配乐、手里只有 fal key 时用
- 入口：fal 官方 API（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：FAL_KEY（渠道：fal）+ 按量付费；付费后可用文生 / 图生 3D、多物体重建、定时长器乐配乐；价格以官网为准
- 何时选：图生 3D 优先；或要定时长器乐配乐
- 配套 skill：`3d-asset-generation`、`threejs-loaders`、`threejs-materials`、`music`、`elevenlabs`
- 文档：fal 官方文档
- 定位：补充

**Pygments** ○（补充）
- 武器 id：pygments
- aliases：Pygments、代码高亮、代码卡片、代码片段图
- 干什么：带主题 / 行号 / 标题的代码卡片图
- 最佳用法：要代码高亮卡片图时先装依赖
- 入口：Python 包 Pygments + Pillow（按官方文档用）
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：pip install Pygments Pillow
- 何时选：要代码卡片图时
- 不适用：动态代码演示动画 → Remotion / HyperFrames / manim
- 配套 skill：—
- 文档：Pygments 文档
- 定位：补充

**manim** ○（补充）
- 武器 id：manim
- aliases：manim、ManimCE、数学动画、公式动画、演算动画
- 干什么：ManimCE 数学 / 公式动画：写 Python 场景代码出片
- 最佳用法：数学 / 公式 / 演算类动画时用 ManimCE 写场景代码
- 入口：Python 包 manim（ManimCE）
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：pip install manim（还要 FFmpeg；公式要 LaTeX）
- 何时选：数学 / 公式动画时
- 不适用：普通图表 / 文案动效 → Remotion / HyperFrames
- 配套 skill：`manimce-best-practices`、`manim-composer`
- 文档：ManimCE 文档
- 定位：补充

**Cap** ○（补充·要装客户端）
- 武器 id：cap
- aliases：Cap、专业录屏、摄像头画中画、光标高亮、点击效果
- 干什么：Cap 客户端录屏：摄像头画中画、光标高亮、点击效果；录屏在 Cap 界面完成（只做检测 / 安装引导 / 取回用户用 Cap 录好的文件）
- 最佳用法：要摄像头画中画与光标高亮的专业录屏时先装 Cap 客户端，录制由用户在 Cap 界面完成
- 入口：Cap 客户端（cap.so/download）
- 成本：客户端个人使用免费；商业用途需付费授权（具体价格以官网为准），或自编译开源版（AGPLv3）
- 门槛：免费路线 = 个人使用免费（需装客户端）；商业用途需付费授权（价格以官网为准）；待装：Cap 客户端（cap.so/download）
- 何时选：要摄像头画中画、光标高亮、点击效果时
- 不适用：快速 / 自动化 / 无头录屏 → ffmpeg
- 配套 skill：—
- 网站：cap.so
- 定位：补充

**Remotion** ○（补充·代码渲染引擎）
- 武器 id：remotion
- aliases：Remotion、React 视频、代码渲染视频、纯动效、多素材动效、整条实拍信息流、总装、烧字幕、烧录字幕、逐词字幕
- 干什么：React 代码渲染视频引擎；知识类 / 多素材动效讲解 / 纯动效；整条实拍信息流 / 总装（代码渲染成片 / 片段 + ffmpeg 混流封装）；样式烧字幕（词级高亮 / 分页）
- 最佳用法：手写代码做纯动效 / 知识讲解；或整条实拍信息流 / 总装（代码渲染成片 + ffmpeg 混流封装）时用 React 组件渲染；按阶段读官方子 SKILL，升级配件合适的装进项目本地
- 入口：Remotion 官方文档（`remotion.dev/templates`、`remotion.dev/docs/resources`）；工程里 `npx remotion add @remotion/<包>` 装升级配件
- 成本：本地渲染免费（个人与 ≤3 人组织）；更大组织付费；云渲染另计
- 门槛：免费路线 = 本地渲染 + 个人与 ≤3 人组织免费，能出成片；要云渲染（Remotion Lambda 等）= 云账号 + 按量另计；更大组织按官方价格付费；具体价格以官网为准；渲染环境要较新的 Node（版本要求以官网为准）+ npx
- 何时选：手写代码做纯动效 / 知识讲解；整条实拍信息流 / 总装（代码渲染成片 / 片段 + ffmpeg 混流封装）；或其它工具渲染走 Remotion 时用它的配套 skill
- 不适用：要 HTML/CSS/GSAP 文档式渲染 → HyperFrames
- 配套 skill：Remotion 官方 skills——先读入口 `remotion-best-practices`（它分流），**到了哪个阶段就读哪个子 SKILL**：新工程 `remotion-create` / 画面动画 `remotion-markup` / 字幕 `remotion-captions` / 导出 `remotion-render` / 预览 `remotion-studio` / 可编辑结构 `remotion-interactivity` / 媒体 `remotion-multimedia`（只读入口不算；阶段报告写清读了哪些）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方包，版本与 `remotion` 锁同一号，`npx remotion add @remotion/<包>` 装进项目本地 `node_modules`
  - 转场 → `@remotion/transitions`（TransitionSeries 现成转场：淡入淡出 / 滑入 / 擦除…）
  - 文字出框 / 字号自适应 → `@remotion/layout-utils`（算字宽、fitText）
  - 拖影 / 运动模糊 → `@remotion/motion-blur`（Trail / CameraMotionBlur）
  - 描线 / 沿线运动 → `@remotion/paths`
  - 复杂时间线（分段 / yoyo / stagger）→ `@remotion/gsap`（`useGsapTimeline()`；要同行另装 `gsap`）
  - CSS 动画 / 变换辅助 → `@remotion/animation-utils`
  - 3D → `@remotion/three`（要另装 `three` + `@react-three/fiber`；要做 3D 才装）
  - 装法：轻量那几个（transitions / layout-utils / motion-blur / paths / animation-utils + gsap、gsap）按分镜预告的场景先装对口的，拿不准再整套装；一次只用上一两件也正常，没用上的写一句为什么
  - 组件库另算：官方 Elements（现成组件：标题 / 背景 / 图表…，数量以官网为准）走官方 `remotion-elements` skill（`npx remotion elements use <url>`），不是上面这种 npm 配件包
- 专属资源：官方模板 `remotion.dev/templates`、官方 Elements（`remotion-elements` skill）、社区组件目录 remocn（https://remocn.dev）
- 文档：Remotion 官方文档、`remotion.dev/templates`、`remotion.dev/docs/resources`
- 定位：补充（代码渲染引擎）

**video-shotcraft** ○（补充·镜头语言）
- 武器 id：video-shotcraft
- aliases：video-shotcraft、镜头配方卡、电影感产品片、镜头语言、相机卡、声音设计、审美规则
- 干什么：用 Remotion 做电影感产品视频 / 镜头语言：镜头配方卡、审美规则、卡点、声音设计；交付后可开浏览器工作台 Motion Workbench（镜头 / 转场 / 字幕 / 音效分轨改），可选导出剪映草稿（官方仅 macOS 支持）
- 最佳用法：做电影感产品片 / 查镜头语言细例 / 相机运动时读它的镜头配方卡与规则；引擎走 Remotion，卡点用它的节拍脚本 + 方法论；交付后可用 Motion Workbench 分轨改或导出剪映草稿（官方仅 macOS 支持）
- 入口：它的 SKILL.md（流程照它走；验收 / 推广话术不照搬）；没装按「缺 SKILL / 工具」停下说清三件事
- 成本：免费开源（Apache-2.0；引擎 Remotion 按其许可）；Freesound 免 key 需署名
- 门槛：免费开源（Apache-2.0；引擎 Remotion 按其许可）；需 Node + npm，首次下 Chrome；Freesound 免 key 需署名
- 何时选：对口时——电影感产品片、找镜头语言细例、相机运动优先读它的 camera 卡（换画幅要整表重标只在个别卡写明，如 cursor-flyover；不是每张卡通用，按当次画布 / 画幅核）
- 不适用：纯代码动效 / 讲解片 → Remotion / HyperFrames
- 配套 skill：它自己的 SKILL.md；搭配：引擎走 Remotion；卡点走它的节拍分析脚本 + 卡点方法论（依赖另装）；原仓库 Vincentwei1021/video-shotcraft（fork 卡数不同）；需先装
- 专属资源：镜头配方卡（camera 卡）、审美规则（aesthetic-rules）、节拍分析脚本、Motion Workbench 浏览器工作台
- 文档：原仓库 Vincentwei1021/video-shotcraft
- 定位：补充

**OpenMotion** △（换线先问用户）
- 武器 id：openmotion
- aliases：OpenMotion、参考片复刻、模板改编、动效片、Motion.md
- 干什么：Agent 驱动的全栈视频工作室（HTML/CSS/JS 写视频）：参考视频 / 链接（链接打不开时要自己给片子与时间码）→ Motion.md 拆解（镜头顺序、时长、转场、声音落点）并可复刻成可编辑工程；模板改编；原创动效片导演；Studio 里改时间线 / 字幕 / 素材并导出 MP4；图片 / 视频 / 音乐 / TTS 用 Studio 的 Model Gateway + BYOK 生成；仓库另有一批可选动效 / 风格配方 skill（library/skills，多为配方草稿、尚无成片对照）。另一套独立工具
- 最佳用法：参考片复刻成可编辑工程 / 模板改编 / 原创动效片时用它；先读 `openmotion` 入口，按工作流读对应子 skill；参考视频链接打不开时自己给片子与时间码
- 入口：仓库 `nexu-io/openmotion`；官网 / 模板库 open-design.ai（线上 Motion.md 复刻指南）；接入形态：云端版（OpenDesign Cloud）/ 桌面端 / 本地源码（本地源码除 Node + FFmpeg 外还要 Chrome/Chromium；Node 版本要求以官方 README 为准）；Agent 可走云端 MCP（OAuth，Cloud 路径）或本地 MCP / CLI（它的 skill 当前给本地 stdio）；装法、MCP 配置与工具清单看它 README 与官方安装文档
- 成本：开源；云端 / BYOK 生成按模型另计
- 门槛：免费路线 = 本地源码版（要 Node（版本要求以官方 README 为准）+ FFmpeg + Chrome/Chromium）；要登录 = 云端版 OpenDesign Cloud 或 Cloud MCP（OAuth，Cloud 路径）；要 API key + 付费 = Studio 的 Model Gateway + BYOK 生成（按模型计费）；它的 skill 当前给本地 stdio 路径。免费 / 登录 / 付费后的差别以它文档为准
- 何时选：换线先问用户——参考片复刻成可编辑工程 / 模板改编 / 原创动效片
- 不适用：要镜头配方卡 / 电影感镜头语言 → video-shotcraft；要 React 组件渲染 → Remotion
- 配套 skill（核心 5 个制作入口 + 入口 / 媒体，用到再读）：`openmotion`（入口：首次用 / 选工作流）/ `openmotion-recreate`（参考片复刻成可编辑工程）/ `openmotion-template-to-video`（模板改编）/ `openmotion-director`（原创动效片：叙事、动作、声音、审片）/ `openmotion-production`（改现有工程、预览、排错、导出）/ `openmotion-video-to-template`（做成可复用模板）；另有 `openmotion-media`（单项素材生成）；`openmotion-design`、`openmotion-game` 非剪辑主线
- 专属资源：open-design.ai 模板库（线上 Motion.md 复刻指南）、`library/skills` 动效 / 风格配方
- 文档：仓库 `nexu-io/openmotion`
- 网站：open-design.ai
- 定位：补充（△ 换线先问用户）

**Popost** △（换线先问用户）
- 武器 id：popost
- aliases：Popost、爆款复刻、社媒链接复刻、参考片复刻、剪映草稿
- 干什么：社媒爆款复刻工具——Agent Skill + CLI，两条入口：贴社媒链接 → 云端 popost.ai 解析成 PostBundle；本地参考片 → 本地量测出草稿工程（不用账号）；按参考结构复刻视频或图文轮播，交付 MP4 / 可编辑工程 / 图片；本地 Studio 可写剪映专业版 / CapCut 草稿（同机，复杂效果按段烘焙、字幕样式要在剪映里重设）；模板以图文 / 轮播配方为主（社区配方 + 通用配方）
- 最佳用法：贴社媒链接复刻 → 云端 popost.ai 解析成 PostBundle；本地参考片复刻 → 本地量测出草稿工程（不用账号）；要剪映草稿走本地 Studio（同机，复杂效果按段烘焙）
- 入口：仓库 `PopostAI/popost`、popost.ai
- 成本：本地编辑 / 渲染 / 基础导出可无账号；链接解析与托管模型走 popost.ai 云端，要账号 + 积分
- 门槛：免费路线 = 本地参考片复刻 / 本地编辑 / 渲染 / 基础导出，可无账号出 MP4（保留原片模式有声，默认静帧重建模式无音轨）；要登录账号 + 付费 / 积分 = 链接解析与托管模型（云端 popost.ai）、托管配音 / 生成 / 转写、保存灵感 / 云同步；模板配方在仓库本地（skills/popost/templates，不用账号）。价格 / 积分以 popost.ai 为准
- 何时选：换线先问用户——社媒链接复刻 / 本地参考片复刻
- 不适用：要镜头语言细例 → video-shotcraft；要原创动效片 → OpenMotion / 三支大 SKILL
- 配套 skill：它的 `popost` SKILL.md（贴链接复刻 / 模板改编；用到再读；要求点名后整条流程走 Popost）
- 专属资源：本地 Studio（写剪映 / CapCut 草稿）、社区模板配方（含通用配方）
- 文档：仓库 `PopostAI/popost`
- 网站：popost.ai
- 定位：补充（△ 换线先问用户）

**HyperFrames** ○（补充·渲染器）
- 武器 id：hyperframes
- aliases：HyperFrames、渲染器、渲染栈、HTML/CSS/GSAP 动效
- 干什么：HTML/CSS/GSAP 写视频的渲染栈：整片动效、渲染、lint / check / doctor / 脚手架；转场 / 字幕条用现成 block（yt-lower-third、shader transitions 等）或手写 HTML/GSAP；不支持逐词字幕烧录 / 数字人口播 / 口型（仍走 Remotion）
- 最佳用法：要 HTML/CSS/GSAP 渲染栈时用它；若它调 `npx` 在线解析不通，直接用同一 CLI 的本地离线入口（node 跑它包里的 bin）做 lint / check / snapshot / render，结果一致；单独拿它当整条渲染栈前先问用户
- 入口：看它文档（`npx hyperframes`）
- 成本：本地免费（开源；无 key / 登录）
- 门槛：本地免费：需 Node >= 22 + FFmpeg + npx hyperframes（首次联网拉包；npm 包名 hyperframes，勿用 @hyperframes/cli；`npx hyperframes doctor` 自检）；无 key / 登录
- 何时选：要 HTML/CSS/GSAP 渲染栈时
- 不适用：逐词字幕烧录 / 数字人口播 / 口型（走 Remotion）；要 3D → Three.js
- 配套 skill：`hyperframes`、`hyperframes-cli`、`hyperframes-registry`、`website-to-video`、`gsap-core`、`gsap-timeline`
- 专属资源：现成 block（yt-lower-third、shader transitions 等）
- 文档：HyperFrames 文档
- 定位：补充（渲染器）

**video-director** ○（独立大 SKILL）
- 武器 id：video-director
- aliases：video-director、视频导演、分镜导演、短片导演、产品发布片
- 干什么：6 秒–3 分钟整条短片的导演 + 制作（动效 + 生成 / 已有照片、素材混编）：产品发布片、讲解片、品牌片、demo / 教程、竖屏社媒短片、数据回顾片、真人小故事 / 广告；从 brief、脚本 → 2–3 套设计选项 → 可缩放分镜页（带审阅批注）→ 逐改动标运动名的 motion spec → 动效样片 → HyperFrames 成片
- 最佳用法：要它当整条短片导演时按它的 SKILL 走；脚本归用户（不擅自改写）；每个设计决定摆 2–3 个选项；先看静态帧批准再动
- 入口：`video-director` 的 SKILL.md（先读它）
- 成本：免费
- 门槛：免费；脚本要 `python3`；成片走 HyperFrames（Node ≥22 + FFmpeg，见 HyperFrames 卡）；缺的依赖先问用户
- 何时选：6 秒–3 分钟、动效 + 素材混编的整条短片（发布片 / 讲解 / 品牌片 / 数据片）要「导演 + 分镜 + 样片 + 成片」一条龙时
- 不适用：录真实产品屏当 demo、给已有素材加字幕、单个 logo sting / lower third 这类独立动画；纯 React 组件 → Remotion
- 配套 skill：见它的 SKILL.md 与其 references / scripts（按阶段读）
- 专属资源：`references/motion-library.md`（镜头形状库）、`references/types/explainer.md`（讲解片类型参考）、real-sfx 音效、assets、storyboard 脚本
- 文档：`video-director` 的 SKILL.md
- 定位：独立大 SKILL（补充）

**motion-designer** ○（独立大 SKILL）
- 武器 id：motion-designer
- aliases：motion-designer、代码出片、App 发布片、动效字、kinetic type、讲解片
- 干什么：用代码做短片：App 发布片（真实 UI 放进手机 / 笔记本窗口，或故事面板）、标题 / sting、kinetic type、讲解片、数据视频、音乐视频、照片蒙太奇、素材上的 lower thirds / 字幕；自带特效与转场库；按节拍卡点、可选本地配音（Chatterbox / Kokoro）、逐帧检查，渲染 MP4 + 静音循环版 + 海报 + 单文件 HTML；还能按小节做 / 剪配乐、写并混配音
- 最佳用法：要 App 发布片或任何「代码出片」短片时按它的 SKILL 走；`seek(t)` 纯函数帧、逐帧可查；新片先跑 `scripts/doctor.sh` 自检
- 入口：`motion-designer` 的 SKILL.md（先读它）
- 成本：免费
- 门槛：免费；需 Node + Python + FFmpeg 等（`doctor.sh` 自检；缺的按它的 setup 问过再装）；配音可选本地 Chatterbox / Kokoro
- 何时选：App 发布片 / 产品动效短片；讲解 / 动态字 / 数据视频 / 音乐视频 / 照片蒙太奇 / 素材上加 lower thirds 或字幕
- 不适用：要自定义 React 组件 → Remotion
- 配套 skill：见它的 SKILL.md 与其 reference / scripts
- 专属资源：templates（blank / overlay / mobile / desktop / story）、特效与转场库
- 文档：`motion-designer` 的 SKILL.md
- 定位：独立大 SKILL（补充）

**motionmaxxing** ○（独立大 SKILL）
- 武器 id：motionmaxxing
- aliases：motionmaxxing、动效片、产品 promo、品牌 sting、社媒广告、CTA
- 干什么：专业 motion-graphics 成片（发布视频、产品 promo、功能揭晓、品牌 sting、kinetic type、社媒广告、CTA）：找品牌独有概念 → 搭世界 → 用 seek-safe GSAP 运行时构建 → 用脚本闸门（look.py / lint.mjs）自检；给网站 URL 会抓品牌（色 / 字体 / 官方 logo / 文案 / 截图）；有 ElevenLabs key 可写稿配音配乐并合成
- 最佳用法：要做专业动效片 / 产品 promo 时按它的 SKILL 走（HyperFrames 或纯 HTML 均可）；先跑 `scripts/providers.sh` 看环境（Chrome、FFmpeg、HyperFrames、ElevenLabs…）
- 入口：`motionmaxxing` 的 SKILL.md（先读它）
- 成本：免费；无 ElevenLabs key 就没配音 / 配乐（明说一句继续）
- 门槛：免费；需 Chrome + FFmpeg + HyperFrames 等（`providers.sh` 自检）；带 ElevenLabs key 才写稿配音配乐
- 何时选：要发布视频 / 产品 promo / 功能揭晓 / 品牌 sting / 社媒广告 / CTA 这种专业动效片时
- 不适用：要镜头配方卡 / 电影感实拍产品片 → video-shotcraft；纯讲解片 → video-director
- 配套 skill：见它的 SKILL.md 与其 references / scripts
- 专属资源：runtime（seek-safe GSAP）、taste 判据、studies
- 文档：`motionmaxxing` 的 SKILL.md
- 定位：独立大 SKILL（补充）

**frontend-design** ○（独立大 SKILL·版式审美参考）
- 武器 id：ai-editing-frontend-design
- aliases：frontend-design、版式审美、版式参考、审美指引、对齐、层级、界面审美、避免模板感、排版对齐
- 干什么：网页 UI 的轻量审美指引（方向、字体、布局、避免模板感）；在剪辑里只借它的对齐 / 层级 / 版式审美当参考，别把视频当网页排
- 最佳用法：要做字幕 / 花字 / 图文卡 / 页面式排版时，先读它的审美原则（对齐、层级、留白）再动手；只借参考不照搬；定形后去 AI 味配 unslop-ui
- 入口：当次环境里已装才有 `frontend-design` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费；免 key（需装对应 skill）
- 门槛：无（免 key；需装对应 skill）
- 何时选：画面里的字 / 图文卡 / 字幕排版没把握，想借对齐 / 层级 / 版式审美时
- 不适用：要把视频排成网页或做真实网页 UI → 《视觉设计》；要成套版式系统 + 检查门 → design-taste-frontend
- 配套 skill：frontend-design（先读它的 SKILL.md；没装先问用户）
- 定位：补充（独立大 SKILL·版式审美参考）

**design-taste-frontend** ○（独立大 SKILL·版式审美参考）
- 武器 id：ai-editing-design-taste-frontend
- aliases：design-taste-frontend、tasteskill、版式审美、版式系统、成套版式、对齐、层级、检查门、反 AI 感
- 干什么：成套公司官网 / 产品 / 店铺落地页的版式打法 + 真实浏览器检查门（要 Node 22+ 与 Chrome/Edge/Chromium）；在剪辑里只借它的对齐 / 层级 / 成套版式系统当参考，别把视频当网页排
- 最佳用法：一整套图文卡 / 多屏版式要对齐、要成套层级时，借它的版式系统；检查门只在真做网页时用；定形后去 AI 味配 unslop-ui
- 入口：当次环境里已装才有 `design-taste-frontend` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费；要 Node 22+ 与 Chrome/Edge/Chromium（需装对应 skill）
- 门槛：要 Node 22+ 与 Chrome/Edge/Chromium；需装对应 skill（只借版式参考可不跑检查门）
- 何时选：一整套图文卡 / 多屏版式要对齐、要成套层级时
- 不适用：只要轻量审美指引 → frontend-design；要排真实网页 → 《视觉设计》
- 配套 skill：design-taste-frontend（先读它的 SKILL.md；没装先问用户）
- 定位：补充（独立大 SKILL·版式审美参考）

**unslop-ui** ○（独立大 SKILL·版式审美参考）
- 武器 id：ai-editing-unslop-ui
- aliases：unslop-ui、去 AI 味、去 slop、清理装饰、版式清理、对齐、最后一遍清理
- 干什么：只做最后一遍清理——去 AI 味文案、装饰 chrome（eyebrow、01/02/03 编号、多余 badge / 箭头）与图表杂物；在剪辑里只借它的对齐 / 层级收尾规则（清掉花哨装饰），不做版式重设计，别把视频当网页排
- 最佳用法：成片 / 图文卡定形后最后一遍清理用；只借清理清单和收尾原则，不重做版面
- 入口：当次环境里已装才有 `unslop-ui` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费；免 key（需装对应 skill）
- 门槛：无（免 key；需装对应 skill）
- 何时选：成片 / 图文卡定形后要去 AI 味、清装饰收尾时
- 不适用：要重定版式 → frontend-design / design-taste-frontend；要排真实网页 → 《视觉设计》
- 配套 skill：unslop-ui（先读它的 SKILL.md；没装先问用户）
- 定位：补充（独立大 SKILL·版式审美参考）

**《写作》手册** ○（手册型武器）
- 干什么：写文案 / 口播稿 / 脚本——口播文案 / 文案方向 / 口播稿 / 脚本 / 旁白 / 广告文案 / 改稿润色
- 什么时候用：要写文案 / 口播稿 / 脚本（写作阶段）时
- 入口：读《写作》手册 + 武器库 `writing-exp`，查 `list.mjs --weapons "<任务>" --parent writing`
- 门槛：按那本手册各工具的门槛

**《AI生成》手册** ○（手册型武器）
- 干什么：AI 生成画面——真正跑图 / 跑视频、出片 / 写 / 改生图提示词 / 生视频分镜 / 镜头方法 / 成套单件图 → 总览海报（拼版，不重新生成）（不登记模型清单，模型按当次环境装的）
- 什么时候用：要 AI 生成画面时
- 入口：读《AI生成》手册 + 武器库 `ai-gen-exp`，查 `list.mjs --weapons "<任务>" --parent ai-gen`
- 门槛：按那本手册各工具的门槛

**《AI语音》手册** ○（手册型武器）
- 干什么：AI 配音 / 语音——中文口播 / 多语言 / 音色克隆 / 字幕时间戳 / 数字人 / 口型 / 变声 / 实时语音
- 什么时候用：要 AI 配音 / 语音时
- 入口：读《AI语音》手册 + 武器库 `ai-voice-exp`，查 `list.mjs --weapons "<任务>" --parent ai-voice`
- 门槛：按那本手册各工具的门槛

## 三、预设（只作候选：查到告知用户「有可选预设，要不要用」，用户选了才参考，不直接套用）

> 11 张预设是常见片种的整套可选打法（参考标准流程，不是必须走的固定流程）：按具体项目增删 / 合并 / 调序；**【停】** = 这一步做完停下来给用户看，用户点头再往下（用户说「你定 / 一口气做完」可合并）；工具不写死在卡里，每步按武器表 + 武器配套现查（`list.mjs --weapons "<这一步>" --parent ai-editing`；要写文案 / 脚本、AI 生成画面、AI 配音查武器表最后三行的《写作》《AI生成》《AI语音》手册）。

### P01 口播成片

拿一段真人对着镜头说话的原片，理稿、剪气口、配字幕修音，做成可直接发布的成片。

- **适用**：手里已有真人出镜讲话的原片（自己录的 / 别人给的），要剪成带字幕、音画干净的成品口播视频（口播号、单人讲解、访谈单人片段）。
- **骨架（步骤 + 每步交付）**：1 定主题与目标【停】→ 内容简报（主题 / 平台 / 时长）→ 2 听写并分段 → 带时间戳的分段稿 → 3 镜头与包装规划【停】→ 镜头及包装方案 → 4 备素材【停】→ 字幕、音频与素材清单 → 5 定剪辑方案 → 剪辑方案（切点与字幕样式）→ 6 合成出片 → 成片 → 7 打包发布【停】→ 标题简介与导出包。
- **适配规则**：光说话不配图 → 第 3、4 步可并成一步；赶时间只留第 1 步与第 7 步两次确认；磨皮 / 提亮 / 调色 / 修音 / 改画幅 / 动效字幕按原片底子挑；横改竖在合成步重新构图；只改标题简介 → 只重做第 7 步，重剪从第 5 步起，改口径才回第 1 步。
- **注意**：听写稿是根——关键段落抽听核对，分段按话题转折切，时间点要和实际说话对得上；字幕与口型要对得上；镜头方案盖满全片、不留没人管的空段；切点别超出原片时长；同样的问题别反复原地改，还不行就退回上一步换做法。
- **不适用**：没有现成素材、要从零写稿配音加画面（走 P02）；长片拆多条（走 P07）。

### P02 知识讲解动画

给一个主题或参考片，先调研出多个选题方案，再做带旁白、画面和配乐的讲解成片。

- **适用**：手上只有一个主题（或参考视频），想用 AI 做出几分钟带旁白、字幕、配乐的知识讲解短片；愿意先确认方案和预算再开工。
- **骨架（步骤 + 每步交付）**：1 选题调研 → 调研简报 → 2 创意提案【停】→ 创意方案与报价 → 3 脚本撰写【停】→ 旁白脚本 → 4 分镜规划【停】→ 分镜与素材需求表 → 5 素材生成【停】→ 旁白 / 配图 / 配乐包 → 6 剪辑合成 → 成片与剪辑表 → 7 发布打包【停】→ 导出包与发布文案。
- **适配规则**：有参考片 → 先拆解参考、做出差异，并加 10–15 秒样片确认；无参考片跳过；短项目可把脚本 + 分镜、剪辑 + 合成各并一步；画风可选干净专业 / 扁平动效 / 极简图示 / 自定义；时长按项目定；要 AI 生成画面查《AI生成》（`--parent ai-gen`），要 AI 配音查《AI语音》（`--parent ai-voice`）；要写脚本 / 口播稿查《写作》手册（`--parent writing`）。
- **注意**：调研找几个真不同的角度、来源带链接可查；观众疑问来自真实讨论，别编数据；几个方案要在结构、钩子、受众上真不同，报价逐项列清、给不同档位，花费别超预算；脚本字数配得上目标时长，按钩子 → 铺垫 → 高潮 → 收尾写，画面保持节奏变化；分镜盖满全片、画面类型别太单一、别连续同类，素材都得做得出且画风统一；配音照定好的语速停顿，字幕别漏，配乐让着人声；成片时长跟目标对得上，别擅自换出片方式。
- **不适用**：已有实拍素材只差剪辑、要真人出镜口播（走 P01 / P09）；不愿参与前期拍板的别用。

### P03 动画讲解片

拿一个选题或参考片，做成配音、图表、动效齐全的讲解动画短片（动效 / 图表 / 数据可视化为主）。

- **适用**：有明确选题或参考片，想做成知识科普、数据图解、概念演示类动画短片，愿意先定方案和预算再开工。
- **骨架（步骤 + 每步交付）**：1 调研选题 → 调研简报与备选角度 → 2 创意提案【停】→ 三版创意方案与报价 → 3 脚本分镜【停】→ 脚本与分镜表 → 4 素材制作【停】→ 素材与配音清单 → 5 剪辑合成 → 成片 → 6 发布包装【停】→ 发布包与封面文案。
- **适配规则**：已有脚本或分镜 → 跳过调研和提案，直接从分镜或素材开工；有参考片 → 提案后先做 10–15 秒样片，点头再批量做素材；按题材定做法：数据用代码动画，图解用图表静帧，故事用 AI 片段或插画；要写脚本 / 口播稿查《写作》手册（`--parent writing`）。
- **注意**：调研要实——看几个同类作品、来源带链接可查，数据要具体可查；方案给几个真不一样的方向，写明动画形式、复用套路和逐项报价；先定声音架构（单旁白 / 角色对白 / 旁白 + 角色）；台词字数配得上目标时长；留够画面停留和逐条出现的时间，旁白段压低配乐，动效服务信息层级；数学数据别过度简化；成片里文字图表清晰、音画同步、时长跟目标对得上。
- **不适用**：真人实拍、口播、纯剪辑混剪或长内容切条（走 P01 / P06 / P07）。

### P04 数字人口播

拿一份口播稿或要点，做成数字人出镜、图文点缀的口播短片。

- **适用**：手里有口播稿或要点、能用数字人出镜（或已有现成出镜素材），画面以主持人撑场、配图只做辅助的更新通报、培训、销售介绍或短解说。
- **骨架（步骤 + 每步交付）**：1 立项定调【停】→ 口播简报（含出镜方式）→ 2 写口播稿【停】→ 分场口播稿 → 3 定画面布局【停】→ 画面布局方案 → 4 出镜与备料【停】→ 素材清单与出处 → 5 剪辑合成 → 剪辑方案与成片 → 6 导出交付【停】→ 导出包与发布记录。
- **适配规则**：数字人不可用 → 有现成出镜素材走对口型，没有就先问要不要改图文配音（稿子照用）；简单口播可把布局并入备料、简报并入稿子；要出多比例版本 → 布局阶段先规划横竖版；风格底色可选干净专业 / 扁平动态图形；数字人 / 口型 / 配音工具查《AI语音》（`--parent ai-voice`）；要写口播稿查《写作》手册（`--parent writing`）。
- **注意**：出镜方式先定死（数字人 / 现成出镜片段 / 改图文配音），走不通就明说记下，别硬做半成品；稿子要像人话、念得顺，时长按中文口播字数估，换场别切在半句话上；主播永远是画面主角——配图、字幕只做点缀，背景最多 2–3 套，字幕别挡脸；口型对不上、字幕挡脸、人声发闷一样都别放过；结尾引导落得干脆，元数据对受众，缩略图干净带出主播正脸，主版衍生版分清。
- **不适用**：要复杂动画、实景拍摄、多角色剧情，或没有数字人工具又不想改图文配音（走 P02 / P06）。

### P06 电影感情绪短片

拿现成素材或参考视频，按情绪曲线做成预告片、品牌片、混剪等有电影感的成片。

- **适用**：有实拍素材、现成图片或参考视频，想做预告片、品牌片、混剪、情绪短片或 3D 场景漫游，愿意在关键节点先确认方向再往下做。
- **骨架（步骤 + 每步交付）**：1 调研与提案【停】→ 参考方向简报与提案 → 2 脚本与节拍【停】→ 情绪节拍脚本 → 3 分镜与场景【停】→ 分镜表与场景方案 → 4 素材与配乐【停】→ 素材清单与配乐方案 → 5 剪辑与合成 → 剪辑表与成片视频 → 6 导出与交付【停】→ 导出包与发布信息。
- **适配规则**：有参考视频 → 提案后先做 10–15 秒样片，调性对了再批量；有实拍或现成素材就以素材为主，生成画面只补缺口（查《AI生成》`--parent ai-gen`）；短片可把脚本和分镜并成一步；标题动效 / 快剪预告走动效合成，画面为主走视频合成；3D 用同一套精细场景，灰模不行；要写脚本查《写作》手册（`--parent writing`）。
- **注意**：先定情绪曲线：铺垫 → 揭晓 → 落地，节拍层层递进，落地段要跟铺垫明显不同；强镜头别剪碎、别反复盖镜头；配乐和音效按节拍铺，调色和转场都为情绪服务；标了要动的地方必须用真实视频片段，不能拿静图代，成片也不能悄悄降级成静帧；台词字幕卡宁少勿多，AI 生成插入镜头只补缺口；声音管住动态、人声清楚；开工讲明工具与理由（样片还是批量），定了的规格路线不许悄悄换，成片和衍生版分清标注。
- **不适用**：纯口播、教程、访谈讲解（靠信息密度取胜，走 P01 / P02）；没有素材又不想做样片确认的慎用。

### P07 长视频切片

拿讲座、直播、访谈等长视频，拆成多条独立短视频，配字幕文案分平台出片。

- **适用**：已有十几分钟以上的长视频（讲座、直播回放、演讲、访谈），想一次拆出多条能单独发布的短视频分投各平台。
- **骨架（步骤 + 每步交付）**：1 定切条目标【停】→ 切片简报（条数 / 平台 / 标准）→ 2 转写并选段【停】→ 全文转写稿与候选片段榜 → 3 定切点画幅【停】→ 每条入出点与画幅方案 → 4 字幕与包装【停】→ 字幕、音频与包装素材清单 → 5 逐条剪辑 → 每条剪辑方案与钩子位置 → 6 批量合成 → 成片与渲染清单 → 7 整理发布包【停】→ 分平台发布包、文案与排期。
- **适配规则**：已有准确转写稿 → 可省转写；只投一个平台 → 画幅和发布信息只做一套；简单直切 → 剪辑与合成并成一步；不需要排期 → 砍掉发布打包；访谈重观点、课程重干货、直播重高能瞬间；画面不变的纯口播 → 切点可并进选段。
- **注意**：条数按长素材长度估；候选段至少备到目标条数，多备再排序挑；每条要脱离原片也看得懂，切点别落在半句话中间，钩子放进前 2–3 秒；选段别全挤在原内容同一部分，要覆盖不同话题和时刻，整批像一套系列；每条字幕时间按片段新起点重新对齐，整批音量、字幕样式和品牌包装保持一致；按平台逐条核对画幅、分辨率和时长别超限。
- **不适用**：从零策划原创、只做单条精剪，或原片不足 10 分钟拆不出几条（走 P01 / P02）。

### P08 纪实主题混剪

拿现成实拍素材按主题蒙太奇剪成一条短片，配乐加片尾金句收尾。

- **适用**：想做一条不靠旁白、用真实素材并置出情绪或观点的主题短片（蒙太奇、散文电影、年代拼贴）。
- **骨架（步骤 + 每步交付）**：1 定主题基调【停】→ 主题基调简报 → 2 排镜头格子【停】→ 镜头清单 → 3 找素材选片【停】→ 逐镜素材清单 → 4 定剪辑节奏【停】→ 剪辑方案 → 5 合成出片 → 成片 MP4。
- **适配规则**：素材不够 → 去「通用配套 · 素材来源」找现成实拍素材、用 `yt-dlp` 下参考视频；每格备几条候选再筛；旁白默认不加，用户明说要才加；配乐和片尾金句默认保留，用户明说不要才省；超短片可把定调与排镜并一步。
- **注意**：主题一句话、情绪只选一种、时长结构写清；配乐和片尾金句是标配，旁白默认不加；每格写具体名词 + 形容词，配短搜索词，有主角镜头，总时长跟目标对得上；只用真实素材、不生成画面；每格恰好一条不重复用，都记来源；主角镜头停最久、过渡最短，相邻两刀别同主体又同景别，转场种类别太多，每刀有理由，少切多停；统一调色，成片与计划对得上；片尾金句叠在末镜上、不能落在黑底上，也不占正片时长。
- **不适用**：讲知识点、真人出镜口播、剧情预告或要 AI 生成画面（走 P01 / P02 / P06）。

### P09 实拍加图文包装

拿现成实拍素材，配图解、贴片和生成镜头，剪成主片和平台版本。

- **适用**：手里已有采访、产品、录屏或混剪等实拍素材，要加图解、贴片或生成镜头补信息、出多平台版本。
- **骨架（步骤 + 每步交付）**：1 定片型定配比【停】→ 创意简报与决策记录 → 2 写脚本分主次【停】→ 脚本（标清实拍 / 包装段）→ 3 分镜定包装【停】→ 分镜表（每镜定主辅）→ 4 备齐包装素材【停】→ 素材清单（含生成件）→ 5 剪出实拍主干 → 剪辑方案 → 6 合成出成片 → 成片 → 7 打包交付【停】→ 交付包与发布清单。
- **适配规则**：简报与脚本可合为一次确认；剪辑与合成可连着做；素材够用时备料只做筛选和字幕、不生成新镜头；发布可只交主片；按平台分叉——竖版横版共用底片只换版式，缩屏后图和字仍要看得清；要 AI 生成镜头查《AI生成》（`--parent ai-gen`）；要写脚本查《写作》手册（`--parent writing`）。
- **注意**：先钉死实拍主干是什么，包装只为补信息缺口、不能盖过原始画面；脚本和分镜标清哪段靠实拍、哪段靠包装，别写手上没素材的镜头；同屏包装最多叠 2 层；实拍原声、配音和配乐要接得顺；先把实拍主干剪顺再上包装，主片和拆条分开，说明写清实拍与生成构成；定了合成方式别临时偷换；生成包装的质感要跟实拍对齐，模板件尽量复用。
- **不适用**：没有实拍素材、全靠生成或动效（走 P02 / P03）；只要简单裁剪、不配包装（走 P01）。

### P10 多语言译制版

拿现成一条源视频，按语种转写翻译、做字幕配音，必要时对口型，出多语言成片。

- **适用**：手里已有一条带清晰原音轨的成片，要出多语言字幕、配音或口型版本；画面沿用、不重拍。
- **骨架（步骤 + 每步交付）**：1 定语言与交付方式【停】→ 本地化需求单 → 2 转写并翻译稿件【停】→ 原文转写与译文脚本 → 3 定分语言处理方式【停】→ 分语言配音方案 → 4 做字幕与配音【停】→ 分语言字幕与配音 → 5 剪辑对齐 → 对齐方案 → 6 合成各语言成片 → 各语言成片 → 7 打包发布【停】→ 各语言交付包与发布记录。
- **适配规则**：按语种分三档——纯字幕 / 配音 / 配音 + 口型，只做字幕的语种砍掉配音和口型；口型只给正脸、嘴部清楚的镜头；音频增强、画面裁切、逐镜检测按需开，没屏幕字可跳过；原片结构尽量不动，译文超时先改译文或动镜头、别硬拉；语种多时按优先级分批做；配音 / 口型工具查《AI语音》（`--parent ai-voice`）。
- **注意**：转写稿带时间码并核对准——原文听错一句，翻译、字幕、配音全跟着错；品牌名、专有名词、固定说法锁进术语表全片统一，译文先给用户定稿再进配音；不少语言译文比原文长两三成，提前估时长，差超半秒先改译文或调镜头；每语种配音核对发音（人名 / 品牌易读错）和字幕时间点，画面花字、标题另列清单重做；文件名带语言代码，字幕和配音对得上拍，CTA 和法务文案别翻丢，交付包视频 / 字幕 / 标题要成套。
- **不适用**：没有源视频、要从零拍或换语言重做；只要听写文案、不做成片。

### P11 播客切条成片

拿一段现成播客音频或视频，拆成多条字幕短视频、金句卡和整集配图版。

- **适用**：手里已有录好的播客（单人、访谈或圆桌都行），想一次拆出多条能发各平台的短视频，或再配一版整集视频。
- **骨架（步骤 + 每步交付）**：1 定交付清单【停】→ 需求简报（片种 / 平台 / 条数）→ 2 转写挑高光【停】→ 带说话人时间轴的转录稿与金句候选 → 3 定画面打法【停】→ 每条成片的画面形式方案 → 4 备字幕与卡片【停】→ 全套字幕、金句卡与配图清单 → 5 剪辑定稿 → 每条成片的时间线 → 6 合成出片 → 成片视频与渲染结果 → 7 配发布信息【停】→ 各平台标题文案与发布排期。
- **适配规则**：只做短条 → 砍掉整集配图版；素材或预算不够也只保切条；纯音频 → 做字幕卡点、金句卡或声波图；有播客视频优先用原画面；单人播客可简化说话人标注，多人访谈必须分清谁在说；配图配乐按需增减。
- **注意**：原音质是底线——别过度压缩或反复降噪，混音只做音量平衡；每条切片要脱离整集也看得懂，开头三秒内抛钩子，交代节目名和说话人；转写必须带说话人区分和时间戳，金句候选数不少于目标条数；整集版要克制（轻图文 + 章节标记就行，别堆复杂动画），各条风格音量统一；字幕全覆盖、成片按平台规格逐条核对能播；标题文案分平台写并附排期。
- **不适用**：从零写稿、拍摄的原创口播或讲解；没有现成播客素材。

### P12 录屏演示成片

拿现成录屏或脚本化的终端操作，配缩放标注、字幕和净音，剪成演示成片。

- **适用**：手里已有真实录屏，或操作能靠命令脚本复现，要做软件界面演示、安装教学、产品走查短片。
- **骨架（步骤 + 每步交付）**：1 定演示目标【停】→ 创作简报（演示内容 / 平台 / 时长）→ 2 写讲解与时间点【停】→ 带时间码的分段脚本 → 3 规划放大与标注【停】→ 缩放与标注分镜表 → 4 备字幕配音素材【停】→ 素材清单（字幕 / 配音 / 贴片 / 净音）→ 5 剪辑对齐标注 → 剪辑方案 → 6 合成出片 → 成片视频 → 7 配发布信息【停】→ 发布包（成片 / 元数据 / 封面）。
- **适配规则**：真实界面或结果难预料 → 用真录屏；命令行、安装、配置可预演 → 用合成终端动画；有讲解的录屏，脚本步只转写标时间，没讲解再补配音字幕（查《AI语音》`--parent ai-voice`）；短演示可把分镜并进脚本；不对外发布就砍掉配发布信息；演示简单时可省单独备料，字幕贴片直接剪进去；要写讲解脚本查《写作》手册（`--parent writing`）。
- **注意**：裁切放大后界面小字还得看得清；标注、箭头别挡住要讲的按钮，字幕别压关键区；放大推拉少而稳、别全程晃，加载 / 打字停顿这类死时间剪掉或加速，让观众跟得上；键盘声、底噪清干净，人声清楚，字幕时间跟讲解对得上；真录屏先藏好账号、密钥和弹窗；定下的出片方式（真录屏或合成动画）别中途偷换；章节按操作步骤分，标题简介带软件关键词。
- **不适用**：没有录屏素材也没有可复现的操作、只想用动画讲原理，或真人出镜口播为主（走 P02 / P01）。

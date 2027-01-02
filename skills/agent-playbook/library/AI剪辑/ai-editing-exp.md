---
name: ai-editing-exp
description: 〈AI剪辑〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: ai-editing
updated: 2027-01-02
---

# AI剪辑 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要写文案 / 脚本、AI 生成画面、AI 配音语音、语音转文字（转写），按武器表最后三行的《写作》/《AI生成》/《AI语音》手册去读那几本的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> **核心工具**：Cinetic Studio 3.1（`cinetic-studio`，独立大 SKILL；版本以官网为准）——本手册核心工具，默认优先使用；按任务需要可混用本表其他工具（不要求全片只用它一个）。Cinetic Studio 与 **Cinetic 2**（`cinetic`，挂在 Remotion 下的 React 套件）不是同一个工具，别混。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段把候选连同门槛摆给用户挑（用户授权自主时自己选定，写明选谁、没选谁、为什么），别默认沿用上一次用过的；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 这一步它能干什么）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill / 升级配件）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent ai-editing`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本矩阵按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（加工 → 字幕 → 看片校验 → 增强 → 配乐音效 → 素材 → 3D → 图表动画 → 录屏 → 文案 / 口播稿 / 脚本（写作） → 设计系统 / 版式审美 → 成片 → 生成 / 语音；末尾一列门槛 / 成本）。`工具简介` 列 = 一句话说清这个武器是干什么的（小白也能看懂）。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标）+ 这个武器在**这一列这个功能**下能干的活 + 门槛短标（`key: …` / `免 key`）；干不了写 `—`。表后 `- 选型（功能）：…` 说清什么情况挑谁。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL（不依赖真工具、只靠 SKILL 自己的方法流程就能干也算，如 `Cinetic Studio`、`frontend-design`、`design-taste-frontend`、`rea-video` 等设计 SKILL）、手册型武器（《写作》手册、《AI生成》手册、《AI语音》手册）。不是武器：素材站 / 参考站 / 组件站（→「通用配套」）、换渲染栈 / 换工具栈备选（→「备选」）、配套 skill（挂工具卡下）。
> **不设上限**：能干这个功能的工具都列出来。

**功能 × 武器矩阵（整本一张：39 行 × 36 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 剪辑（切段 / 拼接 / 去气口 / 换画幅） | 音频处理（混音 / 响度 / 降噪） | 转码 / 封装 | 字幕生成 / 烧录 | 取已有字幕 | 人脸跟踪 / 构图数据 | 看片 / 抽帧 / 出片校验 | 人脸 / 肤质增强 | 抠图 / 去背景 | 超分 / 放大 | 配乐（整曲 / 器乐） | 配乐跟画面 / 剪辑点 | 带人声 / 歌词歌曲 | 音效 / SFX | 音乐节拍混剪 | 下载参考视频 / 字幕 | 按段落选片 / 语料库检索 | 3D 世界 / 地形飞越 | 单个 3D 资产（道具 / 角色） | 资产库 / GLTF 导入 | 视频里用 3D / 渲染 | 代码高亮图 | 数学公式 / 演算动画 | 录屏（自动 / 专业） | 文案 / 口播稿 / 脚本（写作） | 设计系统 / 版式审美 | HTML/CSS/GSAP 动效片 / 渲染器 | 整条实拍信息流 / 总装 | 纯动效 / 知识讲解 | 电影感产品片 / 镜头语言 | 参考片复刻 / 社媒爆款 | AI 生成画面 | AI 配音 / 语音 | 门槛 / 成本 | 配套卡 |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| ffmpeg / ffprobe | 剪视频的万能命令行 | ○ 切段 / 拼接 / 去气口 / 换画幅 / 展示卡 / 兜底（免 key；改画幅 / 人脸跟踪配 opencv / mediapipe） | ○ 音频增强 / 混音 / 响度 / 降噪 | ○ 转码 / 封装 | ○ 加字幕 / 烧录字幕 / 压字幕 / 软字幕混流（免 key；样式烧字幕走 Remotion） | — | — | ○ 抽帧 / 截图、场景 / 镜头切点（滤镜启发式）、时长 / 音频 / 规格校验（ffprobe；免 key） | ○ 整帧磨皮 / 锐化 / 提亮 / 降噪（滤镜，不做人脸定位；眼部增强配 opencv / mediapipe） | ○ 绿幕 chromakey 抠像 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 快速 / 自动化录屏：录屏 / 录区域 / 录声（免 key） | — | — | — | — | — | — | — | — | — | 免费本地；免 key | → 卡：ffmpeg-skill |
| Auto-Editor | 按音量自动剪掉静音 / 死时间 | ○ 按音量（也可按运动 / 字幕）自动去气口、剪掉静音与死时间；可导出 mp4 或剪辑软件时间线（免 key） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费开源（Unlicense）；免 key；待装：官方二进制（以官网安装页为准） | → 卡 |
| BMTS-Lite | 跟着音乐节拍自动混剪 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ★ 一首音乐 + 多段素材自动卡点混剪、自动画幅 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（按 README 要求准备独立 Python 环境）；AGPL-3.0 | → 卡：ffmpeg |
| youtube-transcript-api | 拉 YouTube 现成字幕 | — | — | — | — | ○ 拉 YouTube 已有字幕 / 自动字幕，不用下视频 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip）；免 key | → 卡 |
| opencv / mediapipe | 识别人脸位置和眼部 | — | — | — | — | — | ○ 逐采样帧人脸检测：主脸框 bbox + 置信度，供自动重构 / 构图（无姿态 / 关键点） | — | ○ 眼部增强：去黑眼圈、提亮、锐化 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip） | → 卡：ffmpeg |
| PySceneDetect | 镜头切点检测 | — | — | — | — | — | — | ○ 镜头边界检测（自适应算法）：输出切点时间码，或按镜头切分视频 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费开源（BSD-3-Clause）；免 key；待装：pip install scenedetect | → 卡 |
| rembg | 一键去背景 | — | — | — | — | — | — | — | — | ○ 抠图 / 去背景：透明底、纯色换背景 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip；默认模型 bria-rmbg 商用需 BRIA 授权） | → 卡：ffmpeg |
| ElevenLabs | AI 生成配乐和音效 | — | — | — | — | — | — | — | — | — | — | ○ 整曲人声 / 器乐 / 带唱配乐（时长参数仅 prompt 模式；默认模型已换代，按官网文档显式指定现行音乐模型）（key: ELEVENLABS_API_KEY；要付费订阅） | ○ 传视频，按画面生成同步配乐与音效，可分出多轨（无时长参数；key: ELEVENLABS_API_KEY；要付费订阅） | ○ 整曲带人声 / 歌词（prompt 写唱；只要器乐传 force_instrumental）（key: ELEVENLABS_API_KEY；要付费订阅） | ○ 随画面同步生成音效，可分出多轨（key: ELEVENLABS_API_KEY；要付费订阅） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要付费订阅；要 key：ELEVENLABS_API_KEY | → 卡：music 等 3 个 |
| Google Lyria | AI 生成器乐配乐 | — | — | — | — | — | — | — | — | — | — | ○ Lyria 文生配乐：器乐 / 风格配乐（key: GEMINI_API_KEY） | — | ○ 带人声 / 歌词的完整歌曲（现行模型支持，以官方文档为准；key: GEMINI_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量（无免费层）；要 key：GEMINI_API_KEY / GOOGLE_API_KEY | → 卡：lyria 等 2 个 |
| Suno | AI 写歌 | — | — | — | — | — | — | — | — | — | — | ○ 器乐 / 任意流派（官方 MCP 走账号 credits） | — | ○ 完整歌曲（人声 + 歌词），可用时长 / 模型档位以官网为准（官方 MCP 走账号 credits） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 按账号 credits（含 Free 计划）；走官方 MCP / 网页（免 API key） | → 卡 |
| MiniCut | 超分、配乐、音效一把抓 | — | — | — | — | — | — | — | — | — | ○ 成片超分 / 放大（MiniCut CLI 调 Topaz 云端；按 credits 计费） | ○ 按提示词生成配乐（MiniCut 账号下的 Lyria） | ○ 本地按剪辑点配乐，不加 credits | ○ Lyria 模型，可带唱（MiniCut 账号） | ○ 文字生成单条音效（时长按所选模型说明，以官网为准） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 按 credits 计费（MiniCut CLI；先打印报价、用户确认后带 --yes 重跑） | → 卡：minicut 等 6 个 |
| ACE-Step 1.5 | 开源本地整曲生成（带人声 / 器乐） | — | — | — | — | — | — | — | — | — | — | — | — | ○ 开源本地整曲生成：带人声 / 歌词、可 LoRA，也做器乐（免 key） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费开源（MIT）；免 key；待装：按 README 装环境并下权重；推荐 CUDA GPU（显存以 README 为准） | → 卡 |
| yt-dlp | 下载网上的视频 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 按 URL 下载视频 / 音频 / 元数据 / 网站已有字幕文件 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip；YouTube 完整支持还要 yt-dlp-ejs + JS 运行时） | → 卡 |
| CLIP | 按文字找片段 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 文本到片段排序、视觉 kNN、MMR 去重（要先有语料库） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费本地（numpy / transformers / torch）；首跑下权重 | → 卡 |
| Three.js | 网页里做 3D 画面 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ★ 代码里写 3D 场景（Remotion 走 @remotion/three） | — | ★ 可直接加载 GLTF / PBR 资产 | ★ 进 Remotion 渲染 3D 画面 | — | — | — | — | — | — | — | — | — | — | — | — | 免费开源 npm；免 key | → 卡 |
| Blender | 3D 建模渲染软件（可 AI 驱动） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 建模 / 渲染大场景素材 | ○ 建模 / 动画 / 渲染 3D 资产（手工，或 AI 写 bpy 脚本 / MCP 驱动；AI 生成的 3D 模型也能导入再加工） | — | ○ 渲出的素材进剪辑线 | — | — | — | — | — | — | — | — | — | — | — | — | 免费开源软件；免 key；装前先问用户；AI 生成 3D 那部分要第三方 key 或付费 | → 卡 |
| Sculta | 给 AI 用的 3D 建模引擎（文字造静态物件） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 文字写 Sculta-Pipe 脚本建静态 3D 物件（零件 / 外壳 / 道具 / 字模）：自动几何校验 + 预览图 + 导 GLB / STL / STEP（免 key；Node 或装原生版） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | 免费开源（MIT）；免 key；Node 跑 npx 或装原生版（Windows 有安装脚本） | → 卡 |
| Atlas Cloud | 文字生成 3D 模型 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 文生 / 图生 / 多视图 3D（可开 PBR；key: ATLASCLOUD_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：ATLASCLOUD_API_KEY（或官方 MCP OAuth / CLI） | → 卡：3d-asset-generation 等 4 个 |
| Meshy | 文字 / 图片生成 3D 模型 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 文生 / 图生 / 多视图转 3D（轻量到高精多档，模型以官网为准）（key: MESHY_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：MESHY_API_KEY（API 仅 Pro 及以上付费套餐） | → 卡：meshy-3d-agent 等 4 个 |
| fal.ai | 3D 模型和配乐 API | — | — | — | — | — | — | — | — | — | — | ○ 定时长器乐配乐（ElevenLabs Music 经 fal；参数以模型页为准）（key: FAL_KEY） | — | — | — | — | — | — | — | ○ 文生 / 图生 3D、多物体重建（模型清单以 fal 模型页为准；key: FAL_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：FAL_KEY | → 卡：3d-asset-generation 等 5 个 |
| 腾讯混元 3D（Hunyuan3D） | 腾讯混元的 3D 生成（API + 开源权重） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 混元 3D 生成：腾讯云 API 模型 + 开源 Hunyuan3D 权重本地跑（key 走腾讯云） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量（腾讯云）；开源权重免费本地（要 GPU）；网页有每日免费额度（以官网为准） | → 卡 |
| Tripo | Tripo3D：文生 / 图生 3D 模型 API | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 文生 / 图生 3D（H3.5 / P 系列；按量计费，key: TRIPO_API_KEY） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | API 按量；要 key：TRIPO_API_KEY | → 卡 |
| Pygments | 代码出高亮图 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 带主题 / 行号 / 标题的代码卡片图 | — | — | — | — | — | — | — | — | — | — | — | 免费本地（pip） | → 卡 |
| Carbon | 代码截图 / 高亮卡片图 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 把代码排成带窗口、主题、阴影的截图卡片（carbon.now.sh） | — | — | — | — | — | — | — | — | — | — | — | 免费开源（MIT）；免 key（网页版）；无官方 API | → 卡 |
| manim | 数学公式动画 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ ManimCE 数学 / 公式动画：写 Python 场景代码出片 | — | — | — | — | — | — | — | — | — | — | 免费本地（pip；要 FFmpeg + LaTeX） | → 卡：manimce-best-practices 等 2 个 |
| Cap | 带鼠标高亮的录屏 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 摄像头画中画、光标高亮、点击效果（录制在 Cap 界面完成） | — | — | — | — | — | — | — | — | — | 客户端个人免费；商用要授权（开源部分主体 AGPLv3）；要装 Cap | → 卡 |
| OBS Studio | 免费开源的专业录屏 / 直播软件 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 专业录屏：多场景 + 多源（屏幕 / 窗口 / 摄像头 / 麦克风 / 浏览器源）合成录像、硬件编码、虚拟摄像头（免 key） | — | — | — | — | — | — | — | — | — | 免费开源（GPL-2.0）；免 key；装前先问用户 | → 卡 |
| Remotion | React 写代码生成视频 | — | — | — | ○ 样式烧字幕（词级高亮 / 分页）（免 key；需 Node（版本以官网为准）+ npx） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 用 @remotion/three 渲染 3D 画面（配 Three.js） | — | — | — | — | — | ○ React 渲染栈 | ★ 代码渲染成片 / 片段 + ffmpeg 混流封装（首选） | ○ React 组件 + 官方 skills（要 React 组件工程 / 已有 Remotion 项目走它） | ○ 引擎（配 video-shotcraft） | — | — | — | 本地免费（个人 / ≤3 人）；云渲染另计 | → 卡：remotion-best-practices 等 15 个 |
| video-shotcraft | 电影感镜头配方 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 审美规则（aesthetic-rules） | — | — | — | ★ 镜头配方卡、相机运动、审美规则 | — | — | — | 免费开源（Apache-2.0）；要 Node + npm + ffmpeg（版本以 README 为准） | → 卡 |
| HyperFrames | HTML 写动效视频 | — | — | — | ○ 字幕条等现成 block（yt-lower-third、shader transitions 等；不支持逐词字幕烧录） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ HTML/CSS/GSAP 渲染栈（Node 版本以官方 README 为准 + npx + ffmpeg） | ○ HTML/CSS/GSAP 渲染栈 | ○ 动效字 / 产品 promo / 发布片 | △ 高动效产品 promo / 发布片（无镜头配方，镜头语言首选 video-shotcraft） | — | — | — | 本地免费：Node（版本以官方 README 为准）+ FFmpeg + npx hyperframes；免 key | → 卡：hyperframes 等 9 个 |
| Bang Motion | 单 HTML 文件的浏览器动效 skill | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 单文件 index.html 的浏览器动效片（opener / promo / 产品演示 / kinetic type / explainer） | — | — | — | — | — | — | 免费开源（MIT）；免 key；按 README 装 skill | → 卡 |
| iart-ai/motion-skills | 开源动效 skill 合集（讲解 / 图表 / 信息图） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 成体系动效 skill 包：explainer-video / chart-animation / animated-infographic / remotion-video 等，按需装 | — | — | — | — | 免费开源（MIT）；免 key；npx skills add 装 skill（在线版要账号） | → 卡：explainer-video 等 10 个 |
| Cinetic Studio | 导演驱动 / 质感动效片与业务片 | — | — | — | — | — | — | ○ 抽帧联系表 / 节奏弱段定位 / 成片导出校验（study / tempo / review；免 key） | — | — | — | ○ 现成配乐来源推荐 + 等响试听对比（sound / listen；不生成音乐） | — | — | ○ 音效来源推荐 + 攻击点对准画面（sound / rhythm；不生成音效） | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ★ 动效字 / 视觉文章 / 发布片 / 讲解（Python 逐帧绘制 + 官方 studies；本手册核心工具优先） | ○ 产品发布片 / 产品广告 / 功能更新（导演参考；无镜头配方；本手册核心工具，按任务优先） | — | — | — | 本地免费（MIT 开源）：Python 3.10+ + FFmpeg + pip 绘图依赖；免 key | → 卡：cinetic-studio |
| rea-video | 逐镜头逆向拆解参考片、给复刻方案的 agent skill | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 逐镜头逆向拆解（拍的 / AI 生成 / 代码做的）→ VIDEO.md 拆解与复刻方案 | — | — | 免费开源（Apache-2.0）；本地运行（Python + FFmpeg；需 agent，版本以 README 为准） | → 卡 |
| frontend-design | 网页 UI 审美指引 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 轻量审美指引：方向 / 字体 / 版式（只借对齐 / 层级，别把视频当网页排；免 key） | — | — | — | — | — | — | — | 免费；免 key（需装对应 skill） | → 卡：frontend-design |
| design-taste-frontend | 成套落地页版式系统 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 成套落地页版式系统 + 检查门（只借对齐 / 层级，别把视频当网页排；Node 22+（以官网为准）与 Chrome） | — | — | — | — | — | — | — | 免费；要 Node 22+（以官网为准）与 Chrome/Edge/Chromium（需装对应 skill） | → 卡：design-taste-frontend |
| 《写作》手册 | 写文案 / 口播稿 / 脚本 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 查依据 / 核实事实（第二版查证）/ 口语检查·去书面腔 / 口播稿衔接·信息密度 / AI 味检查 / 说明文写作·改写；读《写作》手册武器库 `writing-exp`，查 `list.mjs --weapons "<任务>" --parent writing`（门槛依工具） | — | — | — | — | — | — | — | — | 按《写作》各工具门槛 | → 卡 |
| 《AI生成》手册 | AI 画图 / 生成视频 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ○ 真正跑图 / 跑视频、出片 / 写 / 改生图提示词 / 生视频分镜 / 镜头方法 / 成套单件图 → 总览海报（拼版，不重新生成）；读《AI生成》手册武器库 `ai-gen-exp`，查 `list.mjs --weapons "<任务>" --parent ai-gen`（门槛依工具） | — | 按《AI生成》各工具门槛 | → 卡 |
| 《AI语音》手册 | AI 配音 / 数字人 | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | — | ★ 中文口播 / 多语言 / 音色克隆 / 字幕时间戳 / 数字人 / 口型 / 变声 / 实时语音；读《AI语音》手册武器库 `ai-voice-exp`，查 `list.mjs --weapons "<任务>" --parent ai-voice`（门槛依工具） | 按《AI语音》各工具门槛 | → 卡 |

- 选型（剪辑（切段 / 拼接 / 去气口 / 换画幅））：切段 / 拼接 / 去气口 / 换画幅 / 展示卡直接走 `ffmpeg / ffprobe`；口播 / 长片按音量（或运动 / 字幕）一键自动去气口走 `Auto-Editor`（先按文档预览切点，精修回 ffmpeg）；按音乐节拍自动混剪首选 `BMTS-Lite`；整片成片要剪辑 + 总装的，首选 `Remotion`（见「整条实拍信息流 / 总装」列）。
- 选型（音频处理（混音 / 响度 / 降噪））：音频增强 / 混音 / 响度 / 降噪用 `ffmpeg / ffprobe`。
- 选型（转码 / 封装）：转码 / 封装 / 改容器用 `ffmpeg / ffprobe`。
- 选型（字幕生成 / 烧录）：压字幕 / 软字幕混流走 `ffmpeg / ffprobe`；样式化烧字幕（词级高亮 / 分页）走 `Remotion`；字幕条 block 走 `HyperFrames`。
- 选型（取已有字幕）：YouTube 已有字幕走 `youtube-transcript-api`；也可用 `yt-dlp` 取网站已有字幕文件。
- 选型（人脸跟踪 / 构图数据）：要人脸框 / 构图数据走 `opencv / mediapipe`（只给人脸框 + 置信度，无姿态）。
- 选型（看片 / 抽帧 / 出片校验）：抽帧 / 规格校验走 `ffmpeg / ffprobe`；要镜头边界检测（自适应算法）/ 按镜头切分走 `PySceneDetect`（输出切点时间码）；要按节奏找弱段 / 抽帧联系表 / 成片导出校验（时长、帧数、色彩、响度）走 `Cinetic Studio`（study / tempo / review / listen）。用其它渲染 / 动效工具（如 Remotion / HyperFrames）做的片子，需要时按需看关键处，见该工具配套卡「看关键处（按需）」。
- 选型（人脸 / 肤质增强）：整帧磨皮 / 锐化 / 提亮 / 降噪用 `ffmpeg / ffprobe` 滤镜（不做人脸定位）；眼部增强走 `opencv / mediapipe`。
- 选型（抠图 / 去背景）：抠图去背景走 `rembg`；绿幕抠像走 `ffmpeg / ffprobe`。
- 选型（超分 / 放大）：成片超分放大走 `MiniCut`（按 credits 计费；付费命令先打印报价，用户确认后带 `--yes` 重跑）。
- 选型（配乐（整曲 / 器乐））：整曲器乐 / 人声配乐 `Google Lyria` / `Suno` / `fal.ai` / `MiniCut` / `ElevenLabs`（ElevenLabs 要付费订阅；Suno 走官方 MCP）；要现成曲目的来源推荐 + 等响试听对比 → `Cinetic Studio`（sound / listen；不生成音乐）。
- 选型（配乐跟画面 / 剪辑点）：配乐跟着画面 / 剪辑点走 `ElevenLabs`（传视频，无时长参数；要付费订阅）或 `MiniCut`（本地按剪辑点配乐）。
- 选型（带人声 / 歌词歌曲）：带唱完整歌曲走 `Suno`（官方 MCP）/ `MiniCut` / `Google Lyria` / `ElevenLabs`；免费本地整曲（带唱 / 器乐，可 LoRA）→ `ACE-Step 1.5`。
- 选型（音效 / SFX）：单条音效走 `MiniCut`；`ElevenLabs` 可随画面同步生成音效；要找现成音效来源、按画面攻击点对齐 → `Cinetic Studio`（sound / rhythm；不生成音效）。
- 选型（音乐节拍混剪）：音乐节拍自动混剪首选 `BMTS-Lite`（唯一专用工具）。
- 选型（下载参考视频 / 字幕）：下参考视频 / 网站已有字幕文件走 `yt-dlp`；给已有视频加字幕 / 烧录走 `ffmpeg / ffprobe` 或 `Remotion`。
- 选型（按段落选片 / 语料库检索）：按段落选片 / 语料库检索走 `CLIP`（先有语料库；权重经 transformers 或 open_clip 活跃实现加载）。
- 选型（3D 世界 / 地形飞越）：整片 3D 世界 / 地形飞越首选 `Three.js` 写场景；要建模 / 渲素材走 `Blender`（可用 AI 写 bpy 脚本或 MCP 驱动 Blender，见 Blender 卡）。
- 选型（单个 3D 资产（道具 / 角色））：单个道具 / 角色资产按 key 选 `Atlas Cloud` / `Meshy` / `fal.ai` / `腾讯混元 3D`（腾讯云 key，也有开源权重本地跑）/ `Tripo`（直连一方 API，四边面走 P 系列 quad）；要免费本地、用文字让 AI 直接建静态物件（零件 / 外壳 / 道具 / 字模，带自动几何校验、预览图、导 CAD / GLB）走 `Sculta`；`Blender` 可手工建模，也可 AI 写 bpy 脚本 / MCP 驱动，或把 AI 生成的 3D 资产导进 Blender 再修面 / 上材质 / 渲染。
- 选型（资产库 / GLTF 导入）：加载 GLTF / PBR 资产首选 `Three.js`；导进 Blender 再加工 / 渲染见上一条选型。
- 选型（视频里用 3D / 渲染）：视频里用 3D 首选 `Three.js`（`@remotion/three`）；要建模 / 渲素材走 `Blender` 渲出来（含 AI 驱动 Blender / 导入 AI 生成资产再渲染）；`Remotion` 是渲染宿主。
- 选型（代码高亮图）：脚本化 / 批量代码卡片图走 `Pygments`；要带窗口外观的精美代码截图走 `Carbon`（carbon.now.sh 人工出图）。
- 选型（数学公式 / 演算动画）：数学 / 公式动画走 `manim`（ManimCE 写 Python 场景代码）。
- 选型（录屏（自动 / 专业））：快速 / 自动化 / 无头录屏用 `ffmpeg / ffprobe`；要专业 / 长时间 / 多源（屏幕 / 窗口 / 摄像头 / 麦克风 / 浏览器源）合成录像、直播录制走 `OBS Studio`；要摄像头画中画、光标高亮、点击效果走 `Cap`。
- 选型（文案 / 口播稿 / 脚本（写作））：口播文案 / 文案方向 / 口播稿 / 脚本 / 旁白 / 广告文案 / 改稿润色 → 读《写作》手册武器库 `writing-exp`（查 `list.mjs --weapons "<任务>" --parent writing`）；用户给了定稿文案 / 口播稿的，口播逐字照原稿，不擅自润色改字。
- 选型（设计系统 / 版式审美）：真实成片画面优先；`video-shotcraft` 的 aesthetic-rules / 镜头配方卡；网页设计 SKILL 只借对齐 / 层级（别把视频当网页排）——轻量审美指引 `frontend-design`，成套落地页版式系统 + 检查门 `design-taste-frontend`；定形后去 AI 味清理 → 备选里的 `unslop-ui`（按需取）。
- 选型（HTML/CSS/GSAP 动效片 / 渲染器）：HTML/CSS/GSAP 渲染栈 → `HyperFrames`；要单文件 index.html 的轻量浏览器动效（opener / promo / kinetic type / explainer）→ `Bang Motion`；React 组件渲染 → `Remotion`。
- 选型（整条实拍信息流 / 总装）：首选 `Remotion`（代码渲染成片 / 片段 + `ffmpeg` 混流封装）；HTML/CSS/GSAP 渲染 → `HyperFrames`；要「导演 + 分镜 + 样片 + 成片」一条龙（动效 + 素材混编）→ 备选 `video-director`（按需取）。
- 选型（纯动效 / 知识讲解）：首选 `Cinetic Studio 3.1`（本手册核心工具，优先；导演驱动、强调质感的动效片 / 业务片：动效字 / 发布片 / 产品广告 / 功能更新 / 讲解 / 视觉文章；Python 逐帧绘制 + 官方 studies）；要 React 组件工程 / 已有 Remotion 项目 → `Remotion`（React 组件 + 官方 skills；Cinetic 2 是它的套件，与 Cinetic Studio 不是同一工具）；HTML/CSS/GSAP 动效 → `HyperFrames`；成体系讲解片 / 图表动画 / 信息图动效 skill 包 → `iart-ai/motion-skills`（按需装对应 skill）；按当次任务需要可混用以上工具。**别用静态图 + 平移 / 换页冒充动效**（要真逐帧动效：镜头运动、位移、缩放、形变）；首选装不动 / 缺环境 → 按「先看门槛」停下问用户（给替代方案），别静默降级。
- 选型（电影感产品片 / 镜头语言）：镜头语言 / 镜头配方卡 / 相机运动 / 审美规则首选 `video-shotcraft`（引擎 Remotion）；导演驱动、强调质感的业务片（产品发布片 / 产品广告 / 功能更新）→ 本手册核心工具 `Cinetic Studio 3.1` 优先（导演参考，无镜头配方——要镜头配方 / 镜头语言走 `video-shotcraft`；按当次任务需要可混用其他工具）；高动效产品 promo → `HyperFrames`（换线先问用户）；专业动效广告片 / 品牌 sting / 社媒广告 → 备选 `motionmaxxing`（按需取）；整条短片导演一条龙 → 备选 `video-director`（按需取）。
- 选型（参考片复刻 / 社媒爆款）：拿参考片先走 `rea-video` 逐镜头拆解（拍的 / AI 生成 / 代码做的 → VIDEO.md 拆解与复刻方案），再按拆解结果用对应渲染 / 动效工具复刻；整片复刻成可编辑工程 / 模板改编 → 备选 `OpenMotion`（换线先问用户）；社媒链接 / 本地参考片复刻、导剪映草稿 → 备选 `Popost`（换线先问用户）。
- 选型（AI 生成画面）：真正跑图 / 跑视频、出片 / 写 / 改生图提示词 / 生视频分镜 / 镜头方法 / 成套单件图 → 总览海报（拼版，不重新生成） → 读《AI生成》手册武器库 `ai-gen-exp`（查 `list.mjs --weapons "<任务>" --parent ai-gen`；模型按当次环境装的，不登记模型清单）。
- 选型（AI 配音 / 语音）：中文口播 / 多语言 / 音色克隆 / 字幕时间戳 / 数字人 / 口型 / 变声 / 实时语音 / 语音转文字（本地 / 云端转写、词级时间戳） → 首选读《AI语音》手册武器库 `ai-voice-exp`（查 `list.mjs --weapons "<任务>" --parent ai-voice`）。

**备选（不进武器表，按需取）**

- 换渲染栈 / 换工具栈备选（不是武器；要用户点头才换，不进武器表）：Motion Canvas / Revideo / lemo-opuscar / anime.js v4。
- 换渲染栈：fframes（Rust 写的代码渲染视频框架，MIT；换渲染栈要用户点头才换；crates.io fframes / 仓库 dmtrKovalenko/fframes / fframes.studio）。
- unslop-ui：定形后去 AI 味清理（清装饰 / 填充文案；只借对齐 / 层级，别把视频当网页排）→ 与《视觉设计》武器库同步移备选；独立 skill `unslop-ui`（仓库 felipebasurto/unslop-ui，MIT；没装先问用户，`list.mjs --search` 可找）。
- OpenMotion：参考片 → 可编辑工程 / 模板改编 / 原创动效片（换线先问用户；项目较新、未到 1.0 → 移备选）；仓库 nexu-io/openmotion（Apache-2.0）；配套 skill：openmotion 系列（`openmotion` / `openmotion-recreate` / `openmotion-template-to-video` / `openmotion-director` / `openmotion-production` / `openmotion-video-to-template` / `openmotion-media` / `openmotion-game` / `openmotion-design`）；网站 open-design.ai。看关键处（按需）：`openmotion_open_preview` 打开展示 / 预览（带原生 lint）；`openmotion_list_versions` / `openmotion_restore_version` 看 / 回滚版本；导出成片的技术校验报告看 `openmotion_get_project`（带 exportJobId）；Design Studio 的预览与批注（`openmotion_design_comments`）只用于 HTML 设计项目；审片方法看 `openmotion-production` 的 review / verification 参考。
- Popost：社媒链接 / 本地参考片复刻、导剪映草稿（换线先问用户；上线时间短 → 移备选）；仓库 PopostAI/popost（Popost License：Apache-2.0 + 附加条款）；网站 popost.ai；模板以图文 / 轮播配方为主；本地编辑 / 基础导出免账号，链接解析与托管模型要账号 + 积分（以 popost.ai 为准）。
- video-director：整条短片导演（HyperFrames 成片）→ 独立大 SKILL；来源仓热度低 → 移备选（按需取）；仓库 SallyRS/video-director（MIT）；要 python3 + HyperFrames；分镜格式与 `build_storyboard.py` 可单独借 → 见「二、武器配套」video-director 卡。
- motion-designer：代码出片 / App 发布片 / 动效字 → 独立大 SKILL；来源仓热度低 → 移备选；仓库 og-response/motion-designer（MIT）；Node + Chrome + Python（版本以 README 为准；doctor 自检）；可选本地配音（Chatterbox / Kokoro）。
- motionmaxxing：专业动效广告片 / 品牌 sting → 独立大 SKILL；发行后未见更新 → 移备选；仓库 Tejashmakwana/motionmaxxing（Apache-2.0，Early release）；需 Chrome + FFmpeg + HyperFrames，带 ElevenLabs key 才配音配乐；GSAP 按其自身许可。
- 素材站 / 资源 / 参考站 / 检查器 → 见「二、武器配套 · 1）通用配套（多工具共用）」；只服务某一个工具的组件站 / 参考站（如 Remotion 的 remocn / Remotion Lab / bencho）→ 见那个工具的卡（专属资源）。

## 二、武器配套

> 先看「1）通用配套」（素材 / 资源 / 参考站 / 按需思考项 / 检查器，多工具共用；只给某一个工具用的组件站 / 参考站放那个工具的卡下）；再用「各工具配套」一工具一卡：武器 id、aliases、干什么、最佳用法、入口、成本、门槛、何时选、不适用、配套 skill、升级配件、专属资源、文档、网站、定位。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

**素材来源**（实拍视频 / 图片 / 现成 BGM / 音效）
- 实拍视频 / B-roll：Pexels、Pixabay（免费 key，额度以官网为准；Pexels 新 key 发放政策以官网为准）；免 key 源：archive.org、NASA（images.nasa.gov）、Wikimedia Commons、Mixkit（https://mixkit.co，Envato 旗下免费实拍视频 / 配乐 / 音效；免登录免署名，标注 Restricted 的视频仅个人非商用，条款以 https://mixkit.co/license 为准）；Videvo 已并入 Freepik / Magnific，免费片段多带署名。
- 实拍图片 / 空镜：Pexels、Pixabay（免费 key）、Unsplash（API 额度以官网为准；旧的随机图片端点已停用，改用 images.unsplash.com）。
- 现成 BGM / 音效：Pixabay 音乐（免 key 搜、按时长筛）、Freesound（CC 授权素材，部分要登录、API 要 key）、Mixkit（见上）；用户自有曲库直接用。
- 这些站点不是武器；取哪条素材按当次素材清单确认。

**资源**（字体 / 图标 / 插画 / 3D 资产）
- 字体：思源 / Noto（官方源在 notofonts 组织与 Google Fonts，旧 googlefonts/noto-fonts 仓库已存档）、Google Fonts（https://fonts.google.com）、Fontsource（https://fontsource.org，字体 npm 自托管）；图标 / 插画：Lucide、Tabler Icons（https://github.com/tabler/tabler-icons，MIT）、Heroicons（https://github.com/tailwindlabs/heroicons，MIT）、Iconify（https://github.com/iconify/iconify，MIT，聚合多套图标）、unDraw；3D 资产：Kenney（CC0；直链以官网为准，失效就手动下 zip 或换源）、Poly Haven（https://polyhaven.com，CC0 的 HDRI / PBR 贴图 / 3D 模型，免费 API 免 key：https://api.polyhaven.com）、Khronos glTF-Sample-Assets（https://github.com/KhronosGroup/glTF-Sample-Assets，官方 glTF 示例资产，测加载器 / 材质用）。
- 多数免费、免登录下载；Freesound / Pixabay 部分素材或下载可能要登录账号；付费的先问用户。

**规范文档**
- 字幕格式：W3C WebVTT（https://www.w3.org/TR/webvtt1/）；响度测量：ITU-R BS.1770（https://www.itu.int/rec/R-REC-BS.1770，配 ffmpeg loudnorm / EBU R128）。

**按需思考项（做片时按需想，不逐项打勾、不设独立审批）**
- 导演分镜 → 第 3 步（分镜表 + 导演分镜；结构化分镜按需，见 `video-director` 卡）；动作 / 文字动画 / 转场 → 主工具 references 与卡（如 Cinetic Studio 的 motion-design / type-and-vfx / effects / launch / directing；Remotion 官方子 skill）；声音 → 第 3 步配音方式 + 配乐 / 音效选型（《AI语音》或主工具自带，如 Studio 的 sound / listen）；节奏 → 主工具节奏检查（如 Studio 的 tempo / rhythm）或剪辑 / 节拍工具；检查 → 各卡「看关键处（按需）」（按需看关键处，不设固定审片门禁）。
- 需要哪项再想哪项、用哪项；不做不写报告，不加独立审批。

**检查器（用户明确要求才用）**：mographc（https://github.com/replicas-group/mographc）/ remotion-lint（https://github.com/SahilSawant/remotion-lint）/ remotion-qa（https://github.com/GroMarketing/remotion-qa，已进 Remotion 官方资源页）/ Frame Lens（https://github.com/Makkov-design/framelens）——均为新出的社区小工具（非官方），只当提示器、不当权威，用前先看各自 README；遇到要 key / 登录 / 付费停下问用户。

**各工具配套（一工具一卡）**

**ffmpeg / ffprobe** ○（补充·单项可用 / 剪辑与看片校验兜底）
- 武器 id：ffmpeg
- aliases：ffmpeg、ffprobe、切段、转码、封装、抽帧、混音、响度、去气口、压字幕、切镜头、镜头切点、字幕、加字幕、中文字幕、烧录字幕、字幕烧录、软字幕、硬字幕
- 干什么：切段 / 拼接 / 改画幅 / 去气口 / 绿幕 / 展示卡 / 音频增强 / 混音 / 响度 / 转码 / 封装 / 加字幕 / 烧录字幕 / 压字幕 / 抽帧 / 场景切点 / 出片校验——「剪辑」「看片 / 抽帧 / 出片校验」两列的免费本地兜底
- 最佳用法：单项活直接走命令行；整片流程里的重活、要精细控制的活也回它（自动重构要人脸框先配 `opencv / mediapipe`；样式烧字幕走 Remotion；要专用镜头切点检测配 PySceneDetect）；先用 ffprobe 探测编码 / 时长 / 色彩 / 音轨再改命令，优先流拷贝，改完用 ffprobe / 抽帧复核
- 看关键处（按需）：抽帧 / 联系表（`select` + `tile`）、黑帧（`blackdetect`）、冻结帧（`freezedetect`）、静音段（`silencedetect`）、音量 / 响度（`volumedetect` / `ebur128`）、镜头切换（`scdet`）、画面统计（`signalstats`）——都是自带滤镜，参数看 `ffmpeg -h filter=<名>`；只作发现问题的提示，不当验收标准
- 入口：系统命令行 `ffmpeg` / `ffprobe`
- 成本：免费开源
- 门槛：无（免费开源本地命令行，无需 key / 登录）；配套 ffmpeg-skill 只要求较新 FFmpeg（版本要求以配套 skill 文档为准），不强制 Python；转写要另跑 setup speech 装本地语音引擎、不是默认开
- 何时选：只做切段 / 转码 / 封装 / 混音 / 响度 / 加字幕 / 烧录字幕 / 抽帧 / 压字幕这类单项活；给视频加字幕 / 烧录时；或别的工具干不了 / 要精细控制时兜底
- 不适用：要样式化词级字幕（走 Remotion）；要 AI 看片拆解 / 拉片（抽帧给腿，判断自己做，或另用看片类 skill）；要专用镜头边界检测 / 按镜头切分（走 PySceneDetect）
- 配套 skill：ffmpeg-skill ○（上游 kajisho5/ffmpeg-skill，MIT；`npx ffmpeg-skill setup` 安装；本地一条链：切段、去气口、重构图、压字幕、图文包装、导出、check 验规格、look 抽帧看图；整片响度默认不做——用户要求或规格写了目标才做，较新版平台预设 / 模板默认按平台目标校正响度、只量不改要显式关（版本与参数以 skill 文档为准）；转写要另跑 setup speech 装本地语音引擎、不是默认开；review 页是本地快照：点片段 / 字幕写返修指令、复制给 Agent 重渲，不是在线直接改；改一条字幕要重烧整片）；社区 `video-use`（https://github.com/browser-use/video-use，MIT；对话式整片剪辑 skill：转写、去气口、切段、压字幕、叠加动画，helpers 走 ffmpeg + PIL；转写要 ElevenLabs API key，叠加动画可接 HyperFrames / Remotion / Manim，安装与要求以仓库 install.md / SKILL.md 为准）
- 专属资源：awesome-ffmpeg（https://github.com/transitive-bullshit/awesome-ffmpeg，FFmpeg 资源清单）
- 文档：https://ffmpeg.org/documentation.html ；滤镜参考 https://ffmpeg.org/ffmpeg-filters.html ；ffprobe https://ffmpeg.org/ffprobe.html ；Wiki https://trac.ffmpeg.org/wiki
- 网站：https://ffmpeg.org
- 定位：补充（单项可用 / 兜底）

**Auto-Editor** ○（补充·自动去气口）
- 武器 id：auto-editor
- aliases：Auto-Editor、auto-editor、自动去气口、去气口、去静音、静音删除、silence removal
- 干什么：按音频响度（或运动、字幕）自动检测并去掉静音 / 死时间，可导出成片，或导出非线性编辑软件（Premiere / DaVinci Resolve / Final Cut Pro / Kdenlive，按文档）可导入的时间线
- 最佳用法：口播 / 讲解 / 播客长片先去气口时用：先按文档试参数预览切点，再导出；需要精细控制切点时回到 ffmpeg 或剪辑软件
- 入口：命令行 `auto-editor`（官方二进制见 auto-editor.com/installing；或 brew / AUR 等，以官网安装页为准）
- 成本：免费开源（Unlicense）
- 门槛：无（免费本地命令行，无需 key / 登录）；待装：官方二进制（Windows / macOS / Linux，以官网安装页为准；CLI 不再发布到 pip）；是否另需 FFmpeg 以安装文档为准
- 何时选：口播 / 播客 / 长讲解要去掉静音气口、想一键自动去空段时
- 不适用：要逐帧精剪 / 字幕包装（走 ffmpeg / Remotion / 剪辑软件）；按音乐节拍卡点（走 BMTS-Lite）
- 配套 skill：—
- 专属资源：auto-editor GitHub 仓库（https://github.com/WyattBlue/auto-editor，源码 / 发布 / issue）；auto-editor 文档站（https://auto-editor.com/docs，教程 / 选项 / 编辑方法参考）
- 文档：https://auto-editor.com/docs
- 网站：https://auto-editor.com
- 定位：补充（自动去气口）

**BMTS-Lite** ○（补充）
- 武器 id：bmts-lite
- aliases：BMTS-Lite、音乐节拍混剪、卡点混剪、自动卡点
- 干什么：一首音乐 + 多段素材自动卡点混剪、自动画幅
- 最佳用法：要「音乐一响、画面跟着拍子自动切」的混剪时用它；先装好环境（见门槛）
- 入口：BMTS-Lite 仓库（https://github.com/sharbvane/BMTS-Lite，clone 后按 README 装）；设 `BGM_MONTAGE_LITE_PYTHON` / `BGM_MONTAGE_LITE_ROOT`
- 成本：免费本地（AGPL-3.0）
- 门槛：免费路线 = 本地全功能免费（免 key / 免登录）；待装：按仓库 README 要求准备独立 Python 环境并装 requirements-runtime.txt（版本以 README 为准；README 另有 Windows Setup EXE 自带运行环境）；设 `BGM_MONTAGE_LITE_PYTHON`（不是该解释器跑时）与 `BGM_MONTAGE_LITE_ROOT`；FFmpeg / ffprobe 在 PATH；单任务上限以 README 为准
- 何时选：要做音乐节拍混剪时
- 不适用：不要节拍卡点的普通剪辑（走 ffmpeg / 成片工具）
- 配套 skill：`ffmpeg`
- 专属资源：同作者主仓 sharbvane/bgm-montage（https://github.com/sharbvane/bgm-montage，完整版 / 前身；同作者主仓，热度低）
- 文档：https://github.com/sharbvane/BMTS-Lite#readme
- 定位：补充

**youtube-transcript-api** ○（补充）
- 武器 id：youtube-transcript-api
- aliases：YouTube 字幕、拉字幕、已有字幕、自动字幕、youtube-transcript-api
- 干什么：按视频 URL / ID 拉 YouTube 已有字幕 / 自动字幕，不用下视频；可顺带翻译字幕
- 最佳用法：参考片已有（自动）字幕时直接拉，别转写；要其它语种可顺带翻译
- 入口：Python 包 `youtube-transcript-api`（按官方文档用）
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key，需联网）；云服务器 / 机房 IP 容易触发 RequestBlocked / IpBlocked，要配住宅代理（家用宽带一般可用）；待装：pip install youtube-transcript-api
- 何时选：源是 YouTube 且已有字幕 / 自动字幕时
- 不适用：非 YouTube 源 / 没有字幕 → 另起阶段查《AI语音》手册的转写（`list.mjs --weapons "<转写任务>" --parent ai-voice`）
- 配套 skill：—
- 专属资源：GitHub 仓库（https://github.com/jdepoix/youtube-transcript-api，源码 / issue）；yt-dlp（`--write-subs` / `--write-auto-subs`，https://github.com/yt-dlp/yt-dlp，只取字幕文件）
- 文档：https://github.com/jdepoix/youtube-transcript-api#readme
- 网站：https://pypi.org/project/youtube-transcript-api/
- 定位：补充

**opencv / mediapipe** ○（补充）
- 武器 id：opencv-mediapipe
- aliases：opencv、mediapipe、人脸跟踪、人脸检测、构图数据、眼部增强
- 干什么：逐采样帧人脸检测（主脸框 bbox + 置信度，Haar 为 0）供自动重构 / 构图；眼部增强（去黑眼圈、提亮、锐化）
- 最佳用法：要人脸跟踪 / 构图数据 / 眼部增强时先装它；只给人脸框 + 置信度，无姿态 / 关键点
- 入口：Python 包 `opencv-python` / `mediapipe`（MediaPipe 仓库 https://github.com/google-ai-edge/mediapipe；新版主推 Tasks API，旧 solutions 接口若缺走卡里已有的 Haar 兜底）
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：pip install opencv-python（必需）；可选 mediapipe（缺了或新版无 solutions 则退回 OpenCV Haar cascade）；眼部增强要 mediapipe + opencv-python + numpy（另需 FFmpeg；仅 opencv 只去黑眼圈；都没有就退回 ffmpeg 整帧提亮，非眼部）
- 何时选：自动改画幅 / 构图要人脸框；眼部增强时
- 不适用：整帧磨皮 / 提亮等不做人脸定位的 → ffmpeg / ffprobe；要姿态 / 关键点超出这行的能力
- 配套 skill：`ffmpeg`
- 专属资源：OpenCV 官方教程（https://docs.opencv.org/4.x/）；OpenCV Zoo（https://github.com/opencv/opencv_zoo，含 YuNet 人脸检测模型）；InsightFace（https://github.com/deepinsight/insightface，带关键点 / 对齐 / 识别的重型替代，仓库未声明统一许可、预训练权重许可可能不同，商用前逐项核实）
- 文档：https://docs.opencv.org ；MediaPipe：https://ai.google.dev/edge/mediapipe/solutions/guide
- 网站：https://opencv.org ；https://ai.google.dev/edge/mediapipe
- 定位：补充

**PySceneDetect** ○（补充·镜头切点检测）
- 武器 id：pyscenedetect
- aliases：PySceneDetect、scenedetect、镜头切点、场景检测、拆镜头、镜头边界
- 干什么：按画面内容变化检测镜头切点（含量化阈值 / 自适应算法），输出切点时间码列表，或直接按镜头切分视频；附统计与可视化
- 最佳用法：长片拆条 / 混剪选镜前先跑 scenedetect 看切点，再按清单抽帧 / 切段；要特定切点仍可回 ffmpeg
- 入口：命令行 `scenedetect`（pip install scenedetect，安装方式以官方文档为准）；Python API 按官方文档
- 成本：免费开源（BSD-3-Clause）
- 门槛：无（免费本地，无需 key / 登录）；待装：pip install scenedetect（以官方安装文档为准）
- 何时选：要可靠地找镜头 / 场景切换点、或按镜头自动切分时
- 不适用：只要简单抽帧 / 规格校验 → ffmpeg / ffprobe；要按人物 / 语义选片 → CLIP
- 配套 skill：—
- 专属资源：官方 GitHub 仓库（https://github.com/Breakthrough/PySceneDetect，源码 / 发布 / issue）；官方文档与 CLI 用法（https://www.scenedetect.com/docs/）
- 文档：https://www.scenedetect.com/docs/
- 网站：https://www.scenedetect.com
- 定位：补充（镜头切点检测）

**rembg** ○（补充）
- 武器 id：rembg
- aliases：rembg、抠图、去背景、透明底、换背景
- 干什么：去背景 / 透明底 / 纯色换背景
- 最佳用法：要透明底或纯色换背景时用；`rembg i` 单张 / `rembg p` 批量，要快可 `-m u2net`，要质量可 `-m birefnet-general` / `birefnet-portrait`；批量需调用方循环逐张跑
- 入口：Python 包 `rembg`（按官方文档用）
- 成本：免费本地（代码 MIT；默认模型 bria-rmbg 权重商用需 BRIA 授权，商用可换 MIT 模型）
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：`pip install "rembg[cpu]"`（库）/ `"rembg[cpu,cli]"`（要命令行）；默认模型 bria-rmbg（RMBG-2.0）权重商用需 BRIA 授权，商用可换 `-m birefnet-general`（MIT）/ `-m u2net` 等，用前看模型来源页
- 何时选：抠图 / 去背景时
- 不适用：绿幕抠像（走 ffmpeg chromakey）；整段视频逐帧抠像先问用户（量大）
- 配套 skill：`ffmpeg`
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：BiRefNet（https://github.com/ZhengPeng7/BiRefNet，MIT；rembg 已内置 birefnet-general / birefnet-portrait / birefnet-lite 等模型，无需另装）；backgroundremover（https://github.com/nadermx/backgroundremover，MIT；命令行 AI 抠图，同类 u2net 系列模型，支持「视频 → 透明 mov / 叠到另一段视频或图片上」与按文件夹批处理；要 Python + torch / torchvision + ffmpeg，视频逐帧抠像前先算量，用法以 README 为准）
- 专属资源：rembg 模型清单（https://github.com/danielgatis/rembg#available-models，各模型与许可说明）；rembg HF Space 在线 Demo（https://huggingface.co/spaces/KenjieDec/RemBG，免装试用）
- 文档：https://github.com/danielgatis/rembg#readme
- 网站：https://pypi.org/project/rembg/
- 定位：补充

**ElevenLabs** ○（补充·音乐）
- 武器 id：elevenlabs-music
- aliases：ElevenLabs、ElevenLabs Music、按画面配乐、整曲配乐、背景音乐
- 干什么：按视频生成同步配乐（传视频，按画面生成同步音乐与音效，可分出多轨）；整曲人声 / 器乐 / 带唱配乐（`music_length_ms` 定时长，仅 prompt 模式；video-to-music 端点无时长参数）
- 最佳用法：配乐要跟着画面 / 剪辑点时传视频；整曲定时长配乐传 `music_length_ms`；只要器乐传 `force_instrumental`；调用时按官网文档显式指定现行音乐模型（默认模型已换代，不传会落到已弃用模型）
- 入口：ElevenLabs 官方 API / SDK（按官方文档接）
- 成本：API 按量（以官网为准）；Music API 仅付费订阅可用
- 门槛：免费路线 = 无（Music API 仅付费订阅可用，免费计划不含；官网如有变动以官网为准）；要 API key：ELEVENLABS_API_KEY（渠道：官方 ElevenLabs）+ 付费订阅；付费后可用整曲配乐 / 按画面配乐 / 音效 / 带唱；价格以官网为准；⚠️ 调用前按官网文档显式指定现行音乐模型（默认模型已换代）；`music_length_ms` 仅 prompt 模式、范围以官网文档为准
- 何时选：配乐要跟着画面 / 剪辑点；或要整曲人声 / 器乐 / 带唱配乐
- 不适用：要免费本地 → ACE-Step 1.5；只要短器乐片段 → Google Lyria / fal.ai
- 配套 skill：官方 `elevenlabs/skills`（MIT；`npx skills add elevenlabs/skills`，只装配乐用 `npx skills add elevenlabs/skills --skill music`；含 `music` / `sound-effects` 等，没有名为 `elevenlabs` 的 skill）；社区 `digitalsamba/agent-video-toolkit` 的 `elevenlabs` skill（https://github.com/digitalsamba/agent-video-toolkit/tree/main/.claude/skills/elevenlabs，MIT；配音 / 音效 / 配乐的 Python 调用示例，需 `ELEVENLABS_API_KEY`）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：ElevenLabs hosted MCP（官方远端 MCP，`https://api.elevenlabs.io/v1/mcp`，OAuth 登录免 key、扣账号额度；Claude 连接器目录里的 ElevenLabs 连接器是精简版不含音乐，要生成音乐用自定义连接器填这个地址；文档 https://elevenlabs.io/docs/eleven-api/resources/mcp-server）；官方 SDK：Python `pip install elevenlabs`（https://github.com/elevenlabs/elevenlabs-python，MIT）/ JS `@elevenlabs/elevenlabs-js`（https://www.npmjs.com/package/@elevenlabs/elevenlabs-js，勿装旧的 npm `elevenlabs`；SDK 清单 https://elevenlabs.io/docs/eleven-api/resources/libraries）；@elevenlabs/cli（https://www.npmjs.com/package/@elevenlabs/cli，官方 CLI，`elevenlabs auth login`；`elevenlabs generate-skills` 可把 CLI 命令面写成 SKILL.md）
- 专属资源：ElevenLabs Music 官方文档（https://elevenlabs.io/docs/overview/capabilities/music）；Eleven Music 提示词指南（https://elevenlabs.io/docs/overview/capabilities/music/best-practices）；Music API cookbook（https://elevenlabs.io/docs/eleven-api/guides/cookbooks/music）；Music API 参考（https://elevenlabs.io/docs/api-reference/music/llms.txt）；ElevenLabs skills 仓库（https://github.com/elevenlabs/skills）
- 文档：https://elevenlabs.io/docs/overview/capabilities/music
- 网站：https://elevenlabs.io
- 定位：补充

**Google Lyria** ○（补充·音乐）
- 武器 id：google-lyria
- aliases：Google Lyria、Lyria、器乐配乐、文生配乐、文生音乐、带人声歌曲
- 干什么：Google Lyria 文生配乐——器乐与带人声 / 歌词的完整歌曲；现行模型支持图片输入、多轮编辑（以官方文档为准）
- 最佳用法：要器乐 / 风格配乐或带人声 / 歌词的完整歌曲时，用 Gemini API / Vertex（SDK `google-genai`）按官方文档选现行模型 ID
- 入口：Google 官方 API（Gemini API / Vertex；SDK：google-genai；模型 ID 以官方文档为准）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（Lyria 系列在 Gemini API 无免费层，官网如有变动以官网为准）；要 API key：GEMINI_API_KEY / GOOGLE_API_KEY（或 Vertex 的 GOOGLE_APPLICATION_CREDENTIALS；渠道：官方 Google）+ 按量付费；模型 ID 用官方文档当前值；价格以官网为准
- 何时选：要文生器乐 / 风格配乐或带人声 / 歌词的完整歌曲时
- 不适用：要免费本地生成 → ACE-Step 1.5；要实时流式生成（原 Lyria RealTime 已关停，以官网公告为准）→ 改走别家
- 配套 skill：—（官方暂无 Lyria 专用 skill；社区 `scenario-labs/skills` 有 `scenario-lyria`（MIT），只作参数 / 档位参考，见升级配件）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：google-genai SDK（Python，https://github.com/googleapis/python-genai，Apache-2.0；JS，https://github.com/googleapis/js-genai，Apache-2.0；官方 SDK）；官方 cookbook 的 Lyria 快速上手 notebook（https://github.com/google-gemini/cookbook/blob/main/quickstarts/Get_started_Lyria.ipynb，Apache-2.0）；Google 官方 skills 仓 google-gemini/gemini-skills（https://github.com/google-gemini/gemini-skills，Apache-2.0，含 gemini-api 相关 skill、无 Lyria 专用 skill）；Gemini API 音乐生成文档（https://ai.google.dev/gemini-api/docs/music-generation）；Lyria prompt guide（https://ai.google.dev/gemini-api/docs/lyria-prompt-guide，官方提示词写法）
- 专属资源：Lyria 模型卡（https://deepmind.google/models/model-cards/lyria-4/）；google-gemini/cookbook（https://github.com/google-gemini/cookbook，Apache-2.0，含 Lyria 快速上手 notebook）；官方 skills 仓 google-gemini/gemini-skills / google/skills（Apache-2.0）；Google AI Studio 更新日志（https://aistudio.google.com/docs/changelog）；Gemini API 定价（https://aistudio.google.com/docs/pricing）
- 文档：https://ai.google.dev/gemini-api/docs/music-generation
- 网站：https://deepmind.google/models/lyria/
- 定位：补充

**Suno** ○（补充·音乐）
- 武器 id：suno
- aliases：Suno、生成歌曲、带人声歌曲、歌词歌曲、AI 歌曲
- 干什么：Suno 完整歌曲（人声 + 歌词）、器乐；可用时长 / 模型档位以官网为准
- 最佳用法：要带人声 / 歌词的完整歌曲或任意流派器乐时，走 Suno 官方 MCP 连接器（OAuth 登录 Suno 账号，免 API key、扣账号 credits；Claude Code 可 `claude mcp add --transport http suno https://api.suno.com/mcp`）或 suno.com 网页 / App
- 入口：① 官方 MCP 连接器（beta，https://api.suno.com/mcp，无 API key、OAuth 账号登录，所有计划含 Free（以官网为准），扣自己账号 credits）；② suno.com 网页 / App；③ 官方 API 仅限邀请制封闭测试（platform.suno.com），暂不能自助开 key（以官网为准）；第三方 sunoapi.org 等非官方通道不推荐（违反 Suno ToS）
- 成本：按账号 credits（以官网为准）；官方 MCP / 网页 Free 计划也可用（下载额度有限）
- 门槛：免费路线 = 走官方 MCP / 网页需 Suno 账号（Free 计划也可用，按账号 credits 计费、下载额度有限）；无官方公开 API key；官方 API 为邀请制封闭测试（能否自助开 key 以官网为准）；价格 / 额度以官网为准；不推荐第三方 sunoapi.org 的 SUNO_API_KEY 路线（非官方、违反 ToS）
- 何时选：要带唱歌曲 / 任意流派配乐时
- 不适用：要免费本地 → ACE-Step 1.5；只要短器乐片段 → Google Lyria / fal.ai
- 配套 skill：—（无官方 skill；官方接入走 Suno MCP，见升级配件；通用音乐提示参考 skill 不是 Suno 官方产物）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Suno MCP（官方 beta，https://help.suno.com/en/articles/14551425；https://api.suno.com/mcp，OAuth 登录、免 API key）；Suno MCP FAQ（官方，https://help.suno.com/en/articles/14486145，所有计划含 Free 可用（以官网为准），扣账号 credits）；Suno MCP 是什么（官方，https://help.suno.com/en/articles/14551361，说明可做歌曲 / 翻唱 / 扩展 / 伴奏 / 视觉等）
- 专属资源：Suno MCP 帮助分类（https://help.suno.com/en/categories/2817153-suno-mcp）；Suno 定价（https://suno.com/pricing，档位以官网为准）
- 文档：https://help.suno.com/en/articles/14551425
- 网站：https://suno.com
- 定位：补充

**MiniCut** ○（补充）
- 武器 id：minicut
- aliases：MiniCut、超分、放大、生成配乐、音效、SFX、按剪辑点配乐
- 干什么：MiniCut CLI：成片超分 / 放大（调云端模型）、按提示词生成配乐 / 歌曲（可带唱）、本地按剪辑点配乐（不加 credits）、文字生成单条音效；模型用 `minicut models --kind <music|sfx|upscale>` 查，`minicut gen <model>` 调（具体模型与参数以官网为准）
- 最佳用法：超分放大、生成配乐 / 歌曲、音效、按剪辑点配乐时用；付费命令默认只打印报价（不发送请求），用户确认后带 `--yes`（可附 `--max-credits` 上限）重跑
- 入口：MiniCut CLI（`minicut login`）
- 成本：MiniCut credits（先打印报价、确认后扣）；本地按剪辑点配乐不加 credits
- 门槛：免费路线 = 本地命令免费免登录（本地按剪辑点配乐等 music 命令需登录）；待装：MiniCut CLI（`npx @minicut/cli setup` / `minicut login`）；要账号 + 付费套餐 = 超分 / 按提示词生成配乐 / 歌曲 / 单条音效（Free 计划不能生成）；付费命令默认只打印报价（不扣费），用户确认后带 `--yes`（可附 `--max-credits`）重跑；价格以官网为准
- 何时选：超分放大 / 按提示词生成配乐 / 带唱歌曲 / 单条音效 / 按剪辑点本地配乐时
- 不适用：免费无账号能做的 → ffmpeg / Google Lyria 等（按各自门槛）
- 配套 skill：官方 `minicut-official/skills`（MIT；官方 skills 页 https://www.minicut.ai/skills 列 `minicut` / `minicut-gen` / `minicut-check-take` / `minicut-models` / `miniharness-short-drama` / `minicut-film-studio` / `miniapi-video`；装法 `npx skills add minicut-official/skills --all` 或 `minicut setup` / `minicut install-skill --app claude-code`；GitHub 仓目前只公开 `video-recast`，其余以官网 / CLI 实际为准）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：@minicut/cli（https://www.npmjs.com/package/@minicut/cli，官方 CLI）；MiniCut MCP（官方；端点 https://www.minicut.ai/api/mcp，Streamable HTTP，账号里生成连接令牌用 Bearer 鉴权，权限分只读 / 可写 / 可消费三级；文档 https://www.minicut.ai/mcp）
- 专属资源：MiniCut 模板（https://www.minicut.ai/templates，可改写预设与提示词）；MiniCut 模型目录（https://www.minicut.ai/models，全部模型与积分价）；MiniCut 官方 skills 页（https://www.minicut.ai/skills）；MiniCut 全部文档单文件（https://www.minicut.ai/llms-full.txt）；MiniCut llms.txt（https://www.minicut.ai/llms.txt，给模型的官方事实清单 / 文档索引）
- 文档：https://www.minicut.ai/docs/cli/overview
- 网站：https://www.minicut.ai
- 定位：补充

**ACE-Step 1.5** ○（补充·免费本地 · 开源）
- 武器 id：ace-step
- aliases：ACE-Step、ACE-Step 1.5、ACE Music、开源写歌、本地音乐生成、开源 Suno 替代
- 干什么：本地文生音乐：带人声 / 歌词的完整歌曲与器乐（时长、语言数、参数量以 README 为准）；支持参考音频、翻唱、编辑、人声转伴奏、人声分离、多轨、LRC 时间戳、LoRA 训练
- 最佳用法：要免费本地出带唱歌曲、保护未公开素材或批量做配乐时用；先确认显存（基础模型显存需求低，XL 档需更大显存，以 README 为准），按 README 用 uv 装并先下权重
- 入口：GitHub ACE-Music/ACE-Step-1.5（uv sync + uv run acestep-download；带 Gradio UI 与 macOS / Windows 脚本；ComfyUI 官方节点 ACE-Music/ACE-Step-ComfyUI）；官网 acemusic.ai
- 成本：免费开源（MIT；生成的音乐可商用，以仓库声明为准）
- 门槛：免费本地：Python（版本以 README 为准）+ uv；首次下模型权重；CUDA GPU 推荐（CPU / MPS 可跑但慢）；XL 档需较大显存（以 README 为准）；免 key
- 何时选：要免费本地生成带人声 / 歌词的完整歌曲或批量做配乐时；不想付费 API、不想受限于在线额度时
- 不适用：要按画面 / 剪辑点同步配乐（走 ElevenLabs / MiniCut）；不想装环境 / 没有 GPU（走 Suno / Lyria 云端）
- 配套 skill：官方 `ACE-Music/ace-step-skills`（https://github.com/ACE-Music/ace-step-skills，含 `acestep` / `acestep-docs`；`npx skills add ACE-Music/ace-step-skills`，需先跑起 ACE-Step 本地 REST API 服务 `uv run acestep-api`；仓库未声明许可证，用前自核）；社区 `digitalsamba/agent-video-toolkit` 的 `acestep`（https://github.com/digitalsamba/agent-video-toolkit/tree/main/.claude/skills/acestep，MIT；Modal / RunPod 自托管云端跑 ACE-Step，含翻唱 / 分轨 / repaint / 续写；没本地 GPU 时可走）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：ComfyUI 内置 ACE-Step 节点（ComfyUI 原生，官方教程 https://docs.comfy.org/tutorials/audio/ace-step/ace-step-v1-5）；官方 ComfyUI 节点 ACE-Music/ACE-Step-ComfyUI（https://github.com/ACE-Music/ACE-Step-ComfyUI，MIT，ComfyUI Manager 可装，支持云 / 本地两种模式）；官方 VST3 插件 ACE-Music/acestep.vst3（https://github.com/ACE-Music/acestep.vst3，MIT）；仓库自带 LoRA 训练（Gradio，样本数与耗时以 README 为准）；Hugging Face 在线 Space 演示；社区 TTS-WebUI（https://github.com/rsxdalv/TTS-WebUI，MIT；Gradio + React 本地 WebUI，内置 ACE-Step 扩展、兼容多种音频模型，不想用官方 Gradio 时的替代界面）
- 专属资源：Hugging Face 权重 ACE-Music/Ace-Step1.5（https://huggingface.co/ACE-Music/Ace-Step1.5，旧 ACE-Step/ 链接会重定向）；HF Space 演示 ACE-Music/Ace-Step-v1.5；Awesome ACE-Step（https://github.com/ACE-Music/awesome-ace-step，CC0-1.0）；技术报告（见仓库 README）
- 文档：https://github.com/ACE-Music/ACE-Step-1.5
- 网站：https://acemusic.ai/
- 定位：补充（免费本地 · 开源）

**yt-dlp** ○（补充）
- 武器 id：yt-dlp
- aliases：yt-dlp、下载视频、下载参考视频、视频下载
- 干什么：按 URL 下载视频 / 音频 / 元数据 / 网站已有字幕文件（只取网站自带文件，不做字幕加工）
- 最佳用法：要下参考视频 / 网站已有字幕文件时用 yt-dlp
- 入口：命令行 `yt-dlp`
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key / 免登录，需联网下载）；待装：pip install yt-dlp + ffmpeg；YouTube 完整支持还需 yt-dlp-ejs + JS 运行时（deno 推荐，node / bun / quickjs 亦可）
- 何时选：要下参考视频 / 音频 / 网站已有字幕文件时
- 不适用：只要 YouTube 已有字幕 → youtube-transcript-api（不用下视频）；给已有视频加字幕 / 烧录 → ffmpeg（压字幕 / 软字幕混流）/ Remotion（样式烧字幕）
- 配套 skill：—
- 专属资源：MeTube（https://github.com/alexta69/metube，自托管 web UI）；yt-dlp-ejs（https://github.com/yt-dlp/ejs，YouTube 完整支持所需 JS 组件）；yt-dlp wiki（https://github.com/yt-dlp/yt-dlp/wiki，EJS / 常见问题 / 站点支持）；yt-dlp Releases（https://github.com/yt-dlp/yt-dlp/releases，最新稳定版与变更说明）
- 文档：https://github.com/yt-dlp/yt-dlp#readme ；安装说明 https://github.com/yt-dlp/yt-dlp/wiki/Installation
- 网站：https://github.com/yt-dlp/yt-dlp
- 定位：补充

**CLIP** ○（补充）
- 武器 id：clip
- aliases：CLIP、语义选片、按段落选片、语料库检索、文字搜片段
- 干什么：文本到片段排序、视觉 kNN、MMR 去重（按段落选片 / 语料库检索）
- 最佳用法：要先建语料库，再用文本检索片段排序；权重经 HuggingFace transformers（CLIPModel / CLIPProcessor）或 open_clip（open-clip-torch）加载（openai/CLIP 只是原始参考实现）；要中文文本检索可评估 Chinese-CLIP 权重（先小样验证）
- 入口：Python 包 numpy / transformers / torch；或 open_clip（`pip install open-clip-torch`）经 HuggingFace 取权重（按官方文档用）
- 成本：免费本地（首次运行会下载 CLIP 模型权重）
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：pip install numpy transformers torch（或 open-clip-torch）；需先有语料库（自建）；首跑下 CLIP 权重
- 何时选：要按语义从大语料库里选片时
- 不适用：少量素材直接看缩略图 / 不用建库（走「通用配套 · 素材来源」）
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：open_clip（open-clip-torch，https://github.com/mlfoundations/open_clip，MIT；活跃社区实现，同一 CLIP 接口可换更多开源权重）；clip-retrieval（https://github.com/rom1504/clip-retrieval，MIT；算 CLIP 向量并搭检索服务，维护偏慢、部署前先验证兼容性）
- 专属资源：Chinese-CLIP（https://github.com/OFA-Sys/Chinese-CLIP，MIT；中文图文检索版，中文场景优先验证）
- 文档：https://huggingface.co/docs/transformers/model_doc/clip
- 网站：https://github.com/openai/CLIP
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
- 配套 skill：社区 Three.js agent skills（CloudAI-X/threejs-skills，https://github.com/CloudAI-X/threejs-skills，MIT，社区高热度、持续更新；`npx skills add cloudai-x/threejs-skills`；补当前 Three.js / R3F 用法与常见错误，以所用版本与官方文档为准）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：@react-three/fiber（https://github.com/pmndrs/react-three-fiber，React 渲染器；走 @remotion/three 也要装）；@react-three/drei（https://github.com/pmndrs/drei，R3F 常用 helpers）；glTF-Transform（https://github.com/donmccurdy/glTF-Transform，glTF 压缩 / 优化 CLI）；three-mesh-bvh（https://github.com/gkjohnson/three-mesh-bvh，射线检测 / 拾取加速）；pmndrs/postprocessing（https://github.com/pmndrs/postprocessing，Zlib；R3F 生态常用后处理库：辉光 / 景深 / 屏幕特效，要更全的后处理时用）；three-gpu-pathtracer（https://github.com/gkjohnson/three-gpu-pathtracer，MIT；基于 three-mesh-bvh 的路径追踪渲染器，做写实离线 3D 画面 / 静帧时用）
- 专属资源：Three.js 官方示例（https://threejs.org/examples/）；AxiomeCG/awesome-threejs（https://github.com/AxiomeCG/awesome-threejs）
- 文档：https://threejs.org/docs/ ；官方手动教程 https://threejs.org/manual/
- 网站：https://threejs.org
- 定位：补充

**Blender** ○（补充·可 AI 驱动）
- 武器 id：blender
- aliases：Blender、3D 建模、三维渲染、Blender MCP、AI 建模、AI 写 Blender 脚本、bpy、AI 3D 资产导入
- 干什么：3D 建模 / 动画 / 渲染；可手做，也可让 AI 通过 MCP 或 bpy Python 脚本驱动建模 / 材质 / 灯光 / 渲染（无头后台跑）；AI 生成的 3D 模型（GLB / OBJ / FBX）能导入再加工；渲出的素材进 Remotion / ffmpeg 或任何剪辑线
- 最佳用法：要 3D 建模 / 渲染素材时用；有 AI 参与的三种常见用法：① AI 辅助脚本——让 AI 写 / 改 bpy Python 脚本，在 Blender 里跑（批量摆物体、改材质、自动多机位渲染，或 `blender -b -P script.py` 无头跑）；② MCP 直连——Blender 5.1+ 装官方 Blender Lab MCP，或社区 mcp-for-blender，让 AI 看场景截图、写代码执行、自己看渲染结果迭代；③ AI 生成资产再加工——Meshy / Tripo / 混元 3D 等生成的模型（或 Poly Haven / Sketchfab 现成资产）导进 Blender 修面 / 上材质 / 渲染。渲完的 PNG 序列或 mp4 再进剪辑线
- 入口：blender.org；AI 接入：官方 https://www.blender.org/lab/mcp-server/（Blender Lab，Blender 5.1+，Extensions 里搜 MCP 安装）；社区 https://github.com/ahujasid/mcp-for-blender
- 成本：免费开源（要装先问用户）；官方 MCP 免费；社区 MCP 免费，内置的 AI 生成（Meshy / Tripo / Hyper3D / Hunyuan3D / World Labs）要各自 key 或用它的付费档（以仓库 README 为准）
- 门槛：无（免费开源本地软件，无需 key / 登录）；安装属改环境，先问用户；官方 MCP 要 Blender 5.1+ 并在偏好设置打开 Allow Online Access；社区 MCP 要 Python（uvx）且支持 Blender 3.0+；AI 生成 3D 模型那部分要第三方 key / 付费（以官网为准）
- 何时选：要 3D 建模 / 动画 / 渲染素材时（含想用 AI 写脚本或 MCP 驱动 Blender）；要把 AI 生成的 3D 资产导进 Blender 再加工 / 渲染时
- 不适用：只做简单 3D 场景 / 视频里直接 3D → Three.js；只让 AI 用文字造静态零件 / 外壳要几何校验 → Sculta；只要 AI 生成 3D 资产、不加工 → Atlas Cloud / Meshy / 混元 3D / Tripo
- 配套 skill：社区场景技能包 EL4CTEO/blender-skills（https://github.com/EL4CTEO/blender-skills，MIT；28 个 Blender 5.2 LTS / 5.3 技能 + 45 个无头工具，覆盖建模 / 雕刻 / UV / 烘焙 / 绑定 / 动画 / 导出 / 资产 QA；`npx @el4cteo/blender-skills --project . --agent claude` 或 Claude Code `/plugin marketplace add EL4CTEO/blender-skills`，以仓库 README 为准）；Scenario Labs skills（https://github.com/scenario-labs/skills，MIT；15 个 Blender 5.2 技能，从约 200 个 Blender Studio / Blender Conference 视频提炼，`npx skills add scenario-labs/skills --skill scenario-blender-expert`，以仓库为准）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方 Blender MCP（https://projects.blender.org/lab/blender_mcp，Blender Lab 官方，GPL-3.0；Blender 5.1+，26 个工具：执行 bpy 代码、场景 / 物体摘要、截图 / 预览渲染、查 Python API 与官方手册；Claude 连接器可直接连；官方说明会无保护地执行 LLM 生成的代码，别在放敏感数据的环境跑）；社区 Blender MCP（ahujasid/mcp-for-blender，https://github.com/ahujasid/mcp-for-blender，原名 blender-mcp，GPL-3.0，非官方；AI 写 bpy 代码 + 多角度截图自检 + Poly Haven / Sketchfab / Poly Pizza 资产 + Meshy / Tripo / Hyper3D / Hunyuan3D 生成 3D + 可关遥测；与官方二选一，两者包名都叫 `blender-mcp`，配前看 README 区分）；Rust Blender MCP（https://github.com/EL4CTEO/rust-blender-mcp，Apache-2.0；Rust 实现的社区版，`claude mcp add` 接入，带 Poly Haven 入口）；Blender Extensions（https://extensions.blender.org/，官方扩展平台）；Sketchfab Blender 插件（https://github.com/sketchfab/blender-plugin，Apache-2.0；在 Blender 内直接导入 / 导出 Sketchfab 模型，找现成资产时用，要 Sketchfab 账号）；Meshy DCC 连接器（https://github.com/meshy-dev/meshy-dcc-core，MIT；官方 Blender 连接器，AI 生成资产直接进 Blender，要 Meshy key）
- 专属资源：awesome-blender（https://github.com/agmmnn/awesome-blender，插件 / 资产 / 教程 / AI-MCP 工具清单，CC0）；官方手册 https://docs.blender.org/manual/en/latest/ ；Blender Studio 教程（https://studio.blender.org/）
- 文档：https://docs.blender.org/ ；官方 MCP 文档 https://www.blender.org/lab/mcp-server/
- 网站：https://www.blender.org
- 定位：补充（可 AI 驱动）

**Sculta** ○（补充·AI 用 3D 建模引擎）
- 武器 id：sculta
- aliases：Sculta、Forma、sculta-3d、sculta-mcp、Sculta-Pipe、无头 3D 建模、AI 3D 建模、零件建模、3D 打印模型
- 干什么：给 AI agent 用的无头 3D 建模引擎（纯 Rust，旧名 Forma）：用几行文本写 Sculta-Pipe 脚本（`box | bevel | shell | cut`，按语义选边：`top_rim` / `vertical` 等）建静态 3D 物件（零件 / 外壳 / 道具 / 字模 / 3D 打印件）；每步自动做水密 / 非流形几何校验并能回滚，回报尺寸、体积、缺陷与包围盒；可出四视图预览 PNG、`draw` 出带尺寸的 SVG 蓝图；导出 GLB / glTF / USDZ / STL / 3MF / OBJ / STEP 等（格式与面数上限以官网为准）；不做动画 / 视频 / 角色雕刻
- 最佳用法：要让 AI 用文字直接造一个静态 3D 物件（导出给 three.js / Remotion / Blender / 3D 打印 / CAD）时走它：`npx -y sculta-3d spec` 看语言一页纸 → 写脚本 `eval --out part.glb` 建 + 校验 → `render` 出预览图看形 → `lint` 查薄壁 / 缝 → 要尺寸图 `draw`；或装 agent skill / MCP 让它自己迭代
- 入口：GitHub wrong-nebula/sculta；免装 `npx -y sculta-3d`（要 Node）；原生版有 macOS / Linux 安装脚本与 Windows PowerShell 安装脚本（见 README）；MCP 服务器 `npx -y -p sculta-3d sculta-mcp --root <项目目录>`；CLI、npm / WASM 包 `sculta-3d`、agent skill `npx skills add wrong-nebula/sculta`、本地模型 GBNF 语法
- 成本：免费开源（MIT）；免 key、免登录、本地跑
- 门槛：免费路线 = 本地免 key；用 npx 要 Node，或装原生版（Windows 有官方安装脚本），源码自编要 Rust（版本以官网为准）；读 `.step` 要另编 `sculta-cad`，写 `.fbx` / `.blend` 要本机有 Blender；只从 GitHub Releases / npm / 仓库下载（README 点名 sculta.cc 等站点不是官方）
- 何时选：要 AI 用文字直接造单个静态 3D 物件（零件 / 外壳 / 道具 / 字模 / 3D 打印件），还要自动几何校验、预览图、CAD / GLB 导出时
- 不适用：要动画 / 视频 / 雕刻 / 自由曲面 → Blender；要现成带贴图的文生 / 图生 3D 资产 → Atlas Cloud / Meshy / 混元 3D / Tripo；要做 3D 场景 / 地形 → Three.js
- 配套 skill：官方 agent skill `sculta`（`npx skills add wrong-nebula/sculta`；仓库 `skills/sculta/SKILL.md`），另有 `AGENTS.md` 给 agent 的说明
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：MCP 服务器 `sculta-mcp`（只暴露几个工具：eval / inspect / tx / export）；`sculta-3d` npm / WASM 包（借 `exportMesh` / `renderPng` 在 JS 里直接出模型和图）；`sculta-print` 3D 打印扩展（打印机档案 / DFM 检查 / 3MF，可选 crate 按需编）；GBNF 语法 `grammar/sculta_pipe.gbnf`（约束本地模型输出）；同作者相关工具 Clipen（2D 矢量 CAD）/ Hullyeah（重拓扑 + 烘焙）/ BoneDry（绑定 + 动画）/ Jolteon（渲染）/ Planner（串起来跑）
- 专属资源：官方文档（docs/：first-part 教程 / connect-ai-agents / units-and-mesh-processing / language-and-formats / cli / apis）；agent 一键配置说明 `docs/agent-setup.md`；基准 `docs/BENCHMARKS.md`（作者自测，未独立复核）；`sculta spec` 一页语言说明
- 文档：https://github.com/wrong-nebula/sculta
- 网站：https://github.com/wrong-nebula/sculta
- 定位：补充（AI 用 3D 建模引擎）

**Atlas Cloud** ○（补充·云端）
- 武器 id：atlas-cloud
- aliases：Atlas Cloud、3D 资产生成、文生 3D、图生 3D、多视图 3D、PBR GLB
- 干什么：文生 / 图生 / 多视图 3D 资产（Hunyuan 3D、Tripo、Meshy、HI3D、Seed3D 等），可开 PBR，按次美元计价（模型与价格以官网为准）
- 最佳用法：要单个 3D 资产（道具 / 角色）时按 key 选它；图生 / 多视图 3D 同样可选，按模型覆盖、价格与路由选（敏感提示词注意平台路由说明）
- 入口：Atlas Cloud 官方 API（按官方文档接）；也可用官方 CLI（atlascloud-cli）或 MCP（hosted https://mcp.atlascloud.ai/mcp，OAuth 登录免 key）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：ATLASCLOUD_API_KEY + 充值（最低充值、余额有效期以官网为准）；付费后可用文生 / 图生 / 多视图 3D（可开 PBR）；也可用官方 MCP（OAuth 登录）或 CLI；价格以官网为准
- 何时选：文生 / 图生 / 多视图 3D 资产时；想用一家 key 调多家模型时
- 不适用：要免费本地 → 混元开源权重 / Blender；只想用官方一家的原生平台 → Meshy / Tripo / 混元；敏感提示词注意平台路由说明
- 配套 skill：官方 `atlas-cloud-skills`（https://github.com/AtlasCloudAI/atlas-cloud-skills，AtlasCloudAI 官方模型调用 skill 集；`npx skills add AtlasCloudAI/atlas-cloud-skills`，以仓库为准）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：AtlasCloudAI/cli（https://github.com/AtlasCloudAI/cli，官方 CLI）；AtlasCloudAI/mcp-server（https://github.com/AtlasCloudAI/mcp-server，官方 MCP，hosted 版 OAuth 登录免 key）；AtlasCloudAI/atlascloud_comfyui（https://github.com/AtlasCloudAI/atlascloud_comfyui，官方 ComfyUI 节点，MIT）
- 专属资源：Atlas Cloud CLI 文档（https://www.atlascloud.ai/docs/cli）；Skills 文档（https://www.atlascloud.ai/docs/skills）；MCP 文档（https://www.atlascloud.ai/docs/mcp-server）；Atlas Cloud 定价 / 模型价格页（https://www.atlascloud.ai/zh/pricing/models）
- 文档：https://www.atlascloud.ai/docs/cli
- 网站：https://www.atlascloud.ai
- 定位：补充

**Meshy** ○（补充·云端）
- 武器 id：meshy
- aliases：Meshy、Meshy3D、3D 资产生成、图生 3D、多视图转 3D、文生 3D
- 干什么：Meshy 文生 / 图生 / 多视图转 3D；轻量便宜档、主力档、四边面档等按官网选（模型名、积分与下线时间以 docs.meshy.ai 为准）
- 最佳用法：要单个 3D 资产（图生 / 多视图）时按 key 选它；模型按需选（轻量 / 主力 / 四边面，以 docs.meshy.ai 为准）
- 入口：Meshy 官方 API（按官方文档接）；官方 CLI `meshy-cli` / MCP（本地 `@meshy-ai/meshy-mcp-server`，或远端 https://mcp.meshy.ai/mcp）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API；官网免费档只能网页用、无 API 权限，以官网为准）；要 API key：MESHY_API_KEY（渠道：官方 Meshy；API 仅 Pro 及以上付费套餐可用 + API credits）；付费后可用文生 / 图生 / 多视图转 3D；API 资产保留期短（以官网为准）；本地 MCP 服务器将随旧 API 停用，之后改远端 MCP（以官方文档为准）；价格以官网为准
- 何时选：要图生 / 多视图转 3D 时
- 不适用：要免费本地 → 混元开源权重 / Blender；要一家 key 调多家模型 → Atlas Cloud / fal.ai
- 配套 skill：官方 `meshy-3d-agent`（MIT；`npx skills add meshy-dev/meshy-3d-agent`）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：meshy-mcp-server（https://github.com/meshy-dev/meshy-mcp-server，官方本地 MCP，另有远端 https://mcp.meshy.ai/mcp）；meshy-cli / meshy-3d-agent（https://github.com/meshy-dev/meshy-3d-agent，官方 CLI + skill）；ComfyUI 官方 Partner Nodes（https://docs.comfy.org/tutorials/partner-nodes/meshy/meshy-7-5，Meshy 原生节点）；Blender MCP 的 Meshy 接入（https://github.com/ahujasid/mcp-for-blender，主仓已并入 Meshy 支持）；meshy-dcc-core（https://github.com/meshy-dev/meshy-dcc-core，官方 Blender / Unity / Maya 等 DCC 连接器，MIT，配套 meshy-dcc-adapters）
- 专属资源：Meshy API 变更日志（https://docs.meshy.ai/api/changelog）；Meshy API 定价（https://docs.meshy.ai/api/pricing）；Meshy AI 集成页（https://docs.meshy.ai/en/api/ai，CLI / MCP / llms.txt 接入）；远端 MCP 文档（https://docs.meshy.ai/en/api/remote-mcp）；社区重拓扑：autoremesher（https://github.com/huxingyi/autoremesher，MIT；自动四边面重拓扑，把 AI 高模转干净四边面）、RetopoFlow（https://github.com/CGCookie/retopoflow，GPL-3.0；Blender 内重拓扑套件，许可以仓库声明为准）
- 文档：https://docs.meshy.ai/
- 网站：https://www.meshy.ai
- 定位：补充

**fal.ai** ○（补充·云端）
- 武器 id：fal-ai
- aliases：fal.ai、fal、3D 资产生成、生成背景音乐、Hunyuan 3D
- 干什么：文生 / 图生 3D、多物体重建（模型清单以 fal 模型页为准：Hunyuan 3D、Trellis 2、Tripo、SAM 3D Objects 等）；生成背景音乐（ElevenLabs Music 经 fal，定时长器乐配乐，参数以模型页为准）
- 最佳用法：要图生 / 文生 3D 或定时长器乐配乐、手里只有 fal key 时用；3D 任务走队列 API 异步取结果
- 入口：fal 官方 API（按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（纯云端 API，官网如有免费额度以官网为准）；要 API key：FAL_KEY（渠道：fal）+ 按量付费；付费后可用文生 / 图生 3D、多物体重建、定时长器乐配乐；3D 用队列 API 异步取结果；价格以官网为准
- 何时选：图生 3D 优先；或要定时长器乐配乐
- 不适用：要免费本地 → 混元开源权重 / Blender；只要交付快、不想自己接队列 API → Atlas Cloud / Meshy
- 配套 skill：`fal-ai-community/skills`（https://github.com/fal-ai-community/skills，fal-ai-community 组织，MIT；`npx skills add fal-ai-community/skills`，执行走 genmedia CLI）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：@fal-ai/client（JS）/ fal-client（Python）（https://github.com/fal-ai/fal，官方客户端）；fal-ai/fal-js（https://github.com/fal-ai/fal-js，JS 客户端与工具）；genmedia-cli（https://github.com/fal-ai-community/genmedia-cli，fal-ai-community 组织 CLI，MIT）；fal 官方 MCP（https://mcp.fal.ai/mcp-relay，OAuth 浏览器登录免 key；文档 https://fal.ai/docs/documentation/setting-up/mcp）；fal 官方 Blender 扩展（https://github.com/fal-ai/fal-blender-extension，GPL-3.0，在 Blender 内调 fal）；ComfyUI-fal-API（https://github.com/gokayfem/ComfyUI-fal-API，社区节点，Apache-2.0）
- 专属资源：fal 3D API 文档（https://fal.ai/docs/model-api-reference/3d-api/overview）；fal 3D 模型检索（https://fal.ai/explore/search?categories=text-to-3d%2Cimage-to-3d）；ElevenLabs Music on fal（https://fal.ai/models/fal-ai/elevenlabs/music/llms.txt）
- 文档：https://fal.ai/docs/model-api-reference/3d-api/overview
- 网站：https://fal.ai
- 定位：补充

**腾讯混元 3D（Hunyuan3D）** ○（补充·云端 API + 开源）
- 武器 id：hunyuan3d
- aliases：Hunyuan3D、混元 3D、腾讯混元 3D、Hy3D、混元生 3D
- 干什么：图生 / 文生 3D 资产（道具 / 角色），输出带 PBR 贴图模型（GLB / OBJ / FBX / STL / USDZ）；腾讯云 API 最新版本以官网为准（高面数 + 高分辨率贴图），开源权重见 Tencent-Hunyuan/Hunyuan3D 系列仓库（以仓库为准）
- 最佳用法：要单个 3D 资产：走腾讯云 API（有新用户额度；网页版有每日免费次数，以官网为准）；要免费本地、显存够用开源版 Hunyuan3D（见仓库）
- 入口：腾讯云 API（cloud.tencent.com/product/ai3d、Token Hub；模型 ID 以官网为准）；网页 https://3d.hunyuan.tencent.com/；开源仓库 Tencent-Hunyuan/Hunyuan3D-2.1
- 成本：API 按量（腾讯云，价格以官网为准）；开源权重免费（腾讯混元 3D 社区许可）；网页每日免费额度以官网为准
- 门槛：免费路线 = 网页每日免费额度 / 开源本地（GPU 显存要求以仓库为准）；API 要腾讯云账号 + 密钥 + 付费；价格以官网为准
- 何时选：要图生 3D、PBR 贴图、或国内直连（腾讯云）时；要开源权重本地跑时
- 不适用：没有 GPU 又想跑开源本地（走云端 API 或 Blender 手工）；不想开腾讯云账号（走 fal / Atlas Cloud 聚合）
- 配套 skill：—（官方暂无 skill / MCP，以官网为准）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：fal / Atlas Cloud 上的 Hunyuan 3D 端点；Blender MCP（mcp-for-blender）导入生成的 GLB；ComfyUI 官方合作节点（https://docs.comfy.org/tutorials/partner-nodes/hy3d/hy3d-3-6）；ComfyUI 原生本地工作流（https://docs.comfy.org/tutorials/3d/hunyuan3D-2，内置节点，只出白模）；社区 Modly（https://github.com/lightningpixel/modly，MIT；本地桌面应用，图生 3D，扩展含 Hunyuan3D 2 Mini / TripoSG / TRELLIS 2，一键跑本地小模型）；社区 image-to-3dlab（https://github.com/Bingeljell/image-to-3dlab，Apache-2.0；本地图生 3D 流水线：Hunyuan3D / TRELLIS.2 / SF3D，带自动绑定与动作，导出 Blender / Godot / Unity）
- 专属资源：腾讯混元 3D 创作引擎 https://3d.hunyuan.tencent.com/ ；腾讯云混元生 3D API 文档（https://cloud.tencent.com/document/product/1804）；TokenHub Hy3D 调用指南（https://cloud.tencent.com/document/product/1823/137181）；Hunyuan3D 开源仓库（Shape / Paint 权重）；社区重拓扑：autoremesher（https://github.com/huxingyi/autoremesher，MIT；自动四边面重拓扑，把 AI 高模转干净四边面）、RetopoFlow（https://github.com/CGCookie/retopoflow，GPL-3.0；Blender 内重拓扑套件，许可以仓库声明为准）
- 文档：https://github.com/Tencent-Hunyuan/Hunyuan3D-2.1
- 网站：https://3d.hunyuan.tencent.com/
- 定位：补充（云端 API + 开源）

**Tripo** ○（补充·云端 API）
- 武器 id：tripo
- aliases：Tripo、Tripo3D、Tripo H3.5、Tripo P2、VAST、TripoSR
- 干什么：文生 / 单图 / 多视图生 3D 资产，带 PBR 贴图，支持四边面（P 系列 quad）、重拓扑、自动绑定、贴图；H 系列高面数、P 系列低面数（面数、档位与价格以官网为准）
- 最佳用法：要单个 3D 资产、想直连一方 API 时用；低面数走 P 系列（四边面走 P2 的 quad），高精走 H 系列，先出样再批量；也可经 fal / Atlas Cloud 调
- 入口：Tripo 开放平台 https://developers.tripo3d.ai（API key）
- 成本：按任务计费（价格以官网为准）
- 门槛：要 API key：TRIPO_API_KEY（Tripo 账号）+ 按量付费；无免费本地
- 何时选：要直连 Tripo、需要重拓扑 / 绑定 / 高面数档或四边面（P2 quad）时
- 不适用：要免费本地（走混元开源版 / Blender）；要一个 key 调多家模型（走 fal / Atlas Cloud）
- 配套 skill：官方 `Tripo-Studio-MCP`（https://github.com/Tripo-Developer/Tripo-Studio-MCP，官方 skill + OAuth MCP，免 API key；`npx skills add Tripo-Developer/Tripo-Studio-MCP --skill tripo-studio-mcp`；端点 https://msapi.tripo3d.ai/mcp）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：fal / Atlas Cloud 上的 Tripo 端点；Tripo 重拓扑 / 绑定 / 贴图 API（具体端点与模型名以官网为准）；tripo-python-sdk（https://github.com/Tripo-Developer/tripo-python-sdk，官方 Python SDK，MIT）；ComfyUI-Tripo（https://github.com/Tripo-Developer/ComfyUI-Tripo，官方 ComfyUI 节点，MIT）
- 专属资源：版本与变更日志（https://developers.tripo3d.ai/en/docs/changelog.md）；H3.5 模型页（https://developers.tripo3d.ai/en/models/v3-5）；社区重拓扑：autoremesher（https://github.com/huxingyi/autoremesher，MIT；自动四边面重拓扑，把 AI 高模转干净四边面）、RetopoFlow（https://github.com/CGCookie/retopoflow，GPL-3.0；Blender 内重拓扑套件，许可以仓库声明为准）
- 文档：https://developers.tripo3d.ai
- 网站：https://www.tripo3d.ai
- 定位：补充（云端 API）

**Pygments** ○（补充）
- 武器 id：pygments
- aliases：Pygments、代码高亮、代码卡片、代码片段图
- 干什么：带主题 / 行号 / 标题的代码卡片图（Pygments 只出高亮片段 / HTML，PNG 卡片由 Pillow 或 headless 浏览器合成）
- 最佳用法：要代码高亮卡片图时先装依赖；脚本化 / 批量出图可先用 Pygments 自带 ImageFormatter（`pygmentize -f png`，装 Pillow 即可），要更精细排版再走 `Pygments + Pillow`；要精美带窗口外观的封面级图走 Carbon（人工出图）
- 入口：Python 包 Pygments + Pillow（按官方文档用）
- 成本：免费本地
- 门槛：免费路线 = 本地免费（免 key / 免登录）；待装：pip install Pygments Pillow
- 何时选：要代码卡片图时
- 不适用：动态代码演示动画 → Remotion / HyperFrames / manim；人工精修的精美卡片 → Carbon
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Freeze（https://github.com/charmbracelet/freeze，MIT；把代码 / 终端输出直接渲成带窗口外观的 PNG / SVG，适合脚本化出精美卡片图；只要高亮片段用 ImageFormatter，要窗口 / 阴影外观时用 Freeze）
- 专属资源：accessible-pygments（https://github.com/Quansight-Labs/accessible-pygments，Quansight 维护的 WCAG 对比度主题，BSD-3）；Carbon（https://carbon.now.sh，网页代码截图工具，人工做精美代码卡用，见武器表 Carbon 行）
- 文档：https://pygments.org/docs/（样式库 https://pygments.org/styles/ ；Demo https://pygments.org/demo/ ；ImageFormatter https://pygments.org/docs/formatters/ ；插件 https://pygments.org/docs/plugins/）
- 网站：https://pygments.org
- 定位：补充

**Carbon** ○（补充·人工出图 / 网页工具）
- 武器 id：carbon
- aliases：Carbon、carbon.now.sh、carbon-app/carbon、代码截图、代码卡片图
- 干什么：网页里贴代码，选主题 / 字体 / 窗口 / 阴影 / 高亮行，导出 PNG / SVG 代码卡片图；MIT 开源可自部署
- 最佳用法：要「封面级」漂亮代码图时人工在 carbon.now.sh 出图（或脚本拼 URL 后无头浏览器截图）；批量 / 统一样式仍走 Pygments + Pillow 的脚本路线
- 入口：网页 https://carbon.now.sh（可自部署）；仓库 carbon-app/carbon
- 成本：免费（开源 MIT，网页版免登录）
- 门槛：无（网页版直接可用，无需 key / 登录）；无官方 API（自动化需自行拼 URL + 无头浏览器截图），第三方 CLI carbon-now-cli 已停更，不作推荐
- 何时选：要精美、带窗口外观的代码卡片图 / 封面图时
- 不适用：要脚本化、可复现的批量代码图 → Pygments + Pillow；动态代码演示动画 → Remotion / manim
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Freeze（https://github.com/charmbracelet/freeze，MIT；命令行把代码或终端 ANSI 输出渲成 PNG / SVG / WebP：窗口边框、阴影、主题、自定义字体、交互 TUI；脚本化批量出卡片图用）
- 专属资源：Carbon 网页预设（主题 / 字体 / 背景，以站点为准）；嵌入 / 分享链接（carbon.now.sh/embed、carbon.now.sh/<gist_id>，见仓库 README）
- 文档：https://github.com/carbon-app/carbon#readme
- 网站：https://carbon.now.sh
- 定位：补充（人工出图 / 网页工具）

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
- 配套 skill：`manimce-best-practices`、`manim-composer`（出自 adithya-s-k/manim_skill，MIT，社区作品非官方、更新偏慢；`npx skills add adithya-s-k/manim_skill`；以 ManimCE 官方文档为准）；同仓还有 `manimgl-best-practices`（ManimGL / 3b1b 路线）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：manim-voiceover（https://github.com/ManimCommunity/manim-voiceover，给 Manim 场景加旁白 / 语音的社区插件）；manim-slides（https://github.com/jeertmans/manim-slides，把 Manim 场景做成可交互演示幻灯片）；ManimGX（https://github.com/academa-labs/manimgx，MIT；兼容 Manim CE API 的社区高性能 3D 动画引擎（Rust + wgpu，可浏览器跑），嫌 ManimCE 渲染慢或要 3D 时试，兼容范围以仓库 / 文档为准）
- 专属资源：ManimCommunity/manim 主仓（https://github.com/ManimCommunity/manim，MIT）；Manim 官方插件库（https://www.manim.community/plugin/）；awesome-manim（https://github.com/ManimCommunity/awesome-manim）；3b1b/manim 原版（https://github.com/3b1b/manim，ManimGL 路线，与 ManimCE 不是一套）
- 文档：https://docs.manim.community（插件索引 https://plugins.manim.community）
- 网站：https://www.manim.community
- 定位：补充

**Cap** ○（补充·要装客户端）
- 武器 id：cap
- aliases：Cap、专业录屏、摄像头画中画、光标高亮、点击效果
- 干什么：Cap 客户端录屏：摄像头画中画、光标高亮、点击效果；录屏在 Cap 界面完成（只做检测 / 安装引导 / 取回用户用 Cap 录好的文件）
- 最佳用法：要摄像头画中画与光标高亮的专业录屏时先装 Cap 客户端，录制由用户在 Cap 界面完成
- 入口：Cap 客户端（cap.so/download）
- 成本：客户端个人使用免费；商业用途需付费授权（具体价格以官网为准），或自编译开源版（开源部分主体 AGPLv3，camera 系 crates 为 MIT）
- 门槛：免费路线 = 个人使用免费（需装客户端）；商业用途需付费授权（价格以官网为准）；待装：Cap 客户端（cap.so/download）
- 何时选：要摄像头画中画、光标高亮、点击效果时
- 不适用：快速 / 自动化 / 无头录屏 → ffmpeg；要专业 / 长时间 / 多源合成录制 → OBS Studio
- 配套 skill：—
- 专属资源：Cap GitHub 仓库（https://github.com/CapSoftware/Cap，源码 / 发布 / issue）；Cap Docs（https://cap.so/docs）；Cap Changelog（https://cap.so/changelog）；Discord 社区入口以仓库 README 为准
- 文档：https://cap.so/docs
- 网站：https://cap.so
- 定位：补充

**OBS Studio** ○（补充·专业录屏客户端）
- 武器 id：obs-studio
- aliases：OBS、OBS Studio、专业录屏、直播录制、多源录屏、场景录屏
- 干什么：专业录屏 / 直播：多场景 + 多源（屏幕 / 窗口 / 摄像头 / 麦克风 / 浏览器源）合成录制，硬件编码、回放缓冲、虚拟摄像头；插件可补自动切场景、光标 / 字幕等
- 最佳用法：要长录屏、多源同录（屏 + 摄像头画中画 + 麦克风）、直播或要稳定长时间录制时用 OBS 客户端；脚本化 / 无头录屏仍走 ffmpeg
- 入口：OBS 客户端（obsproject.com/download）；文档 obsproject.com/docs；插件见 obsproject.com/forum/resources
- 成本：免费开源（GPL-2.0）
- 门槛：无（免费开源本地客户端，无需 key / 登录）；安装属改环境，先问用户；插件按需自装，装前问用户
- 何时选：要专业 / 长时间 / 多源录屏或直播录制时
- 不适用：要快速 / 自动化 / 无头录屏 → ffmpeg；要自动缩放、光标美化、点击特效 → Cap
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：obs-websocket（https://github.com/obsproject/obs-websocket，官方远程控制 WebSocket 协议，自动化 / 外部控制用）；Advanced Scene Switcher（https://github.com/WarmUpTill/SceneSwitcher，自动切场景 / 宏，安装前确认版本兼容）；其他见 OBS 官方资源页；obs-backgroundremoval（https://github.com/royshil/obs-backgroundremoval，GPL-3.0；OBS 社区插件：实时人像去背景 / 替换背景，录口播、画中画时用）；LocalVocal（https://github.com/royshil/obs-localvocal，GPL-2.0；OBS 社区插件：本地语音识别出实时字幕 / 在录制里标记关键词，免云服务）
- 专属资源：OBS GitHub 仓库（https://github.com/obsproject/obs-studio）；OBS 官方插件资源页（https://obsproject.com/forum/resources）；OBS Help / 知识库（https://obsproject.com/kb）
- 文档：https://obsproject.com/docs/
- 网站：https://obsproject.com
- 定位：补充（专业录屏客户端）

**Remotion** ○（补充·代码渲染引擎）
- 武器 id：remotion
- aliases：Remotion、React 视频、代码渲染视频、纯动效、多素材动效、整条实拍信息流、总装、烧字幕、烧录字幕、逐词字幕、Cinetic 2、cinetic、Cinetic Remotion 套件、frames.mjs
- 干什么：React 代码渲染视频引擎；知识类 / 多素材动效讲解 / 纯动效；整条实拍信息流 / 总装（代码渲染成片 / 片段 + ffmpeg 混流封装）；样式烧字幕（词级高亮 / 分页）
- 最佳用法：手写代码做纯动效 / 知识讲解；或整条实拍信息流 / 总装（代码渲染成片 + ffmpeg 混流封装）时用 React 组件渲染；按阶段读官方子 SKILL，升级配件合适的装进项目本地
- 看关键处（按需）：`npx remotion studio` 浏览器预览 / 时间线批注（`<Marker>`，见 `remotion-studio` 子 skill）；`npx remotion still` 抽单帧、`npx remotion render <composition-id> out/frames --frames=0,30,90 --image-format=png` 批量抽帧（`remotion-render` 子 skill）；用 Cinetic 2 套件（`cinetic` skill）做的片：它的 `frames.mjs` 的 `check <视频>` / `strip <视频> --at` 可直接看已有视频，`sheet` / `still` / `motion` / `joins` / `library` 出联系表、单帧、量测与组件（`check` 按 Cinetic 自己的口径〔静止 / 节奏等〕判，只作提示，不当验收标准）
- 入口：Remotion 官方文档（`remotion.dev/templates`、`remotion.dev/docs/resources`）；工程里 `npx remotion add @remotion/<包>` 装升级配件
- 成本：本地渲染免费（个人与 ≤3 人组织）；更大组织付费；云渲染另计
- 门槛：免费路线 = 本地渲染 + 个人与 ≤3 人组织免费，能出成片；要云渲染（Remotion Lambda 等）= 云账号 + 按量另计；更大组织按官方价格付费；具体价格以官网为准；渲染环境要较新的 Node（版本要求以官网为准）+ npx
- 何时选：手写代码做纯动效 / 知识讲解；整条实拍信息流 / 总装（代码渲染成片 / 片段 + ffmpeg 混流封装）；或其它工具渲染走 Remotion 时用它的配套 skill
- 不适用：要 HTML/CSS/GSAP 文档式渲染 → HyperFrames
- 配套 skill：官方 `remotion-dev/skills`（MIT；项目里 `npx remotion skills add`，或 `npx skills add remotion-dev/skills`）——先读入口 `remotion-best-practices`（它分流），**到了哪个阶段就读哪个子 SKILL**：新工程 `remotion-create` / 画面动画 `remotion-markup` / 字幕 `remotion-captions` / 导出 `remotion-render` / 预览 `remotion-studio` / 可编辑结构 `remotion-interactivity` / 媒体 `remotion-multimedia` / 应用与 SaaS `remotion-saas`；官方同一套还有查文档 `remotion-docs` / 官方 Elements `remotion-elements` / 地图 `remotion-maps` / 许可 `remotion-license` / 升级 `remotion-upgrade`（完整清单以仓库当前目录为准；只读入口不算，阶段报告写清读了哪些）。**同一阶段涉及多项能力时可并行读取对应子 SKILL**（如同时要画面动画 + 字幕 + 媒体，就一起读 `remotion-markup` / `remotion-captions` / `remotion-multimedia`，各取规则合进同一份代码），回执里把读过的子 SKILL 列全；另有 Cinetic 2 Remotion 套件 `cinetic`（第三方，非 Remotion 官方；MIT 开源，同作者的独立 skill）：已有 Cinetic 工程或要起 Cinetic 风格新片时按它的 SKILL.md 走——`node <skill>/kit/scripts/new-film.mjs <folder> --name "<Product>"` 起新片，`frames.mjs` 出图 / 预览 / 检查，`sfx.mjs` 检索配乐音效；要 Node 22+、ffmpeg 6+（Remotion 自带 headless Chromium；Remotion 4；装好后离线可用，抓音效 / 音乐 / logo 要联网）；只用 Remotion 官方栈时不必读
- 审美参考（可选，只读文档给 AI 看；只当审美参考时：不换工程、不读 Cinetic 2 的 SKILL、不跑它的脚本；要整套套件〔起新片 / 组件库 / frames.mjs〕时读 `cinetic` 的 SKILL.md 走）：Cinetic 2（`cinetic` skill，Remotion 套件；与独立大 SKILL Cinetic Studio 不是同一工具，边界见 Cinetic Studio 卡）的 `references/`——`taste.md`（不要做什么的清单）、`film-grammar.md`（故事 / 节拍 / 转场 / 结构）、`type.md`（字排）、`worlds.md`（配色 / 材质 / 光）、`sound-design.md`（音效设计）；路径 `cinetic/references/`（该 skill 目录下）；与手册规矩冲突时以手册为准（它禁衬线体、禁静止停留等）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方包，版本与 `remotion` 锁同一号，`npx remotion add @remotion/<包>` 装进项目本地 `node_modules`
  - 转场 → `@remotion/transitions`（TransitionSeries 现成转场：淡入淡出 / 滑入 / 擦除…）
  - 特效 → `@remotion/effects`（官方特效包）
  - 媒体加载 → `@remotion/media`
  - 字幕 / 词级字幕 → `@remotion/captions`
  - 图形 / 形状 → `@remotion/shapes`
  - 音效 → `@remotion/sfx`（官方音效包）
  - Lottie / Rive / Skia → `@remotion/lottie` / `@remotion/rive` / `@remotion/skia`（官方集成包）
  - 文字出框 / 字号自适应 → `@remotion/layout-utils`（算字宽、fitText）
  - 拖影 / 运动模糊 → `@remotion/motion-blur`（Trail / CameraMotionBlur）
  - 描线 / 沿线运动 → `@remotion/paths`
  - 复杂时间线（分段 / yoyo / stagger）→ `@remotion/gsap`（`useGsapTimeline()`；要同行另装 `gsap`）
  - CSS 动画 / 变换辅助 → `@remotion/animation-utils`
  - 3D → `@remotion/three`（要另装 `three` + `@react-three/fiber`；要做 3D 才装）
  - 装法：轻量那几个（transitions / layout-utils / motion-blur / paths / animation-utils + gsap、gsap）按分镜预告的场景先装对口的，拿不准再整套装；一次只用上一两件也正常，没用上的写一句为什么
  - 组件库另算：官方 Elements（现成组件：标题 / 背景 / 图表…，数量以官网为准）走官方 `remotion-elements` skill（`npx remotion elements use <url>`），不是上面这种 npm 配件包；社区组件库（remocn / RemotionUI / Remotion Bits / snapcn / Onda / bencho）见下面「专属资源」
- 专属资源（都是只给 Remotion 用的：官方入口 + 组件站 / 参考站；做画面时主动来取，免费的先看）：
  - 官方：模板 `remotion.dev/templates`；官方 Elements（现成组件，走 `remotion-elements` skill）；官方资源清单 https://www.remotion.dev/docs/resources（权威入口，收录了下面的社区组件库）
  - remocn（https://remocn.dev，社区组件目录，约 900+ 免费件，MIT；仓库 Remocn/remocn）：找现成组件先来这里，按画面需求搜到组件后照它的安装 / 用法装进项目（或照源码改写法）；有免登录 MCP https://remocn.dev/mcp，可配进 MCP 直接检索；免登录能用
  - RemotionUI（https://remotionui.com）、Remotion Bits（https://remotion-bits.dev）、snapcn（https://snapcn.dev）、Onda（https://onda.video）：社区组件库（非官方）；用法同上——网站找组件 → 复制命令 / 源码装进项目；免费 / 登录 / 付费以站点为准，要登录或付费就按下面「遇门槛」做
  - Remotion Lab（https://remotionlab.com，繁中）：真实成片参考（社群，非官方；站点可访问性不稳定、公开资料少，活跃度存疑）；用法：当参考片看成片效果和写法；免费只看部分代码，完整源码要登录账号（用户自己登）；打不开就换站并说清卡在哪
  - bencho（https://bencho.dev）：面向 AI agent 的 UI 交互组件库（React 交互 UI blocks + UI 交互音效 + 作品集），不是成片参考，音效也不是配乐 / 视频音效；用法：做 App / 网页界面演示、产品交互动效时来取现成 block 和交互音效，接进 Remotion 组件；有免费 block 免登录可看；Add to bench / Bencho MCP 要登录；Pro 付费（数量 / 价格以站点为准）
  - 官方付费 Remotion Pro（https://www.remotion.pro，价格以官网为准）；第三方模板站（clippkit / rendercomp / cliphou.se / SwiftClip 等，免费 / 付费以站点为准）
  - 遇门槛（统一口径）：AI 要用但站点要登录账号 → 停下请用户自己登录（不找账号、不绕过），并说清不登录会明显影响什么；要付费 → 告诉用户但不强迫，不充钱就用免费部分；打不开 / 限流 → 说清卡在哪、要用户做什么，等解决再继续；这些站只是搜集弹药 / 找写法，后续按当次能用的材料做
- 文档：Remotion 官方文档 https://www.remotion.dev/docs ；资源清单 https://www.remotion.dev/docs/resources ；模板 https://www.remotion.dev/templates ；官方 skills 文档 https://www.remotion.dev/docs/agents/skills ；Cinetic 2 套件（第三方）：`cinetic` 的 SKILL.md 与 references
- 网站：https://www.remotion.dev（许可 / 定价以 https://www.remotion.dev/pricing 为准）
- 定位：补充（代码渲染引擎）

**video-shotcraft** ○（补充·镜头语言）
- 武器 id：video-shotcraft
- aliases：video-shotcraft、镜头配方卡、电影感产品片、镜头语言、相机卡、声音设计、审美规则
- 干什么：用 Remotion 做电影感产品视频 / 镜头语言：镜头配方卡、审美规则、卡点、声音设计；交付后可开浏览器工作台 Motion Workbench（镜头 / 转场 / 字幕 / 音效分轨改），可选导出剪映草稿（官方仅 macOS 支持）
- 最佳用法：做电影感产品片 / 查镜头语言细例 / 相机运动时读它的镜头配方卡与规则；引擎走 Remotion，卡点用它的节拍脚本 + 方法论；交付后可用 Motion Workbench 分轨改或导出剪映草稿（官方仅 macOS 支持）
- 入口：它的 SKILL.md（仓库 https://github.com/Vincentwei1021/video-shotcraft，Apache-2.0；流程照它走；验收 / 推广话术不照搬）；没装按「缺 SKILL / 工具」停下说清三件事
- 成本：免费开源（Apache-2.0；引擎 Remotion 按其许可）；音频素材另按其许可（Mixkit 条款，以仓库为准）；Freesound 免 key 需署名
- 门槛：免费开源（Apache-2.0；引擎 Remotion 按其许可）；需 Node + npm、ffmpeg / ffprobe（版本以 README 为准），首次下 Chrome；音频素材另按 Mixkit 条款（不随 Apache-2.0）；Freesound 免 key 需署名；升级前以仓库为准
- 何时选：对口时——电影感产品片、找镜头语言细例、相机运动优先读它的 camera 卡（换画幅要整表重标只在个别卡写明，如 cursor-flyover；不是每张卡通用，按当次画布 / 画幅核）
- 不适用：纯代码动效 / 讲解片 → Remotion / HyperFrames
- 配套 skill：它自己的 SKILL.md（仓库 Vincentwei1021/video-shotcraft）；搭配：引擎走 Remotion；卡点走它的节拍分析脚本 + 卡点方法论（依赖另装）；需先装
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Motion Workbench（https://github.com/Vincentwei1021/video-shotcraft/tree/main/workbench，交付后浏览器分轨编辑：镜头 / 转场 / 字幕 / 音效）；JianYing（CapCut CN）导出（https://github.com/Vincentwei1021/video-shotcraft/blob/main/references/jianying-export.md，剪映草稿导出；README 注明在 macOS 版剪映验证）；Gallery / Showcase（https://vincentwei1021.github.io/video-shotcraft/，在线画册与社区成片）
- 专属资源：镜头配方卡（camera 卡）、审美规则（aesthetic-rules）、节拍分析脚本、Motion Workbench 浏览器工作台（仓库 https://github.com/Vincentwei1021/video-shotcraft；卡数以仓库当前版本为准）
- 文档：仓库 README 与 SKILL.md https://github.com/Vincentwei1021/video-shotcraft ；Gallery https://vincentwei1021.github.io/video-shotcraft/ ；Showcase https://vincentwei1021.github.io/video-shotcraft/showcase.html
- 网站：https://vincentwei1021.github.io/video-shotcraft/
- 定位：补充

**HyperFrames** ○（补充·渲染器）
- 武器 id：hyperframes
- aliases：HyperFrames、渲染器、渲染栈、HTML/CSS/GSAP 动效
- 干什么：HTML/CSS/GSAP 写视频的渲染栈：整片动效、渲染、lint / check / doctor / 脚手架；转场 / 字幕条用现成 block（yt-lower-third、shader transitions 等）或手写 HTML/GSAP；不支持逐词字幕烧录 / 数字人口播 / 口型（仍走 Remotion）
- 最佳用法：要 HTML/CSS/GSAP 渲染栈时用它；若它调 `npx` 在线解析不通，直接用同一 CLI 的本地离线入口（node 跑它包里的 bin）做 lint / check / snapshot / render，结果一致；单独拿它当整条渲染栈前先问用户
- 看关键处（按需）：`npx hyperframes preview` 开 Studio 浏览器预览；`npx hyperframes check` 一次跑 lint + 运行时 + 布局 + 动效 + 对比度检查（`--at` 指定时间点、`--json` 机读）；`npx hyperframes snapshot --review` 出审片图集（每场开头 / 中间、切点前后逐帧、手机宽度）；`npx hyperframes measure probe <视频>` 量时长 / 切点 / 事件 / 帧 / 运动等（子命令：probe / cuts / events / frames 等，先 `measure --help`）——以当前 CLI `--help` 为准（旧文档里的 `inspect` / `layout` 已并入 `check`）
- 入口：看它文档（`npx hyperframes`）
- 成本：本地免费（开源；无 key / 登录）
- 门槛：本地免费：需 Node（版本要求以官方 README 为准）+ FFmpeg + npx hyperframes（首次联网拉包；npm 包名 hyperframes，勿用 @hyperframes/cli；`npx hyperframes doctor` 自检）；无 key / 登录
- 何时选：要 HTML/CSS/GSAP 渲染栈时
- 不适用：逐词字幕烧录 / 数字人口播 / 口型（走 Remotion）；要 3D → Three.js
- 配套 skill：`hyperframes`、`hyperframes-cli`、`hyperframes-registry`、`media-use`、`style-sampling`、`figma`、`reverse-any-video`、`remotion-to-hyperframes`、`slideshow`（官方仓库 skills/ 当前清单；另有社区 skill 包，见升级配件，用前先核来源）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：hyperframes-registry（现成 block / 组件注册表，数量以 README 为准）；hyperframes-community-skills（https://github.com/heygen-com/hyperframes-community-skills，社区维护 skills，用前先核来源）；hyperframes-launches（https://github.com/heygen-com/hyperframes-launches，HeyGen 产品发布片的开源 HyperFrames 合成）；remotion-to-hyperframes（https://github.com/heygen-com/hyperframes/tree/main/skills/remotion-to-hyperframes，把 Remotion 工程迁移到 HyperFrames 的官方 skill）；Herk Edit Kit（https://github.com/nateherkai/herk-edit-kit，第三方剪辑 skills + HyperFrames 模板，用前先核来源）；/brag（https://github.com/latent-spaces/brag，MIT；社区 skill：用 HyperFrames 把刚做完的项目一键做成带配乐 / 动效的发布短片，`npx skills add latent-spaces/brag`；另有不依赖 HyperFrames 的 brag-slim 版）；Claude Animation Skills（https://github.com/artemnovitckii/claude-animation-skills，MIT；16 个社区风格 skill，渲染走 HyperFrames + Three.js + GSAP；要 ffmpeg、Node、Python，部分语音技能另下模型，Windows 只部分支持）
- 专属资源：现成 block（yt-lower-third、shader transitions 等，由 hyperframes-registry 统一提供）；Hyper Effects（数量以官网为准，https://hyperframes.studio）；HyperFrames Studio（https://hyperframes.studio，浏览器 / 桌面端，免费 / 付费边界以官网 Pricing 为准）
- 文档：仓库 README https://github.com/heygen-com/hyperframes ；官网 Docs https://hyperframes.heygen.com/introduction ；MCP 指南 https://hyperframes.heygen.com/guides/mcp
- 网站：https://hyperframes.heygen.com（原 hyperframes.studio 入口以官网为准）
- 定位：补充（渲染器）

**Bang Motion** ○（补充·HTML 动效 skill；候选）
- 武器 id：bang-motion
- aliases：Bang Motion、bang-motion、浏览器动效、kinetic typography、explainer
- 干什么：让 coding agent 做浏览器动效片（opener、promo、产品演示、kinetic type、解释片），产出单个 index.html；含卡通角色、合成音效、After Effects 导出
- 最佳用法：要轻量 HTML 动效片 / 一次性 opener 时用它；成片化导出再走渲染流程
- 入口：仓库 bangtutorial/bang-motion（按 README 安装 skill；Claude Code / Codex / Gemini CLI / Cursor）
- 成本：免费开源（MIT）
- 门槛：免费路线 = 本地 skill（按 README 安装；浏览器即可预览）；无 key 要求
- 何时选：要单文件 HTML 动效片 / opener / 解释片时
- 不适用：要逐帧渲染成 MP4 的 React 栈 → Remotion；要现成渲染器 → HyperFrames
- 配套 skill：仓库 SKILL.md 与 references / scripts
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：风格引擎、卡通引擎、AE 导出（以 README 为准）
- 专属资源：docs/gallery 风格画廊；CHANGELOG
- 文档：仓库 README https://github.com/bangtutorial/bang-motion
- 网站：https://github.com/bangtutorial/bang-motion
- 定位：补充（HTML 动效 skill；候选）

**iart-ai/motion-skills** ○（补充·动效 skill 包；候选）
- 武器 id：iart-motion-skills
- aliases：iart motion-skills、motion-skills、explainer-video、chart-animation、animated-infographic
- 干什么：教 AI coding agent 做动效：讲解片、动态图表、信息图、动态字、launch video、口播 B-roll、lower-thirds、Remotion 视频；核心 skill 一条命令装
- 最佳用法：要知识讲解 / 动态图表 / 动效短片时按需装对应 skill；在线免装可走 iart.ai
- 入口：`npx skills add iart-ai/motion-skills`；本地工作室 `npx iart-motion`；在线 app.iart.ai
- 成本：免费开源（MIT）；iart.ai 云端另计
- 门槛：免费路线 = 本地装 skill（Claude Code / Codex / Cursor / Gemini CLI 等 coding agent）；在线版 iart.ai 需账号
- 何时选：要做成体系的讲解片 / 图表动画 / 信息图动效时
- 不适用：只要单条 React 动效引擎 → Remotion；只要 HTML/CSS 渲染 → HyperFrames
- 配套 skill：仓库 skills/：`explainer-video`、`chart-animation`、`animated-infographic`、`animation-principles`、`javascript-animation`、`lower-thirds`、`motion-art-direction`、`remotion-video`、`repo-launch-video`、`talking-head-b-roll` 等（完整清单以仓库为准）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：`npx iart-motion` 本地工作室（预览 / 版本 / 画面圈注反馈）；仓库内可安装 skill 包（数量以仓库为准）
- 专属资源：iart.ai/skills 在线目录与案例
- 文档：仓库 README https://github.com/iart-ai/motion-skills
- 网站：https://www.iart.ai/skills
- 定位：补充（动效 skill 包；候选）

**Cinetic Studio** ★（核心：本手册核心工具，优先使用；独立大 SKILL——导演驱动 / 强调质感的动效片与业务片）
- 武器 id：cinetic-studio
- aliases：Cinetic Studio、cinetic-studio、动效片、发布片、产品广告片、功能更新片、动效字、kinetic typography、视觉文章、导演参考、导演驱动动效片、质感动效片、Cinetic Studio 3.1
- 干什么：给编程 agent 用的动效设计 SKILL（Cinetic Studio 3.1，版本以官网为准；独立大 SKILL，与 Remotion 套件 Cinetic 2 不是同一工具）：按一句 brief 或参考片段做导演驱动、强调质感的动效片与业务片（发布片 / 产品广告 / 功能更新 / 讲解 / 视觉文章 / 动效字 kinetic typography）；自带导演与排版方法（多份 references）和 Python 逐帧绘制 / 字排 / 特效 / 配乐选曲 / 听音对比 / 节奏与出片校验脚本，交成片 + 可改的源码
- 最佳用法：按 `cinetic-studio` 的 SKILL.md 走：先定什么驱动这条片（动效字 / 实物发布 / 界面演示 / 功能更新 / 视觉文章 / 改稿）→ 读对应 reference 与推荐用法 → 拿不准时用它的 `scripts/` 先试关键镜头小样（看质感 / 动效 / 衔接走不走得通）再铺整片，拿得准直接做 → 联系表 / 节奏 / 听音 / 出片校验；成片与源码放技能目录之外的独立工程目录
- 看关键处（按需）：`cinetic-studio` 的 `scripts/` 直接对成片 / 音频跑——`review.py <成片>` 查时长 / 解码帧 / 时间戳 / 色彩 / 尺寸 / 音轨（`--at` / `--frame` 指定看哪几帧，`--html` 出本地看片页，`--cues` 对声画落点）；`study.py` 找该看的片段 / 隔帧抽帧；`tempo.py` 找拖沓弱段；`listen.py` 出听音页（`--compare` 做等响 A/B 试听）；`rhythm.py` 找拍点
- 入口：`cinetic-studio` 的 SKILL.md（先读它，再按阶段读它的 references）；脚本在它的 `scripts/` 下（Python 3.10+）
- 成本：免费（MIT 开源；免 key）
- 门槛：免费路线 = 本地渲染，免 key；要 Python 3.10+ 与 FFmpeg（libx264 + ffprobe）；绘图 / 排版 / 特效 / 听音要 pip 装 `numpy`、`scipy`、`skia-python`、`uharfbuzz`、`opencv-python-headless`（缺的待装）；Canvas 逐帧导出可选 Python Playwright + 本地 Chromium；配乐 / 音效只给来源推荐，不生成音乐 / 不生成音效；版本要求以官网为准
- 何时选：本手册核心工具，优先选用（按任务需要可混用其他工具）；做导演驱动、强调质感的动效片 / 业务片（动效字 / 发布片 / 产品广告 / 功能更新片 / 视觉文章），要「代码画的原创动效 + 可直接改的源码」时；或要抽帧联系表 / 节奏弱段定位 / 成片导出校验 / 配乐等响试听时；要 React 组件工程 / 镜头配方 / 实拍总装的按题材另选主工具
- 不适用：要 React 组件工程、已有 Remotion 项目或整条实拍信息流总装 → Remotion（含 Cinetic 2 套件）；要镜头配方卡 / 电影感实拍 → video-shotcraft；只要抽帧 / 规格校验 → ffmpeg / ffprobe 就够
- 和 Cinetic 2 的边界：Cinetic 2（`cinetic`，挂在 Remotion 下）是 Remotion 套件（React 工程 + `frames.mjs` / 脚手架）；Cinetic Studio 3.1 是独立大 SKILL（Python 逐帧 / 字排 / 特效 / 声音 / 检查，不依赖 React / Remotion；不是同一工具）；已有 Cinetic / Remotion 工程或要 React 组件库 → Remotion + Cinetic 2 套件，导演驱动的质感动效片 / 业务片、要可直接改的 Python 逐帧源码 → Cinetic Studio
- 推荐搭配（按适用条件）：要结构化分镜 / 校验 → 备选 `video-director`（分镜格式 + `build_storyboard.py`）；要镜头配方 / 电影感实拍 → `video-shotcraft`；要 React 组件工程 / 已有 Remotion 项目 → `Remotion`（+ Cinetic 2）；要 HTML/CSS/GSAP 渲染 → `HyperFrames`；抽帧 / 封装 / 混流 / 规格兜底 → `ffmpeg / ffprobe`；有对应缺口或题材需要才配，不默认全上
- 配套 skill：`cinetic-studio`（本体：SKILL.md 分流到按阶段的 references 与 scripts）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：可选件，按需装
  - 绘图 / 字排 → pip `skia-python` + `uharfbuzz`（字排、测字宽、逐帧画布；缺的待装）
  - 特效 / 节奏 → pip `numpy` + `scipy` + `opencv-python-headless`（合成器、特效预览、节奏分析；缺的待装）
  - Canvas 逐帧导出 → Python `playwright` + 本地 Chromium（可选；不装就换渲染器）
- 专属资源：官方离线 studies（`assets/studies.html`、`phrasing.html`、`effects.html` 等，浏览器直接打开）；官方研究片库 Cinetic Films（https://github.com/Leonxlnx/cinetic-films）；`references/catalog.json`（配乐 / 音效来源索引）
- 文档：`cinetic-studio` 的 SKILL.md 与 references（motion-design / launch / directing / effects / type-and-vfx / graphic-tools / tools）；官方 field guide `docs/studio.md`
- 网站：https://github.com/Leonxlnx/cinetic
- 定位：核心（本手册核心工具，优先使用；独立大 SKILL·Cinetic Studio 3.1，版本以官网为准；导演驱动 / 强调质感的动效片与业务片；按任务需要可混用其他工具）

**rea-video** ○（补充·参考片拆解前置；候选）
- 武器 id：rea-video
- aliases：rea-video、video 逆向、VIDEO.md、参考片拆解、逐镜头拆解
- 干什么：把任意视频逐镜头拆成「拍的 / AI 生成 / 代码做的」，输出 VIDEO.md 拆解与复刻方法；运行于 Claude Code / Codex
- 最佳用法：拿到参考片先跑它出 VIDEO.md 拆解，再把拆解交给 Remotion / video-shotcraft / HyperFrames 等去复刻；整片复刻成可编辑工程 / 模板改编走备选 OpenMotion（换线先问用户）
- 入口：仓库 JuneYaooo/rea-video（Python + FFmpeg，版本以 README 为准；Claude Code / Codex）；官网 reavideo.ai
- 成本：免费开源（Apache-2.0）
- 门槛：免费路线 = 本地运行（Python（版本以 README 为准）+ FFmpeg；需 Claude Code / Codex 等 agent）；无账号要求（以 README 为准）
- 何时选：要拆解参考片镜头语言 / 判断镜头来源并得到复刻步骤时
- 不适用：要直接出成片 → 走 Remotion / video-shotcraft / HyperFrames，或备选 OpenMotion / Popost
- 配套 skill：仓库自带 skill（随仓库）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：VIDEO.md 开放格式（https://videomd.github.io/videomd/）
- 专属资源：官网与 Discord 社区；案例拆解
- 文档：仓库 README https://github.com/JuneYaooo/rea-video
- 网站：https://www.reavideo.ai/
- 定位：补充（参考片拆解前置；候选）

**video-director** ○（补充·导演分镜 / 结构化分镜；候选）
- 武器 id：video-director
- aliases：video-director、导演分镜、结构化分镜、分镜表、分镜脚本、故事板、镜头衔接、storyboard
- 干什么：整条短片导演 SKILL（约 6 秒–3 分钟，动效 + 实拍 / 生成素材）：方向选项 → 分镜 → 动效规格（每次变化有名字的 move、timing、easing）→ 最难 2–4 场先做动效测试 → HyperFrames 成片与检查；**分镜格式与 `build_storyboard.py` 可单独借**：写结构化分镜 JSON、生成可缩放批注的 HTML 审阅页，`--strict` 校验结构字段（缺 named move / timing / easing、换场运镜重复、方向选项空行当失败；读字时间只提示不判失败；只保证字段填全，不保证衔接好看、不判断动效好不好）
- 最佳用法：整套导演流程按 `video-director` 的 SKILL.md 走（先定视频类型 → 读对应 `references/types/` → 方向选项 → 分镜 → 动效规格 → 动效测试 → 成片）；只要结构化分镜时单独借：照 `references/storyboard-format.md` 写 JSON（scenes 含 start / end、frames、change、motion〔from / to / move / timing / easing / carries〕、to_next〔move / camera / carries / timing / easing〕；帧图放 `<frames_dir>/<id>.png`），跑 `python3 scripts/build_storyboard.py <分镜.json> <输出.html> --strict` 出审阅页并校验字段
- 入口：当次环境里已装才有 `video-director` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找；仓库 SallyRS/video-director
- 成本：免费开源（MIT）；免 key
- 门槛：免费路线 = 本地脚本，免 key；`build_storyboard.py` 只用 Python 标准库（Pillow / macOS sips 仅用于压帧图，可选），不依赖 HyperFrames；整套导演流程要 python3 + HyperFrames（`npx hyperframes`，Node + FFmpeg，见 HyperFrames 卡）；个别脚本另有可选依赖（如配乐小节线的 aubio / librosa、看动效的 `watch_cut.py` 要 GEMINI_API_KEY），按各脚本文档为准
- 何时选：要整条短片导演（方向选项 → 分镜 → 动效规格 → 动效测试 → 成片），或要写结构化分镜 JSON、出分镜审阅页、校验分镜字段填全 / 换场运镜不重复时
- 不适用：要镜头配方卡 / 电影感产品片镜头语言 → video-shotcraft；产品发布片 / 动效字 → Cinetic Studio；参考片逐镜头拆解 → rea-video；只借版式审美 → frontend-design / design-taste-frontend
- 配套 skill：`video-director`（本体：SKILL.md 分流到 references / references/types 与 scripts）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：heygen-com/hyperframes（成片渲染底座，Apache-2.0，见 HyperFrames 卡）；Clipwing/skills 的 real-sfx（skill 内 `real-sfx/` 已随带，MIT，声音阶段放真实音效用；见 `references/real-sfx-scripts.md`）
- 专属资源：`references/storyboard-format.md`（分镜 / 选项 JSON 格式）、`references/motion-spec.md`（动效规格）、`references/types/`（各视频类型结构）、`scripts/`（build_storyboard.py / render_frames.py / check_render.py 等）
- 文档：仓库 README 与 SKILL.md https://github.com/SallyRS/video-director
- 网站：https://github.com/SallyRS/video-director
- 定位：补充（备选·导演分镜 / 结构化分镜；不进武器表，按需取）

**frontend-design** ○（独立大 SKILL·版式审美参考）
- 武器 id：ai-editing-frontend-design
- aliases：frontend-design、版式审美、版式参考、审美指引、对齐、层级、界面审美、避免模板感、排版对齐
- 干什么：网页 UI 的轻量审美指引（方向、字体、布局、避免模板感、反 AI 模板感清单）；在剪辑里只借它的对齐 / 层级 / 版式审美当参考，别把视频当网页排
- 最佳用法：要做字幕 / 花字 / 图文卡 / 页面式排版时，先读它的审美原则（对齐、层级、留白）再动手；只借参考不照搬；定形后去 AI 味清理 → 备选里的 `unslop-ui`（按需取）
- 入口：当次环境里已装才有 `frontend-design` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费；免 key（需装对应 skill）
- 门槛：无（免 key；需装对应 skill）
- 何时选：画面里的字 / 图文卡 / 字幕排版没把握，想借对齐 / 层级 / 版式审美时
- 不适用：要把视频排成网页或做真实网页 UI → 《视觉设计》；要成套版式系统 + 检查门 → design-taste-frontend
- 配套 skill：frontend-design（anthropics/skills，先读它的 SKILL.md；没装先问用户）；在剪辑里只借对齐 / 层级 / 版式审美
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：impeccable（https://github.com/pbakaus/impeccable，从 frontend-design 起步的审查 / 打磨 skill，定形后去 AI 味）；design-taste-frontend（https://github.com/Leonxlnx/taste-skill，成套版式系统 + 检查门，与 frontend-design 二选一）；UI UX Pro Max（https://github.com/nextlevelbuilder/ui-ux-pro-max-skill，MIT；社区高星 UI/UX 设计 skill：内置可检索的 UI 风格、产品类型、配色与字体搭配；`.claude-plugin` 或 `uipro init` 安装；只用免费开源版，Premium 另计（以官网为准）；在剪辑里只借版式 / 配色 / 字体搭配，别把视频当网页排）
- 专属资源：anthropics/skills 示例技能仓（https://github.com/anthropics/skills）；skills.sh 目录页（https://skills.sh/anthropics/skills）
- 文档：https://github.com/anthropics/skills/blob/main/skills/frontend-design/SKILL.md
- 网站：https://github.com/anthropics/skills
- 定位：补充（独立大 SKILL·版式审美参考）

**design-taste-frontend** ○（独立大 SKILL·版式审美参考）
- 武器 id：ai-editing-design-taste-frontend
- aliases：design-taste-frontend、tasteskill、版式审美、版式系统、成套版式、对齐、层级、检查门、反 AI 感
- 干什么：成套公司官网 / 产品 / 店铺落地页的版式打法 + 真实浏览器检查门（要 Node 22+（以官网为准）与 Chrome/Edge/Chromium）；在剪辑里只借它的对齐 / 层级 / 成套版式系统当参考，别把视频当网页排
- 最佳用法：一整套图文卡 / 多屏版式要对齐、要成套层级时，借它的版式系统；检查门只在真做网页时用；定形后去 AI 味清理 → 备选里的 `unslop-ui`（按需取）
- 入口：当次环境里已装才有 `design-taste-frontend` skill（先读它的 SKILL.md）；没装先问用户，`list.mjs --search` 可找
- 成本：免费；要 Node 22+（以官网为准）与 Chrome/Edge/Chromium（需装对应 skill）
- 门槛：要 Node 22+（以官网为准）与 Chrome/Edge/Chromium；免 key、免账号；需装对应 skill（只借版式参考可不跑检查门）
- 何时选：一整套图文卡 / 多屏版式要对齐、要成套层级时
- 不适用：只要轻量审美指引 → frontend-design；要排真实网页 → 《视觉设计》
- 配套 skill：design-taste-frontend（先读它的 SKILL.md；没装先问用户）；在剪辑里只借成套版式系统，检查门只在真做网页时用
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：TasteCode 桌面版（https://tastecode.dev，免费开源的桌面 app）；Claude Code 插件市场（https://github.com/Leonxlnx/taste-skill，`/plugin marketplace add Leonxlnx/taste-skill`）
- 专属资源：examples（https://github.com/Leonxlnx/taste-skill/tree/main/examples，官方实出示例）；CHANGELOG（https://github.com/Leonxlnx/taste-skill/blob/main/CHANGELOG.md）
- 文档：https://github.com/Leonxlnx/taste-skill/blob/main/README.md
- 网站：https://tasteskill.dev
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
- 干什么：AI 配音 / 语音 / 转写——中文口播 / 多语言 / 音色克隆 / 字幕时间戳 / 数字人 / 口型 / 变声 / 实时语音 / 语音转文字（本地 / 云端转写、词级时间戳、说话人分离）
- 什么时候用：要 AI 配音 / 语音 / 语音转文字时
- 入口：读《AI语音》手册 + 武器库 `ai-voice-exp`，查 `list.mjs --weapons "<任务>" --parent ai-voice`
- 门槛：按那本手册各工具的门槛

## 三、预设（只作候选：查到告知用户「有可选预设，要不要用」，用户选了才参考，不直接套用）

> 11 张预设是常见片种的整套可选打法（参考标准流程，不是必须走的固定流程）：按具体项目增删 / 合并 / 调序；**【停】** = 这一步做完停下来给用户看，用户点头再往下（用户说「你定 / 一口气做完」可合并）；工具不写死在卡里，每步按武器表 + 武器配套现查（`list.mjs --weapons "<这一步>" --parent ai-editing`；要写文案 / 脚本、AI 生成画面、AI 配音 / 转写查武器表最后三行的《写作》《AI生成》《AI语音》手册）。

### P01 口播成片

拿一段真人对着镜头说话的原片，理稿、剪气口、配字幕修音，做成可直接发布的成片。

- **适用**：手里已有真人出镜讲话的原片（自己录的 / 别人给的），要剪成带字幕、音画干净的成品口播视频（口播号、单人讲解、访谈单人片段）。
- **骨架（步骤 + 每步交付）**：1 定主题与目标【停】→ 内容简报（主题 / 平台 / 时长）→ 2 听写并分段 → 带时间戳的分段稿 → 3 镜头与包装规划【停】→ 镜头及包装方案 → 4 备素材【停】→ 字幕、音频与素材清单 → 5 定剪辑方案 → 剪辑方案（切点与字幕样式）→ 6 合成出片 → 成片 → 7 打包发布【停】→ 标题简介与导出包。
- **适配规则**：光说话不配图 → 第 3、4 步可并成一步；赶时间只留第 1 步与第 7 步两次确认；磨皮 / 提亮 / 修音 / 改画幅 / 动效字幕按原片底子挑；横改竖在合成步重新构图；只改标题简介 → 只重做第 7 步，重剪从第 5 步起，改口径才回第 1 步。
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
- **注意**：先定情绪曲线：铺垫 → 揭晓 → 落地，节拍层层递进，落地段要跟铺垫明显不同；强镜头别剪碎、别反复盖镜头；配乐和音效按节拍铺，转场都为情绪服务；标了要动的地方必须用真实视频片段，不能拿静图代，成片也不能悄悄降级成静帧；台词字幕卡宁少勿多，AI 生成插入镜头只补缺口；声音管住动态、人声清楚；开工讲明工具与理由（样片还是批量），定了的规格路线不许悄悄换，成片和衍生版分清标注。
- **不适用**：纯口播、教程、访谈讲解（靠信息密度取胜，走 P01 / P02）；没有素材又不想做样片确认的慎用。

### P07 长视频切片

拿讲座、直播、访谈等长视频，拆成多条独立短视频，配字幕文案分平台出片。

- **适用**：已有十几分钟以上的长视频（讲座、直播回放、演讲、访谈），想一次拆出多条能单独发布的短视频分投各平台。
- **骨架（步骤 + 每步交付）**：1 定切条目标【停】→ 切片简报（条数 / 平台 / 标准）→ 2 转写并选段【停】→ 全文转写稿与候选片段榜 → 3 定切点画幅【停】→ 每条入出点与画幅方案 → 4 字幕与包装【停】→ 字幕、音频与包装素材清单 → 5 逐条剪辑 → 每条剪辑方案与钩子位置 → 6 批量合成 → 成片与渲染清单 → 7 整理发布包【停】→ 分平台发布包、文案与排期。
- **适配规则**：已有准确转写稿 → 可省转写；只投一个平台 → 画幅和发布信息只做一套；简单直切 → 剪辑与合成并成一步；不需要排期 → 砍掉发布打包；访谈重观点、课程重干货、直播重高能瞬间；画面不变的纯口播 → 切点可并进选段；转写工具查《AI语音》（`--parent ai-voice`）。
- **注意**：条数按长素材长度估；候选段至少备到目标条数，多备再排序挑；每条要脱离原片也看得懂，切点别落在半句话中间，钩子放进前 2–3 秒；选段别全挤在原内容同一部分，要覆盖不同话题和时刻，整批像一套系列；每条字幕时间按片段新起点重新对齐，整批音量、字幕样式和品牌包装保持一致；按平台逐条核对画幅、分辨率和时长别超限。
- **不适用**：从零策划原创、只做单条精剪，或原片不足 10 分钟拆不出几条（走 P01 / P02）。

### P08 纪实主题混剪

拿现成实拍素材按主题蒙太奇剪成一条短片，配乐加片尾金句收尾。

- **适用**：想做一条不靠旁白、用真实素材并置出情绪或观点的主题短片（蒙太奇、散文电影、年代拼贴）。
- **骨架（步骤 + 每步交付）**：1 定主题基调【停】→ 主题基调简报 → 2 排镜头格子【停】→ 镜头清单 → 3 找素材选片【停】→ 逐镜素材清单 → 4 定剪辑节奏【停】→ 剪辑方案 → 5 合成出片 → 成片 MP4。
- **适配规则**：素材不够 → 去「通用配套 · 素材来源」找现成实拍素材、用 `yt-dlp` 下参考视频；每格备几条候选再筛；旁白默认不加，用户明说要才加；配乐和片尾金句默认保留，用户明说不要才省；超短片可把定调与排镜并一步。
- **注意**：主题一句话、情绪只选一种、时长结构写清；配乐和片尾金句是标配，旁白默认不加；每格写具体名词 + 形容词，配短搜索词，有主角镜头，总时长跟目标对得上；只用真实素材、不生成画面；每格恰好一条不重复用，都记来源；主角镜头停最久、过渡最短，相邻两刀别同主体又同景别，转场种类别太多，每刀有理由，少切多停；成片与计划对得上；片尾金句叠在末镜上、不能落在黑底上，也不占正片时长。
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
- **适配规则**：按语种分三档——纯字幕 / 配音 / 配音 + 口型，只做字幕的语种砍掉配音和口型；口型只给正脸、嘴部清楚的镜头；音频增强、画面裁切、逐镜检测按需开，没屏幕字可跳过；原片结构尽量不动，译文超时先改译文或动镜头、别硬拉；语种多时按优先级分批做；转写 / 配音 / 口型工具查《AI语音》（`--parent ai-voice`）。
- **注意**：转写稿带时间码并核对准——原文听错一句，翻译、字幕、配音全跟着错；品牌名、专有名词、固定说法锁进术语表全片统一，译文先给用户定稿再进配音；不少语言译文比原文长两三成，提前估时长，差超半秒先改译文或调镜头；每语种配音核对发音（人名 / 品牌易读错）和字幕时间点，画面花字、标题另列清单重做；文件名带语言代码，字幕和配音对得上拍，CTA 和法务文案别翻丢，交付包视频 / 字幕 / 标题要成套。
- **不适用**：没有源视频、要从零拍或换语言重做；只要听写文案、不做成片。

### P11 播客切条成片

拿一段现成播客音频或视频，拆成多条字幕短视频、金句卡和整集配图版。

- **适用**：手里已有录好的播客（单人、访谈或圆桌都行），想一次拆出多条能发各平台的短视频，或再配一版整集视频。
- **骨架（步骤 + 每步交付）**：1 定交付清单【停】→ 需求简报（片种 / 平台 / 条数）→ 2 转写挑高光【停】→ 带说话人时间轴的转录稿与金句候选 → 3 定画面打法【停】→ 每条成片的画面形式方案 → 4 备字幕与卡片【停】→ 全套字幕、金句卡与配图清单 → 5 剪辑定稿 → 每条成片的时间线 → 6 合成出片 → 成片视频与渲染结果 → 7 配发布信息【停】→ 各平台标题文案与发布排期。
- **适配规则**：只做短条 → 砍掉整集配图版；素材或预算不够也只保切条；纯音频 → 做字幕卡点、金句卡或声波图；有播客视频优先用原画面；单人播客可简化说话人标注，多人访谈必须分清谁在说；配图配乐按需增减；转写工具查《AI语音》（`--parent ai-voice`）。
- **注意**：原音质是底线——别过度压缩或反复降噪，混音只做音量平衡；每条切片要脱离整集也看得懂，开头三秒内抛钩子，交代节目名和说话人；转写必须带说话人区分和时间戳，金句候选数不少于目标条数；整集版要克制（轻图文 + 章节标记就行，别堆复杂动画），各条风格音量统一；字幕全覆盖、成片按平台规格逐条核对能播；标题文案分平台写并附排期。
- **不适用**：从零写稿、拍摄的原创口播或讲解；没有现成播客素材。

### P12 录屏演示成片

拿现成录屏或脚本化的终端操作，配缩放标注、字幕和净音，剪成演示成片。

- **适用**：手里已有真实录屏，或操作能靠命令脚本复现，要做软件界面演示、安装教学、产品走查短片。
- **骨架（步骤 + 每步交付）**：1 定演示目标【停】→ 创作简报（演示内容 / 平台 / 时长）→ 2 写讲解与时间点【停】→ 带时间码的分段脚本 → 3 规划放大与标注【停】→ 缩放与标注分镜表 → 4 备字幕配音素材【停】→ 素材清单（字幕 / 配音 / 贴片 / 净音）→ 5 剪辑对齐标注 → 剪辑方案 → 6 合成出片 → 成片视频 → 7 配发布信息【停】→ 发布包（成片 / 元数据 / 封面）。
- **适配规则**：真实界面或结果难预料 → 用真录屏；命令行、安装、配置可预演 → 用合成终端动画；有讲解的录屏，脚本步只转写标时间，没讲解再补配音字幕（查《AI语音》`--parent ai-voice`）；短演示可把分镜并进脚本；不对外发布就砍掉配发布信息；演示简单时可省单独备料，字幕贴片直接剪进去；要写讲解脚本查《写作》手册（`--parent writing`）。
- **注意**：裁切放大后界面小字还得看得清；标注、箭头别挡住要讲的按钮，字幕别压关键区；放大推拉少而稳、别全程晃，加载 / 打字停顿这类死时间剪掉或加速，让观众跟得上；键盘声、底噪清干净，人声清楚，字幕时间跟讲解对得上；真录屏先藏好账号、密钥和弹窗；定下的出片方式（真录屏或合成动画）别中途偷换；章节按操作步骤分，标题简介带软件关键词。
- **不适用**：没有录屏素材也没有可复现的操作、只想用动画讲原理，或真人出镜口播为主（走 P02 / P01）。

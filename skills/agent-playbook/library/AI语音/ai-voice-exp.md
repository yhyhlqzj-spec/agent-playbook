---
name: ai-voice-exp
description: 〈AI语音〉的武器库：一、武器表（武器 × 功能：整本一张，行 = 武器，列 = 功能）  二、武器配套（通用配套 + 各工具配套卡）  三、预设（只作候选，不直接套用）
kind: experience
parent: ai-voice
updated: 2026-12-30
---

# AI语音 · 武器库

> 只读本手册自己的武器库（别的作业手册的武器库不读；要别的能力，按武器表里的手册型武器去读那本手册的武器库）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 首选 · ○ 同级可选 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 档位只管**这一列这个功能**：★ = 这一列有明确最优时默认走它（缺了 / 不可用停下说清再定）；○ = 同级可选或分工不同，多个 ○ 并列就在策划阶段把候选连同门槛摆给用户挑（用户授权自主时自己选定，写明选谁、没选谁、为什么），别默认沿用上一次用过的；△ = 换线先问用户。一列最多一个 ★，没有明确最优就不标。
> 读法：按当次需求在「一、武器表」找到对应的「功能」列 → 竖着看这一列能用的武器（格 = 档位 + 该功能下它能干什么 + 门槛短标）→ 到「二、武器配套」读那张武器的卡（干什么 / 最佳用法 / 入口 / 成本 / 门槛 / 何时选 / 不适用 / 配套 skill）→ 动手。横着看一行则能看出一个武器会哪些功能（「工具简介」列一句话说清它是干什么的）。
> **先看门槛**：要 API key / 登录 / 付费就按 `references/现场找工具.md`「遇门槛」停下问用户，不绕过、不默默降级。配套 skill 有分流的按阶段读对应子 SKILL（只读入口不算），升级配件逐项过（合适的装来用，不用或手写写一句为什么）。
> 每一步开工重跑 `list.mjs --weapons "<这一步的任务>" --parent ai-voice`（手册 SOP / 预设的每一步也算一个阶段，每步开工都重跑）；`--weapons` 弱信号 ≠ 没工具——先读主手册，再回本表按列挑。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> **候选并列、不默认谁**：配音 / 转写 / 数字人 / 口型 / 变声 / 实时语音候选按当次需求把对口的**全部**摆给用户挑（各列都是 ○ 同级可选，没有默认主配音）；质量口碑好的往前排、免费离线兜底在后，门槛和大概花费一起写清。表里的平台是参考、不是白名单——当次现场查到更合适的照样用。
> 没内容就写「暂无」，节标题保留（武器表、武器配套、预设三节都别删）。

## 一、武器表（武器 × 功能）

> **武器表**：整本一张——行 = 武器，列 = 功能（按流程顺序：中文口播 / 旁白 → 多语言 / 多语种 → 音色克隆 / 声音克隆 → 字幕时间戳 / 对齐 → 本地转写 / 词级时间戳 → 云端转写 → 数字人 / 口型 → 变声 / 换声 → 实时语音）；第二列 `工具简介`（一句话说清这个武器是干什么的，小白能看懂，尽量短）；末尾一列门槛 / 成本。格 = 档位（★ 首选 / ○ 同级可选 / △ 换线先问用户；一列最多一个 ★，没有明确最优就不标——本手册候选并列，各列皆 ○、不标 ★）+ 这个武器在这一列这个功能下能干的活 + 门槛短标（`key: …` / `待装` / `免 key`），干不了写 `—`；表后每个功能列各写一条 `- 选型（功能列名）：…`，说清「什么情况挑谁」——按档位 + 选型句挑，不另开第二张表。 「配套卡」列 = 每一行指到「二、武器配套」里的同名卡（`**武器名**` 开头）——配套 skill / 升级配件 / 门槛 / 最佳用法都在卡里；**选完武器先读卡再动手**。
> **什么是武器**：三类——真工具（本地命令行 / 库 / 框架 + 云服务〔有官方 API / 控制台就算〕）、独立大 SKILL、手册型武器（《手册名》手册）。本表列的是平台级候选：一家平台一行，同一家覆盖多个功能都填在同一行、不重复开行；平台下的具体模型名、接口名、参数按当次官方文档 / 配套 skill 现查，本表只写到平台级能力。不是武器：素材站 / 参考站 / 组件站（→「二、武器配套 · 通用配套」）、换平台 / 换工具栈备选（→「备选」）、配套 skill（挂在宿主卡里，不单独占行）。
> **不设上限**：能干这个功能的平台都填上；换平台 / 换工具栈的整套备选不进武器表（写进「备选」）；武器表格子里的 △ 是档位——换线先问用户。
> **易变信息写「以官网为准」**：版本号、价格、额度、时长 / 数量上限、外部计数（支持多少语种 / 音色 / 模型等）、带日期的失效说明这类会变的信息不写死数字或日期；确需提及时写「以官网为准」，查不到 / 可能变就不编。

**功能 × 武器矩阵（整本一张：23 行 × 12 列；行 = 武器，列 = 功能）**

| 工具 | 工具简介 | 中文口播 / 旁白 | 多语言 / 多语种 | 音色克隆 / 声音克隆 | 字幕时间戳 / 对齐 | 本地转写 / 词级时间戳 | 云端转写 | 数字人 / 口型 | 变声 / 换声 | 实时语音 | 门槛 / 成本 | 配套卡 |
|---|---|---|---|---|---|---|---|---|---|---|---|---|
| MOSS TTS | 云配音：中文口播自然、音色克隆 / 设计强 | ○ 中文口播自然 | — | ○ 克隆 / 音色设计（要已有 voice_id） | — | — | — | — | — | — | 新用户注册送试用积分；正式要 key + 充值（以官网为准） | → 卡 |
| 豆包 / 即梦 TTS | 云配音：中文自然、音色多 | ○ 中文自然、音色多 | ○ 多语种 / 中文方言（以官网为准） | ○ 即梦站内可克隆音色；豆包有声音复刻 | ○ 豆包带字符级时间戳；即梦按接口核 | — | — | — | — | — | 新用户开通后有免费试用额度；要 key + 账号（以官网为准） | → 卡：dreamina-canvas-cli |
| Fish Audio | 云配音：音色克隆强、表达力好 | ○ 音色克隆强、表达力好 | ○ 多语言 | ○ 两种克隆：一次性传参考音频 / 先建持久音色模型 | — | — | — | — | — | — | 要 key + 按量；免费套餐个人非商用（以官网为准） | → 卡 |
| ElevenLabs | 云配音：多语言、音色库丰富、表达力强 | ○ 多语言、音色库丰富、表达力强 | ○ 多语言强 | ○ 官方已有克隆音色可用（克隆创建走官网） | ○ 可带词级时间戳（个别型号不支持，按官网核） | — | — | — | ○ 变声器 Voice Changer / 人声分离 Voice Isolator（以官网为准） | ○ 一次性实时语音响应（ElevenLabs Realtime） | 要 key + 多数付费（免费档不含克隆，以官网为准） | → 卡：elevenlabs/skills |
| 阿里云百炼（DashScope） | 云 TTS + 云端转写：Qwen3-TTS / CosyVoice 与语音识别 | ○ 云 TTS：Qwen3-TTS / CosyVoice，中文、音色复刻 / 设计（key: DASHSCOPE_API_KEY） | — | — | — | — | ○ 中英 / 多语种识别、词级时间戳、说话人分离、热词（key: DASHSCOPE_API_KEY；长音频须公网 URL，短音频可本地，以官网为准） | — | — | — | 有免费额度；要 key：DASHSCOPE_API_KEY + 按量（以官网为准） | → 卡：bailian-docs-llm-wiki |
| MiniMax Speech（海螺 AI 语音） | 云配音：中文自然、情感标签与音色复刻 | ○ 中文自然、情感标签、音色设计 / 快速复刻 | — | — | — | — | — | — | — | — | 要 key + 账号 + 充值；免费额度以官网为准 | → 卡 |
| 本地 Piper | 本地离线 TTS：免费、稳定、偏机械 | ○ 离线稳定、偏机械（待装） | ○ 多语种靠换音色模型（默认音色以官网为准；待装） | — | — | — | — | — | — | — | 免费开源（引擎 GPL-3.0-or-later，音色逐个看）；免 key；待装 | → 卡 |
| Google Gemini | Google Gemini 的 TTS：多语言、多说话人对话 / 风格控制 | — | ○ 多语言（含中文，语种以官网为准）；多说话人对话 / 风格控制（key: GEMINI_API_KEY） | — | — | — | — | — | — | — | API 按量；要 key：GEMINI_API_KEY / GOOGLE_API_KEY | → 卡 |
| Cartesia | 多语种 TTS：选音色、调语速，适合旁白 | — | ○ 多语种，可选音色、调语速（key: CARTESIA_API_KEY） | ○ 即时克隆 / 专业克隆（要付费档位，以官网为准） | — | — | — | — | — | — | API 按量；要 key：CARTESIA_API_KEY | → 卡 |
| Inworld | 表现力旁白 TTS，带词级时间戳 | — | ○ 多语种（key: INWORLD_API_KEY） | ○ 即时克隆（全计划）/ 专业克隆（beta），以官网为准 | ○ 带词级时间戳 / 对齐元数据（key: INWORLD_API_KEY） | — | — | — | — | — | API 按量；要 key：INWORLD_API_KEY | → 卡：inworld-ai/claude-code-plugin |
| VoxCPM | 开源 TTS：多语种、音色设计、逼真克隆 | — | ○ 多语种、音色设计、声音克隆（免 key；待装） | — | — | — | — | — | — | — | 免费开源（Apache-2.0）；免 key；待装 | → 卡 |
| IndexTTS | 开源 TTS：中文零样本克隆、工业级可控 | — | — | ○ 中文零样本克隆、情感 / 时长控制（免 key；待装） | — | — | — | — | — | — | 免费开源（bilibili 自定义许可）；免 key；待装 | → 卡 |
| VoiceStudio | 本地开源语音工作室：克隆、设计音色、配音、听写、转写 | — | — | ○ 本地音色克隆 / 音色设计、配音、听写、转写、有声书（免 key；待装） | — | — | — | — | — | — | 免费本地（AGPL-3.0）；免 key；待装 | → 卡 |
| Azure Speech | 微软语音：神经音色旁白、流式转写、云端语音转文字 | ○ 神经音色旁白（讲解 / 创始人口吻，支持 SSML）（key: AZURE_SPEECH_KEY） | — | — | — | — | ○ 词级时间戳、多语种自动识别、说话人分离；快速转写可选 MAI 系列（key: AZURE_SPEECH_KEY） | — | — | ○ 流式转写（Speech SDK；MAI-Transcribe-2-Streaming 需 Foundry 部署，公有预览）（key: AZURE_SPEECH_KEY / MAI 凭据） | API 按量；要 key：AZURE_SPEECH_KEY + AZURE_SPEECH_REGION；有 F0 免费层（以官网为准） | → 卡：azure-speech-to-text 等 3 个 |
| faster-whisper / WhisperX | 本地把语音转成文字 | — | — | — | — | ○ 本地转写 / 词级时间戳 / 强制对齐（免 key；待装） | — | — | — | — | 免费本地（pip 依赖 + 模型权重） | → 卡 |
| whisper.cpp | 本地离线转写：C/C++ 版 Whisper，免 Python、跨平台 | — | — | — | — | ○ C/C++ 版 Whisper：本地转写 / 词级时间戳，CLI + server，CPU / GPU / Apple Silicon（免 key；待装） | — | — | — | — | 免费开源（MIT）；免 key；待装 | → 卡 |
| FunASR / SenseVoice | 中文优先的本地开源 ASR：带标点、时间戳与说话人分离 | — | — | — | — | ○ 中文优先转写：Paraformer 词级时间戳 / VAD / 标点 / 说话人分离；SenseVoice 中粤英日韩 + 情绪（免 key；待装） | — | — | — | — | 免费开源（MIT）；免 key；待装 | → 卡 |
| Mistral | Mistral 的语音转文字 | — | — | — | — | — | ○ Voxtral 转写：分段 / 说话人分离（显式开 diarize）/ 上下文偏置（key: MISTRAL_API_KEY） | — | — | — | API 按量；要 key：MISTRAL_API_KEY | → 卡 |
| Deepgram | 云端转写：批量与实时 ASR | — | — | — | — | — | ○ 批量 + 实时流式转写：词级时间戳、说话人分离、关键词提示、多语种（key: DEEPGRAM_API_KEY） | — | — | — | API 按量；要 key：DEEPGRAM_API_KEY | → 卡 |
| AssemblyAI | 云端转写：预录与实时 ASR | — | — | — | — | — | ○ 预录 + 实时转写：词级时间戳、说话人分离、关键词提示、多语种（key: ASSEMBLYAI_API_KEY） | — | — | — | API 按量；要 key：ASSEMBLYAI_API_KEY | → 卡 |
| HeyGen | 数字人讲解 + 原生配音 + 变声 | ○ 原生配音（目录音色 / 克隆音色，可带时间戳）（key: HEYGEN_API_KEY） | — | — | ○ 可带时间戳 | — | — | ○ 数字人讲解：需已有数字人形象 + 脚本或音频驱动 | ○ 语音转语音变声（Voice Mirroring）/ 去背景噪（要已有 instant voice） | — | API 按量预充值（无免费额度）；要 key：HEYGEN_API_KEY | → 卡：heygen-com/skills |
| Kling（可灵） | 照片数字人、口型同步、中英文旁白 | ○ 官方中 / 英文旁白（预设音色或先建自定义 voice_id）（key: KLING_API_KEY） | — | ○ 自定义音色（走音色管理建 voice_id，以官网为准） | — | — | — | ○ 照片 + 音频驱动数字人；现有口播视频对口型 / 配音对齐；唇形同步，多人先选脸 | — | — | API 按量；要 key：KLING_API_KEY | → 卡 |
| xAI Grok | 实时语音：Grok Voice 实时语音对话 + 独立 TTS / STT 接口 | — | ○ 独立 TTS 接口（语种 / 音色以官网为准）（key: XAI_API_KEY） | — | — | — | ○ 独立 STT 接口（以官网为准）（key: XAI_API_KEY） | — | — | ○ 实时语音对话（Speech to Speech，/v1/realtime）（key: XAI_API_KEY） | API 按量；要 key：XAI_API_KEY | → 卡 |

- 选型（中文口播 / 旁白）：没有默认主配音——按当次需求（音色气质、要不要克隆 / 设计、要不要时间戳、预算与能否配 key）把对口的全摆给用户挑：要中文自然 + 音色克隆 / 设计 → MOSS TTS、豆包 / 即梦 TTS、阿里云百炼（DashScope，Qwen3-TTS / CosyVoice）、MiniMax Speech（海螺 AI 语音）；要音色克隆 + 表达力 → Fish Audio；多语言 / 英文旁白 → ElevenLabs；已有 Azure 账号、要神经音色旁白 → Azure Speech；已有 HeyGen / Kling 账号、要数字人口播或对口型顺带出旁白 → 同一家；免费离线兜底 → 本地 Piper。全列同级 ○，不默认谁。
- 选型（多语言 / 多语种）：要多语言 / 英文、音色库丰富、表达力强 → ElevenLabs；多语言 + 多说话人对话 / 风格控制 → Google Gemini；多语种旁白、选音色调语速 → Cartesia；要多语种 + 词级时间戳 → Inworld；已有 Fish Audio 账号顺带做多语言 → Fish Audio；要语种 / 中文方言覆盖 → 豆包 / 即梦 TTS；要开源可自部署的多语种 / 音色设计 / 克隆 → VoxCPM；要免费本地多语种 → 本地 Piper（换音色模型）；已有 xAI 账号、要独立 TTS 接口 → xAI Grok（语种以官网为准）。同级 ○，按账号和门槛挑。
- 选型（音色克隆 / 声音克隆）：要中文口播自然 + 克隆 / 设计 → MOSS TTS；要站内克隆 / 声音复刻、中文自然 → 豆包 / 即梦 TTS；要克隆强、表达力好 → Fish Audio（可一次性传参考音频或先建持久音色模型）；要丰富音色库与官方克隆音色 → ElevenLabs；要开源可自部署的中文零样本克隆 → IndexTTS；要音频不出本机的本地克隆 / 音色设计 → VoiceStudio；要即时克隆 / 专业克隆 → Inworld（即时克隆全计划 / 专业克隆 beta）、Cartesia、Kling（自定义音色，以官网为准）。克隆前看清各家怎么建音色、要不要已有 voice_id（以官网为准）；连门槛一起摆给用户挑。
- 选型（字幕时间戳 / 对齐）：要带时间戳 → 豆包 / 即梦 TTS（豆包字符级、即梦按接口核）、ElevenLabs（词级，个别型号不支持，按官网核）、Inworld（词级时间戳 / 对齐元数据）、HeyGen（可带时间戳）；其余家不带或按接口核，要字幕轴 → 看本手册「本地转写 / 词级时间戳」「云端转写」两列（另起阶段时重跑 `list.mjs --weapons "<转写任务>" --parent ai-voice`）。
- 选型（本地转写 / 词级时间戳）：没有现成字幕轴 / 要词级时间戳或强制对齐 → faster-whisper / WhisperX（本地开源免费，要装依赖 / 下模型；强制对齐用 WhisperX 本体 `whisperx.align`，无需 HF_TOKEN；说话人分离要 whisperx + HF_TOKEN，以 WhisperX / pyannote 官网为准）；不想装 Python 环境、要跨平台单文件 / 嵌入 → whisper.cpp；以中文为主 / 要粤语 / 要标点或说话人分离 → FunASR / SenseVoice；配音自带准确 transcript 时直接用、不重跑。全列同级 ○，按环境与门槛挑。
- 选型（云端转写）：不想装本地依赖、要多语种 / 说话人分离 → Azure Speech（词级时间戳、多语种自动识别、说话人分离；快速转写可选 MAI 系列）；中英 / 多语种识别、要词级时间戳做字幕对齐 → 阿里云百炼（DashScope）（长音频异步要公网 URL / OSS，短音频可本地，以官网为准）；要分段 / 说话人 / 上下文偏置（术语表）→ Mistral（Voxtral；说话人分离要显式开 diarize，以官网为准）；要国际主流 ASR 或实时流式 → Deepgram、AssemblyAI（词级时间戳、说话人分离、关键词提示）；已有 xAI 账号、要独立 STT 接口 → xAI Grok。都要 key + 按量（以官网为准），同级 ○，按账号和门槛摆给用户挑。
- 选型（数字人 / 口型）：已有 HeyGen 数字人形象、要数字人讲解 → HeyGen（脚本或音频驱动）；要照片 + 音频驱动数字人、或给现有口播视频对口型 / 配音对齐（唇形同步，多人先选脸）→ Kling（可灵）。两家都要 key + 按量（以官网为准），连门槛一起摆给用户挑。
- 选型（变声 / 换声）：要语音转语音变声 / 去背景噪 → HeyGen（Voice Mirroring，需已有可用 instant voice，Professional clone 暂不支持 API，以官网为准）、ElevenLabs（Voice Changer / Voice Isolator，以官网为准）；没有可用账号 / instant voice 就没对口平台——停下问用户，不硬凑。
- 选型（实时语音）：要实时语音对话（Speech to Speech）→ xAI Grok（Grok Voice，/v1/realtime）；要一次性实时语音响应 → ElevenLabs（ElevenLabs Realtime）；要流式转写 → Azure Speech（Speech SDK；MAI-Transcribe-2-Streaming 需 Foundry 部署，公有预览，以官网为准）。按账号和门槛摆给用户挑。

**备选（不进武器表，按需取）**

- OpenAI TTS（原中文口播 / 多语言候选；云配音：通用旁白 / 英文配音兜底）→ 降备选：/v1/audio/speech 的语音模型已列入弃用、替代型号只能走 Realtime API（以官网为准）；入口 OpenAI 平台 API / 文档（https://developers.openai.com/api/docs/guides/text-to-speech），无配套 skill。
- 换平台 / 换工具栈备选（不是武器；要用户点头才换，不进武器表）：当次环境里已装的配音 / 数字人 skill、MCP、CLI 或现场查到的其他 TTS / 数字人平台——先 `list.mjs --search` 扫已装、问用户用不用，按它自己的文档走。
- 素材站 / 资源 / 参考站 / 组件站 / 检查器 → 见「二、武器配套 · 1）通用配套（多工具共用）」。

## 二、武器配套

> 武器配套 = 通用配套（多工具共用）+ 各工具配套（一工具一卡）。行名与「一、武器表」一字不差。
> **门槛**：写清免费路线能做到什么程度、哪些功能要 API key / 登录账号 / 付费、付费 / 登录后多什么、大概花多少（查不到写「以官网为准」）；没门槛写「无」。遇门槛不绕过、不默默降级，停下问用户（口径见 `references/现场找工具.md`「遇门槛」）。

**1）通用配套（多工具共用）**

暂无。

**各工具配套（一工具一卡）**

**MOSS TTS** ○（配音候选：中文口播自然、音色克隆 / 设计强）
- 武器 id：moss
- aliases：MOSS、MOSS TTS、moss-tts、mosi、mosi.cn、音色克隆、声音克隆、音色设计、语音合成、AI 配音、口播配音、旁白配音
- 干什么：云配音：中文口播自然，支持音色克隆 / 音色设计、停顿、拼音 / IPA 指定读音、多人配音——具体型号与能力以官网为准
- 最佳用法：音色先注册（或经音色设计生成）再用 voice_id 合成（不接受内联参考音频）；整篇一段 text 一次出；要控时长按官网选支持的型号；不带字幕时间戳——要字幕轴另配转写
- 入口：platform.moss.cn（控制台 / 文档）；API 基址以官网为准
- 成本：按字符计费；新用户注册送试用积分（数量 / 有效期以官网为准）；价格以官网 / 控制台为准
- 门槛：免费路线 = 新用户注册送试用积分（数量 / 有效期以官网为准），没有免费离线路线；正式用要 **API key**（platform.moss.cn 注册 / 控制台获取，环境变量名按当次接入定）+ 登录账号 + 充值；付费后多的是合成 / 音色设计 / 多人配音 / 转写。遇到要 key / 充值停下问用户，不绕过、不默默降级。
- 何时选：AI 配音候选之一（要中文口播、音色克隆 / 设计，或用户点名 MOSS 时）；和豆包 / 即梦、Fish Audio、ElevenLabs、MiniMax Speech、阿里云百炼等候选一起摆给用户挑，不默认。
- 不适用：要免费离线 / 免密钥 → 本地 Piper；要字幕时间戳 → 豆包 / 即梦 TTS、ElevenLabs、Inworld、HeyGen 等带时间戳的候选（或另配转写）
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：开源模型的本地 ComfyUI 节点（不配套云 API；不用 ComfyUI 就跳过）——CloudRipple/MOSS-TTS-ComfyUI（MOSS-TTS 开源模型的 ComfyUI 节点包，OpenMOSS 官方 PR 认可、成员维护，https://github.com/CloudRipple/MOSS-TTS-ComfyUI）；richservo/comfyui-moss-tts（开源模型 ComfyUI 节点：TTS / 零样本克隆 / 音色设计 / 多说话人，https://github.com/richservo/comfyui-moss-tts）；Saganaki22/Moss_TTS-ComfyUI（MOSS-TTS Local-Transformer 的 ComfyUI 节点，https://github.com/Saganaki22/Moss_TTS-ComfyUI）；eehrich 的 MOSS-TTS ComfyUI 节点包（ComfyUI Registry，https://comfy.icu/extension/eehrich__ComfyUI-MOSS-TTS-1.5）
- 专属资源：OpenMOSS/MOSS-TTS 开源模型家族（Apache-2.0，含 MOSS-TTS / TTSD / SoundEffect / VoiceGenerator 文档，https://github.com/OpenMOSS/MOSS-TTS）；OpenMOSS/MOSS-TTS-Nano（小参数多语种 CPU 实时 TTS + 克隆，https://github.com/OpenMOSS/MOSS-TTS-Nano）；OpenMOSS/MOSS-TTSD（长文本多说话人对话合成 + 零样本克隆，https://github.com/OpenMOSS/MOSS-TTSD）；runcomfy MOSS-TTS 工作流（ComfyUI 零样本克隆 / 音色设计 / 对话合成教程，https://www.runcomfy.com/zh-CN/comfyui-workflows/comfyui-moss-tts-workflow-zero-shot-voice-cloning-speech）
- 文档：https://platform.moss.cn/docs
- 网站：https://platform.moss.cn
- 定位：补充（配音候选）

**豆包 / 即梦 TTS** ○（配音候选：中文自然、音色多）
- 武器 id：tts
- aliases：豆包 TTS、豆包、即梦、即梦 TTS、AI 配音、语音合成、中文配音、口播配音、旁白配音
- 干什么：云配音：中文自然、音色多；支持声音复刻 / 音色克隆、多语种与情感标签；豆包带字符级时间戳，即梦按接口核（型号 / 语种数以官网为准）
- 最佳用法：要云配音 → 走 API 选火山引擎豆包语音（即梦侧能力以官网 / 控制台为准）；选能同时吐时间标记 / transcript 的；整篇一段 text 一次出；选定写进交付说明（或上游流程的脚本产物）
- 入口：火山引擎豆包语音官方文档 / 控制台（docs.volcengine.com 豆包语音）；即梦侧能力与入口以官网 / 控制台为准
- 成本：云 TTS 按量计费 / 额度（以官网 / 控制台为准）
- 门槛：免费路线 = 新用户开通后有免费试用额度（字符数 / 有效期以官网为准）；要 **API key + 登录账号**（火山引擎 / 豆包语音控制台）；付费 / 充值后多的是更高并发、更多音色与用量；价格以官网 / 控制台为准。撞门槛停下问用户。
- 何时选：AI 配音候选之一（要中文自然、音色多，或豆包带字符级时间戳）——和其他候选一起摆给用户挑，不默认。
- 不适用：要免费离线 → 本地 Piper；要强多语言 / 英文 → ElevenLabs、Google Gemini 等
- 配套 skill：`dreamina-canvas-cli`（即梦画布，含智能配音 / 音乐生成；当次环境已装才有）；豆包 TTS 无官方 SKILL
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：第三方示例按需装——qkunio/doubao-tts-examples（火山引擎豆包 TTS 示例，覆盖多种音色，https://github.com/qkunio/doubao-tts-examples）；lxy2109/doubao-tts-mcp（把火山引擎 TTS 封装成 MCP 工具；较久未更新，慎用，https://github.com/lxy2109/doubao-tts-mcp）；zuoxiang20/openclaw-doubao-tts（第三方豆包 TTS 接入示例与计费说明，https://github.com/zuoxiang20/openclaw-doubao-tts）
- 专属资源：火山引擎豆包语音文档（计费 / 声音复刻 / 快速入门官方文档，https://docs.volcengine.com/docs/doubao-voice/billing-overview）；BytePlus LAS 声音克隆合成（字节海外云的声音克隆合成算子文档：Voice Design / Controlled Cloning，https://docs.byteplus.com/zh-CN/docs/Byteplus_LAS/voice-cloning-synthesis）；SmartSub 豆包语音指南（社区整理的门槛 / 计费要点，https://github.com/buxuku/SmartSub，docs 里 guides/tts/volcengine.md）
- 文档：https://docs.volcengine.com/docs/doubao-voice/billing-overview
- 网站：https://docs.volcengine.com/docs/doubao-voice（豆包语音）；即梦为同源上线应用（以官网为准）
- 定位：补充（配音候选）

**Fish Audio** ○（配音候选：音色克隆强、表达力好、多语言）
- 武器 id：fish-audio
- aliases：Fish Audio、fish-audio、fish_audio_tts、fish.audio、fish audio tts、音色克隆、声音克隆、参考音频、表达力、多语言配音
- 干什么：云配音：音色克隆强、表达力好、多语言；两种克隆：一次性传参考音频（references）或先建持久音色模型（reference_id）；以官网为准
- 最佳用法：要音色克隆 / 表达力强的旁白时考虑；先在 fish.audio playground 建 / 选音色模型，用它的 id 克隆；也可 one-shot 每次请求现传参考音频（references）；整篇一段 text 一次出；不带时间戳——要字幕轴另配转写
- 入口：fish.audio 官网 / API / 文档（https://docs.fish.audio）
- 成本：按 UTF-8 字节计费（单价以官网为准）
- 门槛：免费路线 = 免费套餐（每月送 credits、公开音色槽，个人非商用；额度以官网为准）；正式用要 **API key**（fish.audio 注册 / 充值）+ 按量付费（另有免费模型，公平使用，以官网为准）；付费后多的是克隆 / 多语言 / 更大量；价格以官网为准。撞门槛停下问用户。
- 何时选：AI 配音候选之一（要音色克隆、表达力好、多语言）——和其他候选一起摆给用户挑，不默认。
- 不适用：要免费离线 → 本地 Piper；要字符级 / 词级时间戳 → 带时间戳的候选（或另配转写）
- 配套 skill：—（社区有 OpenMontage 的 Fish Audio TTS SKILL，非官方，见升级配件）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方 SDK / 接入为主，按需装——fishaudio/fish-audio-python（官方 Python SDK，https://github.com/fishaudio/fish-audio-python）；fishaudio/fish-audio-hermes（官方 Hermes agent 语音接入，https://github.com/fishaudio/fish-audio-hermes）；Saganaki22/ComfyUI-FishAudioS2（Fish Audio 的 ComfyUI 节点：克隆 / 多说话人 / TTS，https://github.com/Saganaki22/ComfyUI-FishAudioS2）；OpenMontage 的 fish-audio-tts SKILL（社区 Agent Skill：Fish Audio TTS 用法与计费说明，https://raw.githubusercontent.com/OpenMontageInc/OpenMontage/main/.agents/skills/fish-audio-tts/SKILL.md）
- 专属资源：fishaudio/fish-speech（开源 TTS 模型家族，https://github.com/fishaudio/fish-speech）；fishaudio/Bert-VITS2（Fish 维护的 VITS2 多语种语音骨干，https://github.com/fishaudio/Bert-VITS2）；fishaudio/fish-realtime（开源 S2S 实时语音模型，https://github.com/fishaudio/fish-realtime）；christos-antono/NPCTalk（基于 Fish Audio 的 NPC 语音 skills + 自托管语音服务，https://github.com/christos-antono/NPCTalk）
- 文档：https://docs.fish.audio
- 网站：https://fish.audio
- 定位：补充（配音候选）

**ElevenLabs** ○（配音候选：多语言、音色库丰富、表达力强）
- 武器 id：elevenlabs
- aliases：ElevenLabs、Eleven Labs、elevenlabs_tts、多语言配音、音色库、表达力、声音克隆、英文配音
- 干什么：云配音：多语言 / 音色库丰富 / 表达力强、音色克隆（官方已有克隆音色可用，克隆创建走官网）；另有变声器（Voice Changer）、人声分离（Voice Isolator）；也可做一次性实时语音响应（ElevenLabs Realtime）
- 最佳用法：多语言或英文配音、要丰富音色库时考虑；有 fal 账号可走 fal 通道（fal 通道不支持克隆 / 私有音色）；整篇一段 text 一次出；可带词级时间戳（个别型号不支持，按官网核），缺了另配转写；要变声 / 去人声背景用 Voice Changer / Voice Isolator
- 入口：ElevenLabs 官网 / API / 文档；经 fal 的通道（fal 账号）
- 成本：按量 / 订阅计费，以官网为准（多数要付费）
- 门槛：免费路线 = Free 套餐有月度积分，但不含声音克隆；克隆 / 商用 / 更高额度要订阅对应档位（以官网为准）；正式用要 **API key / 账号 +（订阅或按量）付费**；价格以官网为准。撞门槛停下问用户。
- 何时选：AI 配音候选之一（要多语言 / 英文 / 丰富音色库，或要 ElevenLabs Realtime 实时语音响应）——和其他候选一起摆给用户挑，不默认。
- 不适用：要免费离线 → 本地 Piper；要中文口播自然 / 音色设计 → MOSS TTS、豆包 / 即梦 TTS 等
- 配套 skill：`elevenlabs/skills`（官方 Agent Skills 集合，MIT；`npx skills add elevenlabs/skills`）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方配套按需装——elevenlabs/ui（官方 shadcn 组件库 + 注册表：语音 UI 组件，https://github.com/elevenlabs/ui）；elevenlabs/elevenlabs-python（官方 Python SDK，https://github.com/elevenlabs/elevenlabs-python）；elevenlabs/cli（官方 CLI，https://github.com/elevenlabs/cli）；elevenlabs/examples（官方示例集合，https://github.com/elevenlabs/examples）
- 专属资源：elevenlabs/elevenlabs-js（官方 JS/Node SDK，https://github.com/elevenlabs/elevenlabs-js）；elevenlabs/packages（Agents SDK for TypeScript，https://github.com/elevenlabs/packages）
- 文档：https://elevenlabs.io/docs
- 网站：https://elevenlabs.io
- 定位：补充（配音候选）

**阿里云百炼（DashScope）** ○（中文口播 / 云端转写候选）
- 武器 id：aliyun-bailian
- aliases：阿里云百炼、百炼、百炼 TTS、DashScope、DashScope ASR、DashScope TTS、阿里云语音、Qwen3-TTS、Qwen TTS、通义 TTS、千问 TTS、CosyVoice、音色复刻、声音复刻、云端转写、中英转写
- 干什么：阿里云百炼（Model Studio / DashScope）平台：云 TTS（Qwen3-TTS 与 CosyVoice 系列：中文 / 多语种、音色复刻 / 音色设计、实时合成，型号以官网为准；另有 Apache-2.0 开源模型可自部署）+ 云端语音转文字（中英 / 多语种识别、词级时间戳、说话人分离、热词；模型 paraformer-v2 / fun-asr / qwen3-asr-flash-filetrans 等，以官网为准）
- 最佳用法：TTS：走阿里云百炼（Model Studio）API；要克隆先建复刻音色（返回 voice name，target_model 与合成 model 要一致，以官网为准）；整篇一段 text 一次出；不带时间戳——要字幕轴另配转写。ASR：中英口播字幕对齐、不想本地装依赖时；要词级时间戳选支持词级时间戳的模型并开启词级输出（Qwen3-ASR-Flash 同步接口不返回时间戳，以官网为准）
- 入口：阿里云百炼（Model Studio）控制台 / DashScope API（https://bailian.console.aliyun.com）；开源自部署：QwenLM/Qwen3-TTS、QwenAudio/CosyVoice
- 成本：按字符计费（TTS，以官网为准）；声音复刻 / 音色设计按音色计费；ASR 按量计费（以官网为准）
- 门槛：免费路线 = 有免费额度（新用户限时免费额度；Paraformer 系列每月发放免费时长；TTS 新开通有免费字符额度；以官网为准）；正式用要 **API key：DASHSCOPE_API_KEY**（阿里云账号，渠道：阿里云百炼 / DashScope）+ 按量付费；开源自部署免 key（要装环境、下权重，先问用户）；音频输入：长音频异步转写须公网 URL 或 OSS 预签名 URL，短音频（Qwen3-ASR-Flash 等）可用 Base64 / 本地文件（以官网为准）；价格以官网为准。撞门槛停下问用户，不绕过、不默默降级。
- 何时选：中文口播 / 配音候选之一（要阿里云生态、中文 + 音色复刻 / 设计），或中英字幕对齐、要云端转写时——和其他候选一起摆给用户挑，不默认。
- 不适用：要免费离线且不想装环境 → 本地 Piper / faster-whisper 等；长音频不想到公网 / OSS → 本地 faster-whisper / WhisperX；要 TTS 带字幕时间戳 → 带时间戳的候选
- 配套 skill：`bailian-docs-llm-wiki`（modelstudioai/skills 官方百炼文档 skill：查模型 / 价格 / 限流 / 语音 API）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方 SDK / 示例为主，按需装——dashscope Python SDK（官方 SDK，https://github.com/dashscope/dashscope-sdk-python）；alibabacloud-bailian-speech-demo（官方语音 SDK 示例仓库，https://github.com/aliyun/alibabacloud-bailian-speech-demo）；modelstudioai/skills（百炼官方 Agent Skills 合集，含 bailian-docs-llm-wiki，https://github.com/modelstudioai/skills）
- 专属资源：FunASR（Paraformer / Fun-ASR 的开源同源实现，可本地跑，https://github.com/modelscope/FunASR）；FunClip（FunASR 驱动的视频转写 + 字幕生成 + 剪辑工具，https://github.com/modelscope/FunClip）；百炼模型调用价格页（查各模型免费额度与单价，https://help.aliyun.com/zh/model-studio/model-pricing）；ComfyUI-Qwen-TTS 等社区节点（第三方，以社区为准）
- 文档：https://help.aliyun.com/zh/model-studio/voice-cloning-and-voice-design ; https://help.aliyun.com/zh/model-studio/qwen-asr-api-reference ; https://help.aliyun.com/zh/model-studio/fun-asr-recorded-speech-recognition-http-api ; https://help.aliyun.com/zh/model-studio/paraformer-recorded-speech-recognition-python-sdk
- 网站：https://bailian.console.aliyun.com
- 定位：补充（中文口播 / 云端转写候选）

**MiniMax Speech（海螺 AI 语音）** ○（配音候选：中文自然、情感标签、音色复刻）
- 武器 id：minimax-speech
- aliases：MiniMax、MiniMax Speech、海螺 AI、海螺语音、MiniMax TTS、语音合成、音色复刻、情感标签
- 干什么：云配音：中文 / 多语种 TTS，支持音色设计、快速复刻、原生情感标签——型号与能力以官网为准
- 最佳用法：云 API 按字符计费；要复刻先建音色拿 voice_id（音色长期不用会被清理，以官网为准）；整篇一段 text 一次出；不带字幕时间戳——要字幕轴另配转写
- 入口：platform.minimaxi.com（国内）/ platform.minimax.io（海外）API 与控制台
- 成本：按字符计费（分档以官网为准）；音色设计 / 复刻按音色计费
- 门槛：要 API key + 账号 + 充值；免费额度以官网为准；撞门槛停下问用户
- 何时选：中文口播 / 配音候选之一（要中文自然、情感控制、音色复刻）——和其他候选一起摆给用户挑，不默认
- 不适用：要免费离线 → 本地 Piper；要字幕时间戳 → 带时间戳的候选（或另配转写）
- 配套 skill：—
- 专属资源：第三方渠道：阿里云百炼 / PPIO / Replicate 均可调（以官网为准）
- 文档：https://platform.minimaxi.com/docs/pricing/overview
- 网站：https://platform.minimaxi.com
- 定位：补充（中文口播候选）

**本地 Piper** ○（配音候选：免费离线兜底，偏机械）
- 武器 id：piper
- aliases：本地 Piper、Piper、piper_tts、本地 TTS、离线配音、免费配音、免 key 配音、离线旁白
- 干什么：本地离线 TTS：免费、稳定；偏机械，不能克隆；多语种靠换音色模型（默认音色以官网 / CLI 为准）
- 最佳用法：免费零密钥兜底 / 离线场景；先装好 `piper` 命令行（pip install piper-tts）与语音模型；整篇一段 text 一次出；另自带 HTTP server（以官网为准）；不带时间戳，要字幕轴另配转写
- 入口：OHF-Voice/piper1-gpl（pip install piper-tts）；原 rhasspy/piper 已归档
- 成本：免费开源（引擎 GPL-3.0-or-later；音色许可逐个看，商用前核对，以官网为准）
- 门槛：免 key；待装：`piper` 命令行（pip install piper-tts）与语音模型（音色许可逐个看，商用前核对，以官网为准）；装环境先问用户
- 何时选：没预算 / 不能配 key / 要离线时兜底；声音机械，对音色有要求就把别的候选一起摆上——不默认。
- 不适用：对音色 / 表达力有要求、要音色克隆 → 云配音候选
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：社区工具按需装——rsxdalv/TTS-WebUI（支持 Piper 的本地 TTS WebUI，https://github.com/rsxdalv/TTS-WebUI）；thewh1teagle/piper-rs（Rust 版 Piper TTS 绑定，https://github.com/thewh1teagle/piper-rs）；matatonic/openedai-speech（OpenAI 兼容 TTS 服务器，支持 Piper；较久未更新，慎用，https://github.com/matatonic/openedai-speech）；DrewThomasson/ebook2audiobookpiper-tts（用 Piper 把电子书转有声书，https://github.com/DrewThomasson/ebook2audiobookpiper-tts）
- 专属资源：rhasspy/piper-voices（Piper 音色模型库，每个音色带 MODEL_CARD 许可，https://github.com/rhasspy/piper-voices）；Home Assistant Piper add-on（Home Assistant 官方 Piper 附加组件，https://github.com/home-assistant/addons/blob/master/piper/README.md）
- 文档：OHF-Voice/piper1-gpl 仓库 README 与 LICENSING.md / COMMERCIAL_USE.md
- 网站：https://github.com/OHF-Voice/piper1-gpl
- 定位：补充（配音候选）

**Google Gemini** ○（配音候选：多语言、多说话人）
- 武器 id：google-gemini
- aliases：Google Gemini、Gemini、Gemini TTS、Google TTS、谷歌配音、多语言配音、多说话人对话、风格控制
- 干什么：Google Gemini 的 TTS：多语言（含中文）、多说话人对话（每请求人数上限以官网为准）/ 风格控制，适合表现力旁白；型号与语种以官网为准
- 最佳用法：要多语言 / 多说话人对话旁白时；按 Google 官方文档接；整篇一段 text 一次出
- 入口：Google AI（Gemini API）官方文档 / SDK
- 成本：API 按量（以官网为准）
- 门槛：要 API key：GEMINI_API_KEY / GOOGLE_API_KEY（Google 账号）；有免费层（限额与输出数据用途以官网为准），付费按量；价格以官网为准
- 何时选：要多语言 / 多说话人对话 / 风格控制旁白时——和其他候选一起摆给用户挑，不默认。
- 不适用：要中文口播 / 音色克隆 → 看中文口播 / 音色克隆列（MOSS TTS、豆包 / 即梦 TTS、Fish Audio 等）
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：按需装——notsointresting/gemini-tts-mcp（Gemini TTS 的 MCP / Gemini CLI 工具，小项目，https://github.com/notsointresting/gemini-tts-mcp）
- 专属资源：google-gemini/cookbook（Gemini API 官方示例与指南，https://github.com/google-gemini/cookbook）；googleapis/python-genai（官方 Python GenAI SDK，https://github.com/googleapis/python-genai）
- 文档：https://ai.google.dev/gemini-api/docs/pricing
- 网站：https://ai.google.dev/gemini-api
- 定位：补充（配音候选）

**Cartesia** ○（配音候选：多语种旁白）
- 武器 id：cartesia
- aliases：Cartesia、Cartesia TTS、多语种配音、旁白、音色选择、语速
- 干什么：Cartesia 多语种 TTS：选音色、调语速，适合旁白；付费档支持声音克隆（即时 / 专业），另有 Ink 系列 STT（型号与能力以官网为准）
- 最佳用法：多语种旁白、要选音色调语速时；按 Cartesia 官方文档接；整篇一段 text 一次出；要克隆走对应付费档位（以官网为准）
- 入口：Cartesia 官方 API / 文档
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = Free 套餐有月度额度但不可商用；商用 / 克隆要付费档位（Pro 及以上，价格档位以官网为准）；正式用要 API key：CARTESIA_API_KEY（Cartesia 账号）+ 按量付费
- 何时选：要多语种旁白、要选音色调语速时——和其他候选一起摆给用户挑，不默认。
- 不适用：要中文口播 / 音色克隆 → 看中文口播 / 音色克隆列
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方配套按需装——cartesia-ai/cartesia-mcp（官方 MCP Server，https://github.com/cartesia-ai/cartesia-mcp）；cartesia-ai/cartesia-python（官方 Python 客户端，https://github.com/cartesia-ai/cartesia-python）；cartesia-ai/cartesia-js（官方 JS 客户端，https://github.com/cartesia-ai/cartesia-js）；cartesia-ai/line（Cartesia Line 语音 Agent SDK，https://github.com/cartesia-ai/line）
- 专属资源：cartesia-ai/dev-showcase（基于 Cartesia 的开发者项目展示，https://github.com/cartesia-ai/dev-showcase）；cartesia-ai/InkIt（Cartesia 的 macOS 听写应用，https://github.com/cartesia-ai/InkIt）
- 文档：https://www.cartesia.ai/learn/cartesia-sonic
- 网站：https://www.cartesia.ai
- 定位：补充（配音候选）

**Inworld** ○（配音候选：表现力旁白 + 词级时间戳）
- 武器 id：inworld
- aliases：Inworld、Inworld TTS、表现力旁白、词级时间戳、对齐元数据、多语种
- 干什么：Inworld TTS：多语种表现力旁白 + 带词级时间戳（词 / 字符级、viseme）/ 对齐元数据；支持即时克隆（全计划）/ 专业克隆（beta），型号与能力以官网为准
- 最佳用法：要表现力旁白、又要词级时间戳时；按 Inworld 官方文档接；整篇一段 text 一次出；要克隆走即时 / 专业克隆（以官网为准）
- 入口：Inworld 官方 API / 门户
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = On-Demand 计划含免费 TTS 用量（时长以官网为准，含商用许可）；正式用要 API key：INWORLD_API_KEY（Inworld 门户签发，认证方式按官网文档）+ 按量付费；价格以官网为准
- 何时选：要多语种表现力旁白、要词级时间戳时——和其他候选一起摆给用户挑，不默认。
- 不适用：要免费离线 → 本地 Piper 等；不要时间戳、要中文口播 → 中文口播列候选
- 配套 skill：`inworld-ai/claude-code-plugin`（官方 Claude Code 插件：TTS / STT / Realtime，MIT）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方插件 / 示例，按需装——inworld-ai/claude-code-plugin（官方 Claude Code 插件：接入 TTS / STT / 实时语音 agent，https://github.com/inworld-ai/claude-code-plugin）；inworld-ai/plugin（官方插件：找音色 / 生成语音 / 转写 / 评测，https://github.com/inworld-ai/plugin）；inworld-ai/inworld-api-examples（官方 API 示例，https://github.com/inworld-ai/inworld-api-examples）；inworld-ai/voice-migration-tool（把 ElevenLabs 克隆音色批量迁到 Inworld，https://github.com/inworld-ai/voice-migration-tool）
- 专属资源：inworld-ai/tts（官方 TTS 仓库，https://github.com/inworld-ai/tts）；inworld-ai/voice-isolator（人声分离 / 去背景噪，https://github.com/inworld-ai/voice-isolator）；inworld-ai/open-tts-eval（开源 TTS / STT 评测工具，https://github.com/inworld-ai/open-tts-eval）；inworld-ai/sava（流式语音活动 / 轮次检测，https://github.com/inworld-ai/sava）
- 文档：https://docs.inworld.ai/tts/capabilities/timestamps
- 网站：https://inworld.ai
- 定位：补充（配音候选）

**VoxCPM** ○（多语言 / 克隆候选：开源、可自部署）
- 武器 id：voxcpm
- aliases：VoxCPM、VoxCPM2、OpenBMB VoxCPM、多语种 TTS、音色设计、声音克隆、开源 TTS
- 干什么：开源多语种 TTS：多语言语音生成、音色设计、声音克隆（能力与语种以官网为准）
- 最佳用法：本地 / 自建 GPU 部署；按官方文档拉权重推理；整篇一段 text 一次出；不带时间戳——要字幕轴另配转写
- 入口：GitHub OpenBMB/VoxCPM / voxcpm.com
- 成本：开源免费（Apache-2.0；自备 GPU / 环境）
- 门槛：免 key 自部署（要装依赖、下权重，先问用户）
- 何时选：多语种 / 音色设计 / 克隆候选之一（要开源、可自部署）——和其他候选一起摆给用户挑，不默认
- 不适用：不想装环境 / 没 GPU → 云配音候选；要字幕时间戳 → 带时间戳的候选
- 配套 skill：—
- 文档：https://github.com/OpenBMB/VoxCPM
- 网站：https://voxcpm.com
- 定位：补充（多语言 / 克隆候选）

**IndexTTS** ○（音色克隆候选：中文零样本克隆、开源）
- 武器 id：indextts
- aliases：IndexTTS、IndexTTS2、Bilibili IndexTTS、零样本克隆、声音克隆、中文 TTS
- 干什么：工业级可控零样本 TTS：中文声音克隆、跨语种、情感 / 时长控制（能力以官网为准）
- 最佳用法：本地 GPU 部署；克隆按官方示例给参考音频；整篇一段 text 一次出；不带时间戳——要字幕轴另配转写
- 入口：GitHub index-tts/index-tts（按官方文档装）
- 成本：开源免费（自备 GPU / 环境）；许可见门槛
- 门槛：免 key 自部署（要装依赖、下权重，先问用户）；许可是 bilibili 自定义模型许可——大规模商用前先读许可（以官方 LICENSE 为准）
- 何时选：音色克隆候选之一（要中文克隆、可控、可自部署）——和其他候选一起摆给用户挑，不默认
- 不适用：不想装环境 / 没 GPU → 云配音候选；要宽松开源许可 → CosyVoice（Apache-2.0）等
- 配套 skill：—
- 文档：https://github.com/index-tts/index-tts
- 网站：https://github.com/index-tts/index-tts
- 定位：补充（音色克隆候选）

**VoiceStudio** ○（本地语音工作室候选：音色克隆 / 本地转写 / 配音）
- 武器 id：voicestudio
- aliases：VoiceStudio、本地配音、声音克隆、音色设计、本地转写、有声书、OmniVoice
- 干什么：在本机跑语音：音色克隆 / 音色设计、视频配音、听写、转写、有声书、旁白；带本地 API / MCP / recipes，可接进自动流程
- 最佳用法：要在自己机器上做音色克隆、本地转写或多语种配音且不想把音频交给云端时用；先装客户端并下好本地模型，再用本地 API / MCP 接入流程
- 入口：官网 voicestudio.sh（macOS / Windows / Linux / Docker 安装方式见 README；有 beta 预发布通道）
- 成本：免费本地（AGPL-3.0，商用按其许可）；Pro 商业授权付费；Cloud 托管 API 未上线（以官网为准）
- 门槛：免费路线 = 本机免费（免 key；要装客户端 + 本地模型权重，吃本机 GPU / CPU）；默认引擎 OmniVoice 权重为 CC-BY-NC（非商用），商用前另核模型许可；Pro 商业授权与 Cloud 以官网为准
- 何时选：要本地音色克隆 / 本地转写 / 多语种配音，或要音频不出本机时
- 不适用：要云端一键 API / 多平台托管 → 云端 TTS / 转写；只要中文口播 → 豆包 / 即梦 / MOSS 等云配音
- 配套 skill：—（自带本地 API / MCP，按它文档接）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：Pro 商业授权 / Cloud（以官网为准）；本地引擎可换（OmniVoice / CosyVoice 等，以官网文档为准）
- 专属资源：本地 API、MCP、watch folders、recipes（默认端口等以文档为准）
- 文档：仓库 README 与 docs（安装 / 引擎文档，https://github.com/debpalash/VoiceStudio）
- 网站：voicestudio.sh
- 定位：补充（本地语音工作室候选）

**Azure Speech** ○（配音 / 云端转写候选：神经音色旁白、流式转写、云端语音转文字）
- 武器 id：azure-tts
- aliases：Azure Speech、Azure Speech in Foundry Tools、Azure TTS、微软语音、Azure 语音合成、神经音色、SSML、流式转写、Azure STT、云端转写、语音转文字、多语种转写、说话人分离
- 干什么：微软 Azure Speech in Foundry Tools：神经音色旁白（讲解 / 创始人口吻，支持 SSML）+ 流式转写 + 云端语音转文字（词级时间戳、多语种自动识别、说话人分离；快速转写可选 MAI-Transcribe 系列，preview，以官网为准）；实时流式用 Speech SDK
- 最佳用法：已有 Azure 账号 / 企业 Azure 凭据时考虑；要神经音色旁白、流式转写或云端语音转文字 / 多语种 / 说话人分离时；按 Azure 官方文档接；整篇一段 text 一次出；快速转写可选 MAI-Transcribe 系列（preview），实时流式用 Speech SDK；不想装本地依赖、要多语种转写 / 说话人分离时走它
- 入口：Azure AI Speech 官方文档 / 控制台（SDK / API 按官方文档接）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = Azure 免费层 F0（每月免费字符 / 音频小时，需卡验证，Batch / 快速转写不在 F0；以官网为准）；正式用要 API key：AZURE_SPEECH_KEY +（AZURE_SPEECH_REGION 或 AZURE_SPEECH_ENDPOINT）（Azure 账号，渠道：Azure）+ 按量付费；流式 MAI：需在 Microsoft Foundry 部署 MAI-Transcribe-2-Streaming（Public Preview），官方示例变量 AZURE_MAI_ENDPOINT / AZURE_MAI_API_KEY / AZURE_MAI_DEPLOYMENT_NAME（以官网为准），普通实时流式转写用 Speech SDK 即可；付费后可用云端转写（词级时间戳 / 多语种 / 说话人分离）/ 神经音色旁白 / 流式转写；价格以官网为准。遇门槛停下问用户，不绕过、不默默降级。
- 何时选：有企业 Azure 账号、要神经音色旁白 / 流式转写时；或要云端转写 / 多语种 / 说话人分离时——和其他候选一起摆给用户挑，不默认。
- 不适用：要本地免费离线 → faster-whisper / WhisperX；不想开 Azure 账号 → 看别的平台候选
- 配套 skill：`azure-speech-to-text`（当次环境已装才用；第三方 OpenMontage 有同名 SKILL.md）；微软官方 microsoft/skills 另有 `azure-speech-to-text-rest-py`、`azure-ai-transcription-py`
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方示例 / SDK / 技能为主，按需装——Azure-Samples/cognitive-services-speech-sdk（官方 Speech SDK 多语言示例，https://github.com/Azure-Samples/cognitive-services-speech-sdk）；microsoft/skills（微软官方 Agent Skills 仓库，含 azure-speech-to-text-rest-py / azure-ai-transcription-py，https://github.com/microsoft/skills）；MicrosoftDocs/Agent-Skills（微软文档官方 azure-speech skill，https://github.com/MicrosoftDocs/Agent-Skills）；microsoft/azure-speech-mcp-server（微软官方 Azure Speech MCP Server，https://github.com/microsoft/azure-speech-mcp-server）；microsoft-cognitiveservices-speech-sdk（npm 官方 JS SDK，https://www.npmjs.com/package/microsoft-cognitiveservices-speech-sdk）；livekit-plugins-microsoft-ai（LiveKit Agents 的 Microsoft MAI 实时转写插件，https://pypi.org/project/livekit-plugins-microsoft-ai/）；conanwhf/azure-speech-tts（社区 SKILL：Azure TTS / SSML 合成脚本，https://github.com/conanwhf/azure-speech-tts）；calesthio/generative-media-skills（社区媒体技能包里的 Azure Speech 技能：TTS / STT / 数字人，https://verified-skill.com/skills/calesthio/generative-media-skills/azure-speech）；techempower-org/speech-to-cli（Azure Speech 的 MCP 语音接口，GPL-3.0，https://github.com/techempower-org/speech-to-cli）
- 专属资源：Speech to Text 概览（实时 / 快速 / 批量等转写入口与能力总览，https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-to-text）；MAI-Transcribe 文档（参数、语言列表、区域、配额，https://learn.microsoft.com/en-us/azure/ai-services/speech-service/mai-transcribe）；MAI-Transcribe-2-Streaming 文档（流式 MAI 的部署、WebSocket 地址与凭据，Public Preview，https://learn.microsoft.com/en-us/azure/ai-services/speech-service/mai-transcribe-2-streaming-realtime）；STT 更新日志（Azure AI Speech release notes，https://raw.githubusercontent.com/MicrosoftDocs/azure-ai-docs/refs/heads/main/articles/ai-services/speech-service/includes/release-notes/release-notes-stt.md）；Azure AI Speech 价格页（F0 免费层与各档计费，https://azure.microsoft.com/en-us/pricing/details/speech/）；OpenMontage azure-speech-to-text SKILL.md（第三方同名 skill：Fast Transcription REST，词级时间戳 / 说话人分离 / 多语种识别，https://github.com/OpenMontageInc/OpenMontage/blob/main/.agents/skills/azure-speech-to-text/SKILL.md）
- 文档：https://learn.microsoft.com/en-us/azure/ai-services/speech-service/speech-to-text ; https://learn.microsoft.com/en-us/azure/ai-services/speech-service/mai-transcribe
- 网站：https://azure.microsoft.com/en-us/pricing/details/speech/
- 定位：补充（配音 / 云端转写候选）

**faster-whisper / WhisperX** ○（补充·没有 transcript 时用）
- 武器 id：whisper
- aliases：转写、语音转文字、本地转写、词级时间戳、字幕对齐、强制对齐、faster-whisper、WhisperX
- 干什么：没有 transcript 时转写词级时间戳 / 强制对齐；说话人分离另装 whisperx + HF_TOKEN
- 最佳用法：配音自带 transcript 时直接用、不重跑；不带 transcript（如 MOSS / Piper / 部分 Fish）时，跑本地转写拿词级时间戳 / 强制对齐；要强制对齐用 WhisperX 本体（whisperx.align，无需 HF_TOKEN）——要用 whisperx + HF_TOKEN 的说话人分离才走 diarize 分支，否则对齐被丢弃。同类备选（不单列卡片）：浏览器 / Node 免 Python 环境 → @remotion/whisper-webgpu 或 Transformers.js 的 Whisper WebGPU 示例；只做对齐 → aeneas、MFA
- 入口：GitHub SYSTRAN/faster-whisper、m-bain/whisperX（按 README 装）
- 成本：本地开源免费（要自己装）
- 门槛：无（本地开源免费，无需 key / 登录）；要装依赖 / 下模型（占磁盘，先问用户）；说话人分离要 whisperx + HF_TOKEN（以 WhisperX / pyannote 官网为准），直接用 WhisperX align 无需登录
- 何时选：没有带 transcript 的配音时（如选 MOSS / Piper / 不带时间戳的 Fish）；或要词级字幕轴时
- 不适用：已有准确 transcript（直接用）；不能装依赖 / 不想下模型 → 云端转写（Azure Speech、阿里云百炼、Mistral、Deepgram、AssemblyAI）
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：按需装——Buzz（桌面端离线转写 / 翻译 App，Whisper 驱动，https://github.com/chidiwilliams/buzz）；faster-whisper-GUI（faster-whisper / WhisperX 的 PySide6 图形界面，可导出 SRT / ASS / VTT / JSON，https://github.com/CheshireCC/faster-whisper-GUI）；pyannote-audio（说话人分离模型库，WhisperX 的分离依赖，https://github.com/pyannote/pyannote-audio）；Subtitle Edit（字幕编辑器，内置 Whisper 转写 + 波形校对，https://github.com/SubtitleEdit/subtitleedit）；@remotion/whisper-webgpu（npm：浏览器 / Node 里用 WebGPU / WASM 跑 Whisper，输出带时间戳转写，https://github.com/remotion-dev/remotion/pull/10812）
- 专属资源：awesome-whisper（Whisper 生态总清单：应用 / CLI / 模型变体 / 教程，https://github.com/sindresorhus/awesome-whisper）；Awesome-Whisper-Apps（整理用 Whisper 的字幕 / 转写 App，https://github.com/danielrosehill/Awesome-Whisper-Apps）；HuggingFace Whisper 模型页（模型权重与模型卡，下载前核对显存 / 磁盘要求，https://huggingface.co/openai/whisper-large-v3-turbo）
- 文档：https://github.com/SYSTRAN/faster-whisper ; https://github.com/m-bain/whisperX
- 定位：补充（没有 transcript 时用）

**whisper.cpp** ○（本地转写候选：C/C++ 版 Whisper）
- 武器 id：whisper-cpp
- aliases：whisper.cpp、whisper-cpp、ggml whisper、本地转写、离线转写、词级时间戳、字幕时间戳
- 干什么：本地把音频 / 视频转成文字并输出带时间戳的结果（Whisper 模型的 C/C++ 实现，CPU / GPU / Apple Silicon 都能跑；有 CLI 与 server 示例）
- 最佳用法：本地转写 / 词级字幕轴，且不想装 Python 环境、或要单文件命令行 / 嵌入 C/C++、Node 项目时；按 README 编译或用 release 可执行文件，先下好 ggml 模型；要字幕轴输出 SRT / VTT / JSON（参数按各自文档）
- 入口：GitHub 仓库 ggml-org/whisper.cpp（按 README 构建 / release）
- 成本：免费开源（MIT）；模型权重另下（占磁盘，以官网为准）
- 门槛：免 key；待装：编译或下载 whisper.cpp + ggml 模型权重（占磁盘，先问用户）
- 何时选：本地转写 / 词级时间戳，不想装 Python 依赖或要跨平台单文件 / 嵌入时——和 faster-whisper / WhisperX、FunASR / SenseVoice 一起摆给用户挑，不默认
- 不适用：不想装任何本地依赖 → 云端转写；要说话人分离 → WhisperX + pyannote 或另配
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：按需装——whisper.cpp server 示例（仓库自带）；Subtitle Edit（字幕编辑器内置 Whisper 转写前端，https://github.com/SubtitleEdit/subtitleedit）
- 专属资源：sindresorhus/awesome-whisper（Whisper 生态清单，https://github.com/sindresorhus/awesome-whisper）；HuggingFace 的 ggml 格式 Whisper 模型
- 文档：https://github.com/ggml-org/whisper.cpp
- 定位：补充（本地转写候选）

**FunASR / SenseVoice** ○（本地转写候选：中文优先）
- 武器 id：funasr-sensevoice
- aliases：FunASR、SenseVoice、SenseVoiceSmall、Paraformer、本地转写、中文转写、粤语转写、词级时间戳、说话人分离
- 干什么：本地（也可服务化）中文优先转写：Paraformer 系列出词级时间戳 / VAD / 标点 / 说话人分离；SenseVoice 支持中粤英日韩、语种识别、情绪与音频事件（要时间戳用 Paraformer 或另配）
- 最佳用法：中文口播 / 播客 / 会议转写，或 Whisper 中文效果不理想时；按 FunASR README 装依赖并下模型（pip install funasr）；要时间戳选 Paraformer 模型，要说话人分离开对应开关（以官网为准）
- 入口：GitHub modelscope/FunASR、QwenAudio/SenseVoice（按 README 安装；模型从 ModelScope / HuggingFace 下）
- 成本：免费开源（MIT）；模型权重另下（以官网为准）
- 门槛：免 key；待装：Python 依赖 + 模型权重（占磁盘，先问用户）；需联网下模型
- 何时选：本地转写、以中文为主 / 要粤语 / 要标点或说话人分离时——和 faster-whisper / WhisperX、whisper.cpp 一起摆给用户挑，不默认
- 不适用：要英文多语种最强通用 → Whisper 系；不想装本地依赖 → 云端转写
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：按需装——FunClip（modelscope/FunClip：FunASR 转写 + 字幕 + 剪辑 UI，https://github.com/modelscope/FunClip）；FunASR 自带 OpenAI 兼容 / MCP 服务（以官网为准）
- 专属资源：FunASR 文档与 ModelScope 模型页；SenseVoice README（https://github.com/QwenAudio/SenseVoice）；FunClip 文档
- 文档：https://github.com/modelscope/FunASR ; https://github.com/QwenAudio/SenseVoice
- 定位：补充（本地转写候选）

**Mistral** ○（补充·云端转写）
- 武器 id：mistral
- aliases：Mistral、Voxtral、云端转写、语音转文字
- 干什么：Mistral Voxtral 语音转写：分段 / 说话人分离（需显式开 diarize，默认关）/ 上下文偏置（术语表，规则以官网当前模型为准）；实时转写是否支持以当前模型文档为准
- 最佳用法：要云端转写、上下文偏置（术语表）时；要说话人分离显式传 diarize；要本地 / 自托管可下 Voxtral 开源权重（以模型卡为准）
- 入口：Mistral 官方 API / 文档（https://docs.mistral.ai/capabilities/audio_transcription）；Voxtral 开源权重可在 HuggingFace 下载本地 / 自托管（以模型卡为准）
- 成本：API 按量（以官网为准）
- 门槛：免费路线 = 无（Free 计划不含 API 用量，以官网 / 控制台为准）；要 API key：MISTRAL_API_KEY（渠道：官方 Mistral）+ 按量付费；付费后可用 Voxtral 转写（分段 / 说话人分离 / 上下文偏置）；价格以官网为准
- 何时选：云端转写，要分段 / 说话人 / 上下文偏置时
- 不适用：本地免费离线 → faster-whisper / WhisperX、whisper.cpp、FunASR / SenseVoice
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方 SDK / 示例为主，按需装——mistralai/client-python（官方 Python SDK，https://github.com/mistralai/client-python）；mistralai/cookbook（官方 cookbook / notebooks，含 Voxtral 转写示例，https://github.com/mistralai/cookbook）；@ai-sdk/mistral（Vercel AI SDK，支持 Voxtral 实时转写、上下文偏置、说话人分离与 speaker references，https://github.com/vercel/ai）；livekit-plugins-mistralai（LiveKit Agents 的 Mistral 实时 STT 插件，https://pypi.org/project/livekit-plugins-mistralai/）
- 专属资源：Voxtral 开源权重（HuggingFace，可本地 / 自托管，许可以模型卡为准，https://huggingface.co/mistralai/Voxtral-Mini-3B-2507）；voxtral.c（纯 C 跑 Voxtral Realtime 的本地实现，https://github.com/antirez/voxtral.c）；CrispASR（ggml 多模型 ASR 运行时：Voxtral / Parakeet / 强制对齐，https://github.com/CrispStrobe/CrispASR）
- 文档：https://docs.mistral.ai/capabilities/audio_transcription
- 网站：https://mistral.ai ; https://console.mistral.ai
- 定位：补充

**Deepgram** ○（云端转写候选：批量 + 实时）
- 武器 id：deepgram
- aliases：Deepgram、Deepgram Nova-3、Deepgram Flux、云端转写、实时转写、说话人分离、词级时间戳
- 干什么：云端语音转文字：批量与流式（实时）转写，支持词级时间戳、说话人分离、关键词提示、多语种（型号与能力以官网为准）
- 最佳用法：不想装本地依赖、要英文 / 多语种云端转写或实时流式时；按 Deepgram 官方 API / SDK 接：预录走 batch、实时走 streaming / Flux（以官网为准）
- 入口：Deepgram Console 取 API key + 官方 SDK（Python / JS / Go 等）；文档 https://developers.deepgram.com/docs
- 成本：按量计费（以官网为准）
- 门槛：要 API key：DEEPGRAM_API_KEY（Deepgram 账号）+ 按量付费；新账号免费额度以官网为准；撞门槛停下问用户
- 何时选：云端转写、要国际主流 ASR 或实时流式 / 说话人分离时——和其他云端转写候选一起摆给用户挑，不默认
- 不适用：要本地免费离线 → whisper.cpp / faster-whisper / FunASR；要中文批量 → 阿里云百炼（DashScope）等
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方 SDK，按需装——deepgram-python-sdk（https://github.com/deepgram/deepgram-python-sdk）；deepgram-js-sdk（https://github.com/deepgram/deepgram-js-sdk）；npm @deepgram/sdk
- 专属资源：Deepgram 官方文档（https://developers.deepgram.com/docs）；官方博客（https://deepgram.com/blog）
- 文档：https://developers.deepgram.com/docs
- 网站：https://deepgram.com
- 定位：补充（云端转写候选）

**AssemblyAI** ○（云端转写候选：预录 + 实时）
- 武器 id：assemblyai
- aliases：AssemblyAI、AssemblyAI STT、Universal-2、云端转写、实时转写、说话人分离、词级时间戳
- 干什么：云端语音转文字：预录（STT / Universal 系列）与实时转写，支持词级时间戳、说话人分离、关键词提示、多语种（型号与能力以官网为准）
- 最佳用法：不想装本地依赖、要英文 / 多语种云端转写，或要说话人分离 / 关键词提示时；按 AssemblyAI 官方 API / SDK 接（预录走 batch、实时走 Realtime；以官网为准）
- 入口：AssemblyAI 官网 / Console 取 API key + 官方 SDK（Python / Node）；文档 https://www.assemblyai.com/docs
- 成本：按量计费（以官网为准）
- 门槛：要 API key：ASSEMBLYAI_API_KEY（AssemblyAI 账号）+ 按量付费；新账号免费额度以官网为准；撞门槛停下问用户
- 何时选：云端转写、要国际主流 ASR 或说话人分离 / 多语种时——和其他云端转写候选一起摆给用户挑，不默认
- 不适用：要本地免费离线 → whisper.cpp / faster-whisper / FunASR；要中文批量 → 阿里云百炼（DashScope）等
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方 SDK / 工具，按需装——assemblyai-python-sdk（https://github.com/AssemblyAI/assemblyai-python-sdk）；assemblyai-node-sdk（https://github.com/AssemblyAI/assemblyai-node-sdk）；blurt（AssemblyAI/blurt：开源 Mac 听写 / 会议转写，https://github.com/AssemblyAI/blurt）
- 专属资源：官方文档（https://www.assemblyai.com/docs）；官方博客（持续更新对比与基准，https://www.assemblyai.com/blog）
- 文档：https://www.assemblyai.com/docs
- 网站：https://www.assemblyai.com
- 定位：补充（云端转写候选）

**HeyGen** ○（数字人 / 配音 / 变声）
- 武器 id：heygen
- aliases：HeyGen、HeyGen 数字人、数字人口播、数字人视频、数字人讲解、原生配音、目录音色、变声、换声、语音转语音、Voice Mirroring、去背景噪
- 干什么：HeyGen 平台：数字人口播（已有数字人形象 + 脚本或音频驱动）、原生配音（目录音色 / 克隆音色，可带时间戳）、语音转语音变声（Voice Mirroring，去背景噪；要 instant voice，Professional clone 暂不支持 API）
- 最佳用法：已有 HeyGen 数字人形象、要数字人讲解时；要 HeyGen 配音 / 变声与数字人同账号时；按 HeyGen 官方文档接
- 入口：HeyGen 官方 API / 文档
- 成本：API 按量预充值（以官网为准）
- 门槛：免费路线 = 无（API 无免费额度、按量预充值，最低充值 / 有效期以官网为准）；要 API key：HEYGEN_API_KEY（HeyGen 账号）；数字人讲解要已有数字人形象（look / avatar_id）；变声要已有可用的 instant voice（API 单次时长上限以官网为准）；价格以官网为准
- 何时选：要数字人讲解（已有数字人形象）、或要 HeyGen 配音 / 变声时——和其他候选一起摆给用户挑，不默认。
- 不适用：没有 HeyGen 账号 / 数字人形象 → 看 Kling（照片 + 音频驱动）或别的候选
- 配套 skill：`heygen-com/skills`（官方 Agent Skills：avatar 创建与视频生产，MIT）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方工具 / 示例，按需装——heygen-com/heygen-cli（官方 CLI：终端调 HeyGen 视频生成 API，https://github.com/heygen-com/heygen-cli）；heygen-com/hyperframes（官方开源 AI 视频编辑器；视频后期，不是语音 API，https://github.com/heygen-com/hyperframes）；heygen-com/hyperframes-community-skills（社区维护的 HyperFrames 技能，https://github.com/heygen-com/hyperframes-community-skills）；heygen-com/liveavatar-web-sdk（实时数字人 Web SDK，https://github.com/heygen-com/liveavatar-web-sdk）；inference-sh/skills（社区技能包内含 heygen SKILL.md，https://github.com/inference-sh/skills）
- 专属资源：heygen-com/hyperframes-launches（HeyGen 发布会视频的 HyperFrames 源文件，https://github.com/heygen-com/hyperframes-launches）
- 文档：https://help.heygen.com/en/articles/10060327-heygen-api-pricing-credits-explained
- 网站：https://www.heygen.com
- 定位：补充（数字人 / 配音 / 变声）

**Kling（可灵）** ○（数字人 / 口型 / 旁白）
- 武器 id：kling
- aliases：Kling、可灵、Kling 数字人、可灵数字人、照片数字人、口型同步、对口型、唇形同步、多人对口型、Kling TTS、可灵配音
- 干什么：Kling（可灵）平台：照片 + 音频驱动数字人、现有口播视频对口型 / 配音对齐、唇形同步（多人先选脸）、官方中 / 英文旁白（官方预设音色或先建自定义 voice_id；自定义音色能否用于普通 TTS 以官网为准）；另可文生音效（以官网为准）
- 最佳用法：要照片驱动数字人、或给现有口播视频换口型 / 改配音时；要中 / 英文旁白（预设音色，或先建自定义 voice_id）时；按 Kling 官方文档接
- 入口：klingai.com/dev（开放平台）/ kling.ai/document-api（文档）
- 成本：API 按量（以官网为准）
- 门槛：要 API key：KLING_API_KEY（官方 Kling 账号）+ 按量付费；旁白用官方预设音色或先建自定义 voice_id（自定义音色另走音色管理，音频要求以官网为准）；视频时长等限制以官网为准；价格以官网为准
- 何时选：要照片数字人 / 现有口播视频对口型 / 中文或英文旁白时——和其他候选一起摆给用户挑，不默认。
- 不适用：要现成数字人形象讲解 → HeyGen；要音色克隆 / 设计 → MOSS TTS 等
- 配套 skill：—（无官方 SKILL；第三方 chujianyun/skills 内含 Kling 使用指南）
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：第三方 / 社区，按需装——chujianyun/skills（第三方整理的 Kling TTS / 数字人 / 对口型用法，https://github.com/chujianyun/skills）；RZ-Anil/Comfyui-Kling-Wrapper（ComfyUI 包装节点：TTS、自定义音色、数字人、对口型，https://github.com/RZ-Anil/Comfyui-Kling-Wrapper）；KlingAIResearch/ComfyUI-KLingAI-API（官方研究组的 ComfyUI 节点；较久未更新，慎用，https://github.com/KlingAIResearch/ComfyUI-KLingAI-API）
- 专属资源：KlingAIResearch/LivePortrait（可灵团队开源人像动画；非 API 热度，https://github.com/KlingAIResearch/LivePortrait）；KlingAIResearch/X-Dub（可灵团队视频配音 / 口型同步研究，https://github.com/KlingAIResearch/X-Dub）；Replicate kwaivgi/kling-avatar-v2（第三方渠道：Kling Avatar 数字人 API，按秒计费，https://replicate.com/kwaivgi/kling-avatar-v2）；阿里云百炼上的 Kling（第三方渠道：百炼上的可灵视频 / 原声口型模型，https://help.aliyun.com/zh/model-studio/kling-v3-omni-video-generation）
- 文档：https://klingai.com/document-api/llms.txt
- 网站：https://klingai.com/dev/pricing
- 定位：补充（数字人 / 口型 / 旁白）

**xAI Grok** ○（实时语音）
- 武器 id：grok-realtime
- aliases：xAI、Grok、xAI Grok、Grok Realtime、Grok Voice、实时语音、实时语音响应、Realtime
- 干什么：xAI Grok Voice 实时语音（Speech to Speech，/v1/realtime）；另提供独立 TTS / STT 接口与自定义音色（以官网为准）
- 最佳用法：要实时语音对话 / 一次性实时语音响应时；多轮对话 / 工具事件按 xAI 官方文档接；实时走 WebSocket
- 入口：docs.x.ai（docs.grok.com）语音文档
- 成本：API 按量（以官网为准）
- 门槛：要 API key：XAI_API_KEY（xAI 账号）+ 按量付费；价格以官网为准
- 何时选：要 Grok 的实时语音响应时——和其他候选一起摆给用户挑，不默认。
- 不适用：只要离线 / 免费配音 → 本地 Piper 等；要流式转写 → Azure Speech
- 配套 skill：—
- 升级配件（逐项过，别整段跳过；合适的装来用，不用或手写写一句为什么）：官方 SDK / 示例，按需装——xai-org/xai-sdk-python（官方 Python SDK，https://github.com/xai-org/xai-sdk-python）；xai-org/xai-cookbook（官方示例与指南，https://github.com/xai-org/xai-cookbook）
- 专属资源：xai-org/plugin-marketplace（官方 xAI 插件市场；Grok 生态，非语音专用，https://github.com/xai-org/plugin-marketplace）
- 文档：https://docs.x.ai/developers/model-capabilities/audio/voice
- 网站：https://x.ai
- 定位：补充（实时语音）

## 三、预设（只作候选：查到告知用户「有可选预设，要不要用」，用户选了才参考，不直接套用）

暂无。

---
name: openfilm
description: 用 OpenFilm 把片子做成网页（film.html + 每个镜头一个 frame(t) 页面），再由 Studio 预览、手改、导出。当任务要安装/调用 OpenFilm、渲染导出视频、处理响度（-14 LUFS）或排常见报错时使用。
---

# OpenFilm 使用手册

OpenFilm 是一个开源 AI 视频工具：片子 = 一个文件夹 + `film.html`，用网页（HTML/CSS/Canvas/SVG/WebGL/three.js/GSAP）拼镜头，编码交给内置渲染器。适配 Claude Code / Codex 等编码 agent。本文件只讲「怎么装、怎么调、参数、响度、报错」，具体剪辑流程见 `../剪辑出片/MANUAL.md`。

## 一、安装（三件事齐全才能跑）

| 依赖 | 要求 | 检查命令 |
|---|---|---|
| Node.js | **22.2+** | `node -v` |
| ffmpeg | 在 PATH 里可用 | `ffmpeg -version` |
| git | 可用（拉 skill 用） | `git --version` |

装 skill / CLI：

```bash
# 方式一：作为 agent skill 安装（推荐，装完编码 agent 直接会做片）
npx skills add openfilm/openfilm

# 方式二：直接用 CLI（每次拉最新）
npx -y openfilm@latest
```

> **Windows 上的 npx 口径（分两种调用方式，别搞混）**：
> - **在 PowerShell 里手敲**：用 **`npx.cmd -y openfilm@latest ...`**，不要用 `npx`。原因：`npm.ps1` 被安全策略禁用，`npx`（走 ps1）会报错。（装 skill 同理：`npx.cmd skills add openfilm/openfilm`。）
> - **在 Python subprocess / 脚本里调用**：直接用 **`npx`** 即可（`["npx","-y","openfilm@latest", ...]`）。它不经过 PowerShell，不受该策略影响，不用包 `cmd`。本机的真实构建脚本（`_apple_batch3_build.py`、`_ten_build.py`）就是这样调的。

> 首次运行会**自动下载一个无头 Chromium**（渲染要用），首次较慢、需要联网；之后走缓存。

**验收**：`node -v` >= 22.2；`ffmpeg -version` 有输出；`openfilm doctor` 无红项（官方体检手段，结果可贴 issue）；跑一次 `openfilm look` 能正常出图、不报错（PowerShell 里 `npx.cmd -y openfilm@latest look`，脚本里 `npx -y openfilm@latest look`）。

## 二、一个片子的结构

- 一个文件夹里放 `film.html`。
- `film.html` 用 `<section>` 组织轨道（track），文档顺序 = 时间线从上到下。
- 每个镜头是一个网页，暴露一个函数 `window.film = { frame(t) { ... } }`，`t` 为秒，任意时刻画出同一帧（保证可复现）。
- 素材用媒体片段计时：`assets/footage.mp4#t=12,18` 表示取 12–18 秒。
- 手改的内容存进 clip 的 `overrides`，agent 重写页面也不会丢你的改动。

## 三、常用命令与参数

| 命令 | 用途 |
|---|---|
| `openfilm skill <名字>` | 打印 OpenFilm 自带子技能（实测为 **`film` / `media` / `canvas`**；`edit` 不存在，会报 no skill），做前先读对应那篇 |
| `openfilm look` | 预览 / 校验：把时间线跑两遍（乱序取帧）比对，发现不确定帧会标出 |
| `openfilm render` | 渲染导出（视频；`--4k`、`--alpha` 透明、`--subtitles` 烧字幕）。**注意**：CLI `render` 只出视频（`--out` 可 `.webm`/`.mov` 带透明）；GIF / NLE 时间线 / 音频 / 字幕轨导出在 **Studio 的 Export 面板**（内部 kinds：`video/gif/audio/stills/poster/subtitles/slides/nle/project`，`nle` 可出 xml/fcpxml/剪映/剪映海外版），命令行不暴露 |
| `openfilm doctor` | 体检本机环境（版本、ffmpeg、浏览器等），结果可贴到 issue |

> **经实测确认存在的子命令**（官方 help 实测）：`open` / `look` / `render` / `get` / `skills` / `skill` / `publish` / `update` / `doctor`。

`render` 常用参数：

- `--loudness=<LUFS>`：响度目标。**不加此参数时不归一化**（按混音原样导出，只把峰值压住不爆）；要交付响度必须显式给：网页/流媒体/短视频 **-14**、播客 -16、广播 -23。真峰值压在 -1 dBTP 以下。
- `--workers=<n>`：并行渲染的浏览器数（1–64，重 WebGL 场景提速）。
- `--scale=<倍率>`：任意 device pixel ratio（0.1–8），高倍出更细腻画面（相当于超采样）；`--4k` 是 3840 宽。
- `--blur` / `--samples` / `--shutter`：运动模糊及采样数、快门。
- `look --loudness=<LUFS>`：只看响度离目标差多少，不实渲染。

> 产物位置（实测）：`render` 整片输出到 **`<项目>/<文件夹名>.mp4`**（紧挨 `film.html`），渲染片段才落到 `.openfilm/cache/render/`；`look` 的截图在 `.openfilm/cache/look/`。`render --out` 可另指路径（`.webm`/`.mov` 带透明）。另有 `cut add <文件…>` 把素材按顺序追加成 clip（不接网页），`openfilm actions` 列出各插件动作。

## 四、响度标准（重点记）

- **网页 / 流媒体 / 短视频：-14 LUFS**（本手册默认交付标准）。
- 播客：-16 LUFS；广播：-23 LUFS。
- 真峰值 ≤ **-1 dBTP**（本机实际交付按更严的 **-1.8～-2.0 dBTP**，见下节「本机实战要点」）。
- 做法：导出时 `render --loudness=-14`。整段一起量、一起提/压，最响的几个峰由 4× 采样的限幅器兜住，画面不动，编码后再量一次。
- **验收**：导出后 `openfilm look --loudness=-14`，读数在 **±1 LU** 内、真峰值不超 -1 dBTP。

## 五、本机实战要点（踩过的坑）

以下是本机真实踩坑逐条核对过的事实，照做，别按通用文档想当然。

**1. 配音（TTS）**
- 命令：`openfilm get tts --via doubao --text <文案> --voice <音色> --out <名字>`
- 标注：**本机实测可用**。0.5.2 的 `openfilm get` 帮助已把 `tts` 列在「From a connected service」下（选项 `--out / --text / --voice`）；`--via <服务>` 用来本次指定服务（如 `doubao`）。本机真实构建脚本 `_apple_batch3_build.py`、`_ten_build.py` 均在用。
- 音色：`zh_female_tvbnv_uranus_bigtts`
- 语速：手册写的基准是 **1.05**（时长 = 配音时长 ÷ 1.05）；但最近几条成片（`20261201-刘家峡冰糖心苹果`、`apple-v1/v3/v4/v5/v6/v7/v8/v9`）实际用 **1.1**，字幕同步按 1.1 除。用哪个以老板当条要求为准，字幕必须与所用 speed 同值。

**1b. 配乐（CC0 素材）**
- 命令：`openfilm get music-search --take <BGM_ID>`（**本机实测可用**，`_apple_batch3_build.py` 在用）
- 用途：按 ID 取 CC0 配乐保存到 `assets/`。

**2. 字幕时间轴坑（最贵的一条）**
- 豆包的字级时间戳 `<t>字` 标的是**它后面那个字**的起音，不是前一个字。
- 按"前一个字"解析，整句字幕会晚 **0.15～0.27 秒** —— 表现就是"字幕不跟嘴"。
- 正确做法：
  - 块内首字用 block 起点，其余字用其**前面那个**时间戳；
  - 一句口播一条字幕；
  - 起止取 `vo.transcript.vtt` 每个 block 的起止 **÷ 语速**（字幕必须与配音同一 speed；本机近期成片用 1.1）；
  - 不强制首句从 0 开始。
- 实测核对（2026-12-03，`20261201-刘家峡冰糖心苹果`）：`captions/apple.vtt` 第 5 条 6.259s 正好等于 vtt 里 `发，<00:00:06.885>果` 的 6.885÷1.1，证明「字用其前面那个时间戳」的解析与成片一致。

**3. 交付规格（我们一直在用）**
- 分辨率 **1080×1920**、**30fps**、**H.264 + AAC 48kHz 双声道**；
- 整体响度 **-14 LUFS**，真峰值 **-1.8～-2.0 dBTP**；
- BGM 音量 **0.08**。

**4. 字幕质检方法**
- 随机 5 个切换点，看"切换后 **0.15 秒**正在念的那句"是否等于画面上那条字幕；偏差 **> 0.2 秒**算不合格。
- 另查：无叠字、无滞留、无黑帧。

**5. 字幕样式（老板定过）**
- 无底框、字重 **800**、双层阴影、英文用**方括号**、line **67%**。

## 六、常见报错与处理

| 报错/现象 | 原因 | 处理 |
|---|---|---|
| `Studio needs ffmpeg ... install it` | ffmpeg 不在 PATH | 装 ffmpeg 并加入 PATH，重开终端 |
| `Executable doesn't exist`（Chromium） | 首次未下或无头浏览器缺失 | 让它自动 `installChromium()`；或删掉 `.openfilm` 缓存后联网重跑一次（首次会自动下无头 Chromium）；也可 `openfilm doctor` 看浏览器项 |
| Node 版本报错 | Node < 22.2 | 升级 Node 到 22.2+ |
| 渲染出的帧忽明忽暗/不一致 | 镜头 `frame(t)` 不是纯函数（用了随机/时间/异步） | 用 `openfilm look` 定位；改成只依赖 `t` 的确定性绘制 |
| 声音忽大忽小 / 平台嫌响 | 没统一响度 | 导出加 `--loudness=-14` |
| 媒体找不到 | 相对路径错 / 文件移动 | 素材放片子文件夹内，路径相对 `film.html` |
| 导出失败要看详情 | 需要具体报错 | 看命令自身 stdout/stderr 末尾（脚本已打印最后若干行）；或 `openfilm doctor` 复制报告贴 issue；或重跑 `openfilm look` 定位哪一帧出错 |
| `doctor` 报一堆历史错误 | 它是「最近 7 天问题」+ 日志尾部，历史崩溃会一直列 | 只看最后一行：`Nothing to fix.` 即环境没问题；`To fix:` 下面才是要处理的项 |


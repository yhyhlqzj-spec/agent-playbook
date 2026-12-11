# SOP-1001: Clip Production

**Applies to:** ALF project (Agent Playbook)
**Last updated:** 2026-12-03
**Last reviewed:** 2026-12-03
**Status:** Active
**Tags:** skill, video, editing, 剪辑

---

## What Is It?

剪辑出片 SOP 的 Alfred 清单版：把"素材 → 成片"拆成可逐条打勾的步骤，配合 `manuals/剪辑出片/SKILL.md` 使用。

## Why

给 fx-alfred 一个可 `af plan` 的结构化清单，让执行有据可查、可验收。

---

## When to Use

- 手里有素材，要剪成一条能发的片子并导出时。
- 需要一份可勾选的剪辑检查清单时。

## When NOT to Use

- 只处理单个音频文件（响度/裁剪）。
- 不涉及时间线与导出的纯设计/文案。

## Steps

1. **建片子骨架** — 新建文件夹与 `film.html`，按镜头数放 `<section>`，每镜头页面暴露 `window.film.frame(t)`。验收：`film.html` 存在，镜头页数对，均有 `frame(t)`。
2. **搭时间线（粗剪）** — 素材作为 clip 放入 section，用媒体片段定时（如 `assets/a.mp4#t=12,18`），排好顺序。验收：`openfilm look` 跑通无报错，时长符合交付（±0.5s）。
3. **精修（画面/字幕/节奏）** — 调位置缩放文字转场、加字幕、卡点对齐。字幕时间轴：豆包 `<t>字` 标后一个字起音，块内首字用 block 起点、其余用前一个时间戳，一句一字幕，起止取 vtt block 起止 ÷ 语速（与配音同一 speed），不强制首句从 0；样式无底框/字重800/双层阴影/英文方括号/line 67%。验收：无不确定帧，字幕不错位，关键节点踩拍，无"字幕不跟嘴"。
4. **配音与配乐与响度** — 配音 `openfilm get tts --via doubao --text <文案> --voice <音色> --out <名字>`，音色 `zh_female_tvbnv_uranus_bigtts`，语速基准 1.05（时长=配音时长÷语速；近期成片多用 1.1，字幕按同一 speed 除）；BGM 0.08；导出**必须显式** `--loudness=-14`。验收：音色语速对、时间轴对；偏差 ±1 LU，真峰值 -1.8～-2.0 dBTP。
5. **渲染导出（规格）** — `openfilm render --loudness=-14`（不给则不归一化，只压峰），交付 1080×1920、30fps、H.264 + AAC 48kHz 双声道、-14 LUFS、真峰值 -1.8～-2.0 dBTP。验收：可播放、无花屏黑帧、规格达标。
6. **字幕与成片质检** — 随机 5 个切换点核对"切换后 0.15 秒正在念的那句"=画面字幕；另查无叠字/滞留/黑帧。验收：5 点偏差均 ≤0.2 秒（>0.2 不合格）。
7. **交付归档** — 按 `项目_版本_日期` 命名，成片放交付目录，素材与 `film.html` 一并留存。验收：成片可直接打开，返工素材完整。

---

## Examples

- **30 秒口播宣传片**：3 个镜头（开场标题页 + 人物口播 + 结尾 logo 页），画面 16:9、1920×1080，铺背景音乐，导出 `--loudness=-14`，出 MP4。逐条过上面 6 步，每步对照"验收"打勾。
- **9:16 竖版卡点混剪**：音乐重音处切镜头，字幕居中偏下留安全边距，导出后 `openfilm look --loudness=-14` 复核响度。

---

## Change History

| Date | Change | By |
|------|--------|----|
| 2026-12-03 | Initial version | 手册工程 |
| 2026-12-03 | 巡检修正：TTS 命令补全参数、语速改为「基准 1.05 / 近期成片 1.1，字幕同 speed」、render 强调 `--loudness` 必须显式给 | 手册维护 |

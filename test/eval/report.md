# 检索评测基线（list.mjs 离线召回）

> 生成于 2026-12-10T03:19:37.523Z｜数据集 40 条共享任务（正例 34 · 无匹配 6）+ 5 条私有场景。
> 度量的是**检索召回**（期望手册是否进 top-K）；语义挑选手册由调用方模型做，不在本评测内。

## 总体（正例）

- Recall@3 **97.1%** · Recall@8 **100.0%** · MRR **0.947** · Top1 **91.2%**（n=34）

## 分语言

| 组 | n | Recall@3 | Recall@8 | MRR | Top1 |
|---|---|---|---|---|---|
| 中文 | 12 | 100.0% | 100.0% | 0.958 | 91.7% |
| 英文 | 10 | 100.0% | 100.0% | 1.000 | 100.0% |
| 中英混合 | 6 | 100.0% | 100.0% | 1.000 | 100.0% |
| 隐含意图 | 6 | 83.3% | 100.0% | 0.783 | 66.7% |

- 中英召回差异（Recall@8：英 − 中）= **0.0%**（英 100.0% · 中 100.0%）

## 无匹配任务（不该误推）

- 无匹配判定准确率（词法非强命中占比）= **83.3%** · 误推率（词法强命中占比）= **16.7%**（n=6）
- 误推（词法强命中）的句子：「Excel 数据透视表怎么用」→advanced-web-research

## 私有场景

- 私有覆盖正确率（source=私有 且 path 指向私有手册）= **100.0%**（n=2）
- 私有新增召回正确率 = **100.0%**（n=3）
  - 「口播带货实操版流程」→ ai-editing：found=true sourceOk=true privatePath=true（私有覆盖共享同名）
  - 「小红书爆款笔记公式」→ writing：found=true sourceOk=true privatePath=true（私有覆盖共享同名）
  - 「帮我做账报税」→ tax-report：found=true sourceOk=true privatePath=true（私有新增）
  - 「给狗洗澡美容的步骤」→ pet-grooming：found=true sourceOk=true privatePath=true（私有新增）
  - 「帮我做账报税」→ tax-report：found=true sourceOk=true privatePath=true（存在无效私有手册时仍正常）

## 正例逐条（rank 为 1-based，❌=没进 top20）

| 组 | 任务 | 期望 | rank | 词法状态 |
|---|---|---|---|---|
| zh | 剪一条15秒的信息流广告 | ai-editing | 1 | lexical_strong |
| zh | 把直播录像粗剪一下，去掉废话和口误 | ai-editing | 1 | lexical_strong |
| zh | 给口播视频配上字幕 | ai-editing | 2 | lexical_strong |
| zh | 写一条带货口播文案 | writing | 1 | lexical_strong |
| zh | 帮我润色这篇公众号文章 | writing | 1 | lexical_strong |
| zh | 写个电商产品详情页文案 | writing | 1 | lexical_strong |
| zh | 画个冰箱贴的设计稿 | ai-gen | 1 | lexical_strong |
| zh | 文生图的提示词怎么写才不飘 | ai-gen | 1 | lexical_strong |
| zh | 从这张参考图反推出提示词 | ai-gen | 1 | lexical_strong |
| zh | 帮我上网查一下最新的退税政策 | advanced-web-research | 1 | lexical_strong |
| zh | 核实一下这个网传说法是不是真的 | advanced-web-research | 1 | lexical_strong |
| zh | 这个项目怎么落地，先给个整体思路 | work-plan | 1 | lexical_strong |
| en | edit a 15 second feed ad video | ai-editing | 1 | lexical_strong |
| en | cut a talking head video and add subtitles | ai-editing | 1 | lexical_weak |
| en | write a voiceover script for a short video | writing | 1 | lexical_strong |
| en | write an ecommerce product description | writing | 1 | lexical_strong |
| en | help me write copy for a social media post | writing | 1 | lexical_strong |
| en | write a prompt for text to image generation | ai-gen | 1 | lexical_strong |
| en | design a sticker product mockup | ai-gen | 1 | lexical_strong |
| en | search the web for the latest policy | advanced-web-research | 1 | lexical_strong |
| en | fact check this claim for me | advanced-web-research | 1 | lexical_weak |
| en | make a plan and roadmap for this project | work-plan | 1 | lexical_strong |
| mixed | 帮我剪个 vlog，加 BGM 和 subtitle | ai-editing | 1 | lexical_strong |
| mixed | 写一个 reel 的 script | writing | 1 | lexical_strong |
| mixed | 给这张图写个 prompt 反推一下 | ai-gen | 1 | lexical_strong |
| mixed | 帮我 research 一下竞品的最新动态 | advanced-web-research | 1 | lexical_strong |
| mixed | 这个 project 怎么做，给我个 plan | work-plan | 1 | lexical_strong |
| mixed | 把这次的 content 整理一下收尾沉淀 | wrap-up | 1 | lexical_strong |
| implicit | 客户给了一堆素材，想发个短视频到抖音 | ai-editing | 2 | lexical_strong |
| implicit | 我需要一段能直接念出来的词儿，配着画面播 | writing | 1 | lexical_strong |
| implicit | 想做个周边小玩意儿卖给粉丝，先出张图看看 | ai-gen | 1 | lexical_strong |
| implicit | 别人说的一件事我不太信，想弄明白到底真假 | advanced-web-research | 1 | lexical_weak |
| implicit | 手头这摊活有点大，不知从哪下手，先理个条理 | work-plan | 5 | lexical_weak |
| implicit | 这事儿忙完了，想把经验留下来下次还能用 | wrap-up | 1 | lexical_strong |

## 无匹配逐条

| 任务 | 词法状态 | top3 候选 |
|---|---|---|
| 汽车怎么换机油 | lexical_weak | work-plan, advanced-web-research, wrap-up |
| Python 列表推导式怎么写 | lexical_weak | ai-gen, work-plan, ai-editing |
| 红烧肉的家常做法 | lexical_weak | wrap-up, ai-gen, advanced-web-research |
| 马拉松比赛前怎么热身 | lexical_weak | work-plan, advanced-web-research |
| 猫咪拉肚子怎么办 | lexical_weak | work-plan, advanced-web-research, ai-editing |
| Excel 数据透视表怎么用 | lexical_strong | advanced-web-research, work-plan, ai-gen |

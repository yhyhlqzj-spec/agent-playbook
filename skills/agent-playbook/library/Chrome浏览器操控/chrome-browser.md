---
name: chrome-browser
description: 用 Playwright CLI + Extension 直接操作本机日常使用、已登录的 Chrome 浏览器（沿用现有窗口、登录状态和标签页）：attach 连接、按标签读写点击、保持会话不断开，交付操作结果与页面状态。
keywords: 谷歌浏览器, Chrome, 浏览器, 浏览器自动化, 操作浏览器, 控制浏览器, 网页操作, 点击网页, 填表, 已登录, 标签页, tab, Playwright, playwright-cli, attach, 浏览器扩展, extension, chrome browser, control chrome, browser automation, attached browser, playwright extension
when: 用户要 Claude 直接操作日常使用、已登录的 Chrome 浏览器（沿用现有窗口、登录状态和标签页；不是另起自动化浏览器）时
category: 浏览器操控
updated: 2026-12-23
---

# Chrome浏览器操控 · 作业手册

> 超简易 SOP：不限定做法和工具，用什么、走哪条线按当次任务判断。
> 工具查武器库 `chrome-browser-exp`；整套可选打法看「预设」（先别展开，命中先说一声，用户选了才参考）。
> 默认做法：Playwright CLI + Playwright Extension 连日常 Chrome（默认配置）；不另起自动化浏览器。官方 Claude in Chrome 要 Anthropic 登录，本手册不用；不带 `--extension` 的 Playwright MCP 是独立浏览器 profile，控不到日常登录的 Chrome。

## 一、何时用 / 何时不用

- **用**：用户要 Claude 直接操作本机日常 Chrome（已登录的网站、现有标签页）；要沿用现有窗口、登录状态、标签页；要在页面上读、点、填、截图。
- **不用**：跑一次性的独立自动化脚本 → `playwright-skill` / `agent-browser`（它们起自己的浏览器，不带日常登录态）；无需浏览器的电脑操作 → 桌面自动化方式；从零做网页 → 网页 / 视觉设计类手册。

## 二、SOP（四步；简单活可合并，按当次任务加减）

1. **了解需求**：问清操作哪个网站 / 页面 / 标签、要做什么、结果怎么算完成；不可逆动作（提交 / 支付 / 删除 / 发消息）先标出来问用户。密码、短信验证码由用户本人处理。
2. **整理素材和工具**：确认工具链在位（Playwright CLI、Chrome 里已装 Playwright Extension、Chrome 默认配置已登录）；先 `playwright-cli list` 看有没有现成会话可直接复用。要沿用现有窗口、登录状态和标签页 → 连接已有 Chrome，不新开浏览器。
3. **定工作方案**：先看现有会话和标签，再决定复用会话还是 attach 新会话；连接授权、日常操作、收尾三段分清楚。详细走法看武器库预设 P01–P04（只作候选，命中先说一声）。
4. **执行与交付**：按方案做；页面用 `find` / `snapshot` 拿最新 ref 再点。交付说清做了什么、结果（页面 URL / 标题 / 关键内容 / 截图路径）。想继续复用会话就别 `detach`；要收尾按预设 P03。

## 三、指路

- 工具、官方文档 → 武器库 `chrome-browser-exp`
- 连接与授权（P01）/ 日常操作（P02）/ 保持连接与收尾（P03）/ 自动重连（P04）→ 武器库「预设」（只作候选）
- 通用浏览器自动化（独立浏览器）→ `playwright-skill` / `agent-browser`
- 阶段交接（抓页面 → 处理数据 / 截图交付 / 写手册…）→ 每个阶段开工按常驻指令 3) 重跑 `list.mjs --weapons "<这一阶段的任务>"`；选中工具块里的配套 SKILL 先读、升级配件逐项过，阶段汇报带一句
---
name: chrome-browser-exp
description: 〈Chrome浏览器操控〉的武器库：一、工具与配套（能力 × 工具矩阵 + 各工具配套）  二、预设（只作候选）
kind: experience
parent: chrome-browser
updated: 2026-12-23
---

# Chrome浏览器操控 · 武器库

> 只读当前这本主手册的武器库（别的手册的武器库不读；换手册 = 换阶段再查再读它的）。
> 装法、命令、参数看工具自己的文档 / SKILL。★ 必须用 · ○ 可选推荐 · △ 换线先问用户（档位口径见全局 `references/现场找工具.md`）。
> 预设只作候选：查到告知用户「有可选预设，要不要用」，用户点头才参考，不直接套用。
> 读法：拿当次需求对矩阵的行 → 看这一行能用谁（档位分先后、格子写分工）→ 到「各工具配套」读选中那个工具的那块。本手册直接走 Playwright CLI + Extension，不经 SKILL 层。

## 一、工具与配套

**能力 × 工具矩阵**（行 = 能力 / 需求；列 = 主工具或独立大 SKILL；格 = 档位 + 这一格它干什么 / 分工，干不了写 `—`）

| 能力（需求） | Playwright CLI（`@playwright/cli`） | Playwright Extension | Chrome（日常浏览器） | 官方 Claude in Chrome | @playwright/mcp `--extension` | 不带 `--extension` 的 Playwright MCP |
|---|---|---|---|---|---|---|
| 连日常 Chrome 已有标签并操作（attach / list / tab-list / find / click / eval / screenshot） | ★ Microsoft 官方；配 ★ Playwright Extension 用 | ★ Chrome 扩展：连接授权页、标签组、管理客户端；装在 Chrome 默认配置 Default | ★ 用户日常使用、已登录的浏览器，默认 profile 为 Default；也支持 Edge / Chromium | — | △ 经扩展连日常 Chrome 的 MCP 方式；要常驻原生工具会话、长流程探索时再考虑 | — |
| 浏览器内的 Claude 扩展 | — | — | — | ○ 需要 Anthropic 登录；没有登录时走本手册 CLI 方案 | — | — |
| 起独立 profile 浏览器 | — | — | — | — | — | ○ 控不到日常登录的 Chrome；本手册不用它；要用日常 Chrome 必须加 `--extension` |

- 选型：默认走 Playwright CLI + Extension（连用户日常 Chrome）；要常驻原生工具会话、长流程探索 → `@playwright/mcp --extension` △；不带 `--extension` 的 Playwright MCP 起独立浏览器、控不到日常登录的 Chrome；Claude in Chrome 需要 Anthropic 登录。

**各工具配套**（每个候选一块，只写一次）

**Playwright CLI（`@playwright/cli`）** ★ —— 干什么：Microsoft 官方，连日常 Chrome 的已有标签并操作：`attach` / `list` / `tab-list` / `find` / `click` / `eval` / `screenshot` 等
- 搭配：配 ★ Playwright Extension
- 文档：官方 README（https://github.com/microsoft/playwright-cli）；全局装 `npm install -g @playwright/cli@latest`；`playwright-cli --help`

**Playwright Extension** ★ —— 干什么：Chrome 扩展：连接授权页、标签组、管理客户端；装在 Chrome 默认配置 Default
- 搭配：配 Playwright CLI；扩展页与 token 在扩展图标里
- 文档：Chrome 应用店「Playwright Extension」/ 官方 Extension README（https://github.com/microsoft/playwright/tree/main/packages/extension）

**Chrome（日常浏览器）** ★ —— 干什么：用户日常使用、已登录的浏览器，默认 profile 为 Default；也支持 Edge / Chromium
- 注意：其他 profile 用 `playwright-cli list --all` 查看
- 文档：直接使用

**官方 Claude in Chrome** ○ —— 干什么：浏览器内的 Claude 扩展
- 注意：需要 Anthropic 登录；没有登录时走本手册 CLI 方案
- 文档：官方文档

**@playwright/mcp `--extension`** △ —— 干什么：经扩展连日常 Chrome 的 MCP 方式；要常驻原生工具会话、长流程探索时再考虑
- 注意：授权页同样必须选标签；本手册默认走 CLI
- 文档：官方 Playwright MCP README（https://github.com/microsoft/playwright-mcp）

**不带 `--extension` 的 Playwright MCP** ○ —— 干什么：起独立 profile 浏览器，控不到日常登录的 Chrome
- 注意：本手册不用它；要用日常 Chrome 必须加 `--extension`
- 文档：官方 Playwright MCP README

**其它（不进矩阵，按需取）**
- 通用 `playwright-skill` / `agent-browser`：起独立浏览器，不控日常 Chrome（本手册不经 SKILL 层）
- ○ Playwright MCP README：MCP 方式的配置与限制（MCP 仅作备选）——https://github.com/microsoft/playwright-mcp

## 二、预设（只作候选：查到告知用户「有可选预设」，用户选了才参考，不直接套用）

### P01 首次连接与授权

摘要：把 Playwright CLI 接到日常 Chrome 的已有标签上；首次要在授权页手动只勾目标标签。

- **适用**：还没有会话，或要重新连接一个只控目标标签的专用会话。
- **骨架（步骤 + 每步交付）**：
  1. 看现状：`playwright-cli list` / `playwright-cli list --all` 确认 profile 与现有会话（`--all` 还会列出可连的浏览器 / profile）。
  2. attach：`playwright-cli attach --extension=chrome --session=<会话名> --session-color=cyan`。等授权页点击的时间可设 `PLAYWRIGHT_MCP_CDP_TIMEOUT=300000`（默认 30 秒 → 5 分钟）；不要传 `--no-tab-group`（保留标签分组，后续才有自动恢复的基础）；会话名会作为标签组标题，颜色可选 blue / red / yellow / green / pink / purple / cyan / orange。
  3. 授权页（Chrome 打开，列出 `Tab groups` / `Tabs`）：只勾目标已有标签，确认页面显示「已选择 1 个选项卡」，再点「允许 / Allow」。什么都不勾 → 提示 “Nothing selected. The client gets a new blank tab.”，客户端得到新空白标签；客户端只能访问勾选的标签 + 自己打开的标签 + 拖进其标签组的标签；没有 CLI/MCP 参数可预选已有标签，选择只能在授权页做。
  4. Chrome 里本来没有目标标签时：允许后用 `tab-new https://...` 新建专用标签（或让客户端用新空白标签）；不要对当前活动标签直接 `goto`，会覆盖用户正在用的工作标签；想严格限权可断开后只重选这个标签重连。
  5. 交付：会话名、连上的标签。
- **适配规则**：
  - 其他 profile 用 `--cdp="extension://chrome/<profile>"` 或 `--profile-dir-name`（名字是 `chrome://version` 的 Profile Path 最后一段，如 `Profile 2`）。
  - 不想抢焦点：`attach` 可加 `--background`（或 `PLAYWRIGHT_MCP_BACKGROUND=1`，扩展 ≥0.5.0；Chrome 158+ 连授权页也在后台开）——不激活标签、不抢窗口焦点；浏览器没开时仍会新开窗口。
  - 权限边界：客户端可读浏览器级 cookie，但不能改 cookie / 授权权限（会被拒）。
- **不适用**：只跑独立自动化脚本、不需要日常登录态 → 不用本预设。

### P02 日常操作

摘要：连上之后每次操作的固定顺序。

- **适用**：会话已 attach，要在已有标签里读、点、填、截图。
- **骨架（步骤 + 每步交付）**：
  1. `playwright-cli -s=<会话名> tab-list` 看标签和 `(current)` 是哪一个；操作前先确认，避免导航错标签。
  2. `playwright-cli -s=<会话名> find "<文本>"` 或 `snapshot` 拿最新 ref → `click <ref>`；页面变了重新 find 拿新 ref 再点。
  3. 点击画布等可能由网站自动开新标签：用 `tab-select <index>` 切过去。
  4. 常用：`tab-new https://...` / `eval '() => location.href'` / `screenshot`。
  5. 交付：做了什么 + 结果（页面 URL / 标题 / 关键内容 / 截图路径）。
- **适配规则**：会话名按当次；没有目标标签时先 `tab-new`，不对当前活动标签直接 `goto`。页面里有 `chrome://`、`chrome-extension://` 或别的扩展 iframe 时 Chrome 会断开调试器、标签不可控（官方 Troubleshooting）——禁用该扩展或换 profile 后重新导航。

### P03 保持连接与收尾

摘要：让会话持续可用；结束时不关掉用户的标签。

- **适用**：要跨多次操作保持连接；或任务收尾。
- **骨架（步骤 + 每步交付）**：
  1. 不要主动 `detach`：attached 浏览器默认不会被自动断开（官方 `attach --help`：attached browsers are never detached by default）；不要显式传 `--idle-timeout` / 设 `PLAYWRIGHT_MCP_IDLE_TIMEOUT`（默认没设；设了会给 attached 会话也加空闲断开）；CLI 的 attach 起的是独立后台 daemon（detached），不依赖终端标签页挂着。
  2. 会真正断开：`detach`、`close-all`、`kill-all`、关闭 Chrome、daemon 被杀、系统重启。
  3. 收尾：想继续复用 → 保持会话开着；确需收尾 → `playwright-cli -s=<会话名> detach`，浏览器和标签保持打开。不要用 `detach --close-tabs`；MCP 不要用 `--close-tabs-on-disconnect`——两者都会关闭用户勾选的标签。
  4. 交付：会话状态（开着 / 已 detach）、标签是否保留。
- **适配规则**：MCP 连接随 MCP 服务器 / 客户端生命周期存在，客户端退出后标签组变灰但标签保留。

### P04 自动重连（了解但未配置）

摘要：服务 / 电脑重启后自动恢复同一组标签的做法与限制。

- **适用**：需要跨客户端重启或电脑重启自动续上。
- **骨架（步骤 + 每步交付）**：
  1. 在扩展的 Manage clients 页面复制 `PLAYWRIGHT_MCP_EXTENSION_TOKEN`，放进 MCP 或 CLI 的环境变量，不写进项目文件。
  2. 固定会话名 + 保留标签分组（不传 `--no-tab-group`）+ 设 `PLAYWRIGHT_MCP_RESUME_SESSION=1`（MCP 等价 `--resume-session --session-name <name>`）。
  3. 条件：扩展版本 > 0.6.0、存在唯一一个同名灰色空闲标签组。
  4. 限制：带 token 会绕过授权页、直接得到新空白标签（没有人工选标签这一步）；只有 `--resume-session` 能自动接管唯一一个同名灰色空闲组；不带 token 才在授权页手动选已有标签；没有 token、没有显式会话名或关了标签分组时 resume 不生效；`--no-tab-group` 下没有灰色组。
- **适配规则**：注意 token 属于敏感凭证；`--resume-session` 匹配的是灰组标题，用户自己建的同名灰组也可能被接管。
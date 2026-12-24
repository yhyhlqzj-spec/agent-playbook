# Claude Code + DeepSeek 接入与能力速查

> 版本和数量随更新变化，细节以官方文档与当次系统提示为准；本页给的是「接上之后哪些能用、哪些有差异、怎么自检」。

## 一、怎么接

两条路线，二选一：

1. **magpie 模型路由组**：用 magpie 把 Claude Code 接到模型路由组，模型与子代理模型都在路由组里定。
2. **DeepSeek 官方 Anthropic 端点**（官方有 Claude Code 接入文档）：
   - `ANTHROPIC_BASE_URL=https://api.deepseek.com/anthropic`
   - `ANTHROPIC_AUTH_TOKEN=<你的 key>`
   - 模型名写 `deepseek-flash[1m]`
   - 官方文档里还给了 `ANTHROPIC_MODEL` / `ANTHROPIC_DEFAULT_*` / `CLAUDE_CODE_SUBAGENT_MODEL`、effort、compact window 的写法——照它的来。

## 二、Claude Code 的能力怎么用（Claude 能力发挥）

- **skill**：Claude Code 的 skill 列表里很多条目**只有名字、没有描述**（壳的 description 预算截掉了）→ 别凭名字猜，先 `list.mjs --search "<关键词>"` 看简介；命中就这一轮用 `Skill` 工具调它。
- **延迟加载的 MCP 工具**：系统提示里只列名字（数量随版本与开关变化，如 LibTV / github / playwright / context7 等）→ 用 `ToolSearch`（`select:<名字>` 或关键词）拉 schema 再调。
- **子代理 / 工作流**：`Agent` 子代理、`Workflow` 工作流。
- **网页**：`WebSearch` / `WebFetch`。
- **`Read` 读图**：能读得出来图片里的文字。
- **hooks、插件**：按 Claude Code 自己的文档配——模型看不到配置本身，但 hook 的输出会进上下文：UserPromptSubmit hook 退出 0 时的 stdout 纯文本（或 `hookSpecificOutput.additionalContext`）会加进模型上下文；Stop hook 在 agent 要收工时触发，stdout 返回 `{"decision":"block","reason":"…"}` 可把它顶回去继续做（回执门就靠这个；`stop_hook_active` 防循环）；工具类 hook 的反馈出现在工具结果里。
- **`magpie tools` CLI 只列 magpie 自己的工具**（image / vision / web-search / memory / sessions / settings / mailbox / artifacts / calc），**不是全部 MCP 工具**——Claude Code 里的延迟工具以系统提示名单 + `ToolSearch` 为准（数量随版本变）。
- **`disable-model-invocation: true` 的 skill**：不列在名单里，`Skill` 工具也拒调（会提示让用户自己运行 `/<name>`）→ 直接告诉用户自己输入 `/<name>`。

## 三、DeepSeek 侧已知差异（以官方文档与当次实测为准）

- thinking：DeepSeek 官方现在把 adaptive 当 enabled，`budget_tokens` 忽略。
- `cache_control`：官方忽略（不报错）。
- `defer_loading` / `tool_reference`：只有 `deepseek-flash` 支持；`v4-pro` 忽略。
- Claude Code 对未知模型 ID 的 `max_tokens` 限 128000。
- `advisor`：要 Anthropic 一方端点 + feature flag，第三方网关不保证（第三方模型余额不足时可能 400 → 报 unavailable）。
- `ENABLE_TOOL_SEARCH` 的 422：老版 Claude Code 内联 tool_definition 的坑，新版已修复 → 建议用新版 Claude Code。
- 视觉：`deepseek-flash`（V4.1）有视觉，`v4-pro` 无。
- Web Search：DeepSeek 官方支持 Claude Code 的 Web Search。

## 四、自检清单

- [ ] `ToolSearch` 能拉出一个工具的 schema
- [ ] `Skill` 能调一个已装 skill
- [ ] `WebSearch` 能出带链接的结果
- [ ] `list.mjs --search "remotion 视频"` 有命中

四条都过，说明 Claude Code 壳下的基本能力接上了。
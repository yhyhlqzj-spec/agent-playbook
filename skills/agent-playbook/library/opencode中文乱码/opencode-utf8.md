---
name: opencode-utf8
description: 定位并治本 Windows 上 opencode / opencode2 聊天（ACP）路径里 shell 命令输出中文乱码——先判定是不是这一类，再装编码注入插件把子进程输出统一成 UTF-8，含验证、回滚与重启后的配置核对。
keywords: opencode 中文乱码, 中文乱码, 输出乱码, shell 输出乱码, 命令输出乱码, 中文变问号, 问号替代中文, 涓枃, gb2312, cp936, 代码页, 65001, chcp, UTF-8, OutputEncoding, PowerShell 乱码, pwsh 乱码, ACP 乱码, windows 编码, mojibake, encoding, opencode-windows-encoding
when: 在 Windows 上用 opencode / opencode2（或任何走 ACP 的 OpenCode 集成）时，聊天里执行 shell 命令、输出的中文变乱码（涓枃、?、Ĳ），而 agent 自己回复的中文正常、同一条命令在终端里也不乱。
category: 环境与排错
updated: 2026-12-11
---

# opencode 中文乱码排查与治本 · 作业手册

> 只写判定、治本和验收。具体命令与参数以你所用版本的 opencode / 插件文档为准，这里标「本机实测」的只是参考，不是版本要求。
> 工具可替换：下文用 `opencode-windows-encoding` 作参考实现，换成任何能在每条 shell 命令前注入 UTF-8 编码的等价方案都行，验收一样。

## 一、何时用

- Windows 上，opencode / opencode2 的**聊天 / ACP 路径**里跑 shell 命令，输出的中文变成 `涓枃`、`?`、`Ĳ` 一类；agent 自己回复的中文却是好的。
- 同一句命令在终端 / PTY 里跑中文正常，一到聊天里就坏。

## 二、何时不用

- **agent 自己回复的中文也乱** → 不是本手册这一类（那是模型输出 / 会话层），本手册不治。
- **终端里同样乱** → 是终端自身的编码设置，不归这里。
- 只想临时看一次中文 → 在命令前手动加编码前缀即可，不必装插件。
- 想用别的 shell 绕开（换成 Git Bash 等）→ 不推荐：会静默改写命令（转义被吃、长输出截断、失败也报成功）、猜错路径静默回退、且不能给 `shell` 传参。走本手册的注入方案。

## 三、前置条件

- Windows + opencode CLI（本机实测 opencode / opencode2 是同一份二进制，2.5.1 同样中招；pwsh 7.7.0 也一样，所以换 PowerShell 版本无效）。
- 能改 opencode 配置、能重启运行时（或重启 Orca）。
- 能跑一条 PowerShell 命令做判定。

## 四、判定：是不是这一类

1. 在 shell 里跑 `[Console]::OutputEncoding.WebName`。**`gb2312` / `cp936` = 没治；`utf-8` = 已生效。**
2. `chcp` 显示 `65001` 表示 UTF-8 代码页已注入。
3. 对照：同一条命令换终端 / PTY 路径跑，中文正常。

- 验收：能一句话说清「只有 shell 输出乱、终端不乱、agent 回复不乱」，三项都对上才是本类。

## 五、根因（一句话）

聊天 / ACP 拉起的 PowerShell **没有控制台**，`[Console]::OutputEncoding` 退回系统代码页（中文 Windows 为 cp936 / gb2312）；而 opencode 恒按 UTF-8 解码子进程输出 → 中文必坏。所以换运行时、重装、换 OpenCode 集成都无效。

## 六、治本：每条命令前注入 UTF-8

1. **装插件**（参考实现 `opencode-windows-encoding`，本机实测 v6.1.0）：
   - 跑 `opencode plugin add opencode-windows-encoding`（本机 2.5.1 自带 `plugin add / list / remove`；你的版本没有该子命令时，把插件名直接写进配置的插件数组即可）。
   - 它注册 `shell.create.before` 钩子，在每条命令前注入：
     `[Console]::OutputEncoding=[Console]::InputEncoding=[Text.Encoding]::UTF8;$OutputEncoding=[Text.Encoding]::UTF8;$env:PYTHONIOENCODING='utf-8';`
     带幂等判断（已注入不重复加），只依赖 fs / os / path，无网络、无额外执行。
   - 验收：能说清注入内容和触发点（每条 shell 命令之前）。
2. **把插件落进全局配置**：插件会写 bot 共用配置 `%APPDATA%\orca\acp-instructions-folders\<id>\opencode.json`，而 Orca 会重写这类文件；**同时**把插件名写进全局 `~/.config/opencode/opencode.json` 的 `plugins` 数组（字段名按你版本实测，本机实测为 `plugins`）。
   - 验收：全局配置里能看到插件名。
3. **重启运行时 / Orca**，然后开**新会话**。已在跑的会话不重启不生效。
   - 验收：新会话按第七节三项全过。
4. **每次 Orca 重启后核对活动配置**：Orca 可能换 `acp-instructions-folders` 下的目录名（本机实测变过）。先看环境变量 `OPENCODE_CONFIG_DIR` 指向的当前活动目录，确认其中 `opencode.json` 仍含插件名；缺了就补进全局配置并重启。
   - 验收：活动目录的配置与全局配置都含插件名，新会话编码仍是 utf-8。

## 七、验收（三项全过才算治好）

- 新会话里 `[Console]::OutputEncoding.WebName` = `utf-8`，`chcp` = `65001`。
- **不带任何编码前缀**跑 `Write-Output '中文验证一二三'`，字形正常。
- 中文报错信息也正常显示（不只是正常输出）。

## 八、回滚

- 跑 `opencode plugin remove opencode-windows-encoding`，并从全局配置移除插件名，重启运行时。

> 与本手册无关的另一件事：shell 前台命令超时（约 120000ms）后不 kill、转后台，是超时策略问题，别混进乱码排查。
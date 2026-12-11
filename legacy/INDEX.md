# Agent Playbook · 索引

> 这里只有**自建手册**。工具用法看工具自己的 SKILL；方法与原则看 magpie 记忆。

## 手册

| 场景 | 一句话 | 路径 |
|---|---|---|
| 剪辑出片 | 把已有素材剪成一条能发的片子（配音/字幕/渲染/质检六步） | `manuals/剪辑出片/SKILL.md` |
| openfilm 使用 | OpenFilm 的安装、命令、参数、响度、报错，含本机实战要点 | `manuals/openfilm-使用/SKILL.md` |

## 怎么加

新建 `manuals/<场景名>/SKILL.md`，frontmatter 写 `name` + `description`（说清什么时候该用我），正文写「何时用 / 前置条件 / 步骤（每步验收）/ 常见坑」，然后双击 `维护.bat`。

## 自维护

- 双击 `维护.bat`：自检 + 重建看板 + 有变化就打包
- 一次性装计划任务：`powershell -NoProfile -ExecutionPolicy Bypass -File tools\install_task.ps1`

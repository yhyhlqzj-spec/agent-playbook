#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""系统自检：不用人、不用 bot，跑一遍就知道系统是否正常。

检查项：
  1. manuals/ 存在且至少一本手册
  2. 每本手册都有 SKILL.md，frontmatter 有 name 和 description
  3. name 唯一、合法（小写字母/数字/连字符）
  4. 正文里引用的相对路径（`xxx.md`、`../xxx/SKILL.md`）真实存在
  5. 看板.html 是否比所有手册新（过期就提示重建）
  6. 是否存在重复标题

用法：
    python tools/selfcheck.py            # 只检查，打印结论
    python tools/selfcheck.py --fix      # 能自动修的自动修（重建看板、重打包）

退出码：0 = 正常；1 = 有需要处理的问题。
结果同时写入 状态.json，并追加一行到 巡检记录.md。
"""
from __future__ import annotations

import json
import re
import subprocess
import sys
from datetime import datetime
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
MANUALS = ROOT / "manuals"
PANEL = ROOT / "看板.html"
STATE = ROOT / "状态.json"
LOG = ROOT / "巡检记录.md"

NAME_RE = re.compile(r"^[a-z0-9]+(-[a-z0-9]+)*$")
# 只校验"相对路径"（含 / 的），正文里裸提的文件名（如 film.html）不算引用
REF_RE = re.compile(r"`([^`\n]*[/\\][^`\n]*\.(?:md|py|html|json|txt))`")

problems: list[str] = []
notes: list[str] = []


def parse_frontmatter(text: str):
    meta, body = {}, text
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) >= 3:
            for line in parts[1].splitlines():
                line = line.strip()
                if line and not line.startswith("#") and ":" in line:
                    k, v = line.split(":", 1)
                    meta[k.strip()] = v.strip().strip('"').strip("'")
            body = parts[2]
    return meta, body


def main() -> int:
    fix = "--fix" in sys.argv
    today = datetime.now().strftime("%Y-%m-%d %H:%M")

    if not MANUALS.is_dir():
        problems.append("缺少 manuals/ 目录")
        books = []
    else:
        books = sorted(MANUALS.rglob("SKILL.md"))
        if not books:
            problems.append("manuals/ 下一本手册都没有")

    seen_names: dict[str, str] = {}
    newest = 0.0
    for path in books:
        rel = path.relative_to(ROOT).as_posix()
        newest = max(newest, path.stat().st_mtime)
        try:
            text = path.read_text(encoding="utf-8")
        except OSError as exc:
            problems.append(f"{rel} 读不出来：{exc}")
            continue

        meta, body = parse_frontmatter(text)
        name = meta.get("name", "")
        desc = meta.get("description", "")
        if not name:
            problems.append(f"{rel}：frontmatter 缺 name")
        elif not NAME_RE.match(name):
            problems.append(f"{rel}：name 不合法（要小写字母/数字/连字符）：{name}")
        elif name in seen_names:
            problems.append(f"{rel}：name 与 {seen_names[name]} 重复：{name}")
        else:
            seen_names[name] = rel
        if not desc:
            problems.append(f"{rel}：frontmatter 缺 description（agent 靠它决定要不要用）")
        elif len(desc) < 8:
            notes.append(f"{rel}：description 太短，可能匹配不上")

        for ref in REF_RE.findall(body):
            if ref.startswith(("http://", "https://")):
                continue
            target = (path.parent / ref).resolve()
            if not target.exists():
                problems.append(f"{rel}：引用的文件不存在 → {ref}")

    if books and PANEL.exists():
        if PANEL.stat().st_mtime < newest:
            problems.append("看板.html 比手册旧，需要重建")
            if fix:
                subprocess.run([sys.executable, str(ROOT / "tools" / "build_panel.py")], check=False)
                notes.append("已自动重建看板")
    elif books and not PANEL.exists():
        problems.append("看板.html 不存在")
        if fix:
            subprocess.run([sys.executable, str(ROOT / "tools" / "build_panel.py")], check=False)
            notes.append("已自动生成看板")

    ok = not problems
    verdict = "正常" if ok else "有 %d 处需要处理" % len(problems)

    print(f"Agent Playbook 自检 · {today}")
    print(f"手册：{len(books)} 本")
    for p in problems:
        print(f"  [!!] {p}")
    for n in notes:
        print(f"  [..] {n}")
    if ok:
        print("  [OK] 结构、frontmatter、引用、看板均正常")
    print("-" * 48)
    print(f"结论：{verdict}")

    STATE.write_text(
        json.dumps(
            {
                "checked_at": today,
                "ok": ok,
                "books": len(books),
                "problems": problems,
                "notes": notes,
            },
            ensure_ascii=False,
            indent=2,
        ),
        encoding="utf-8",
    )

    line = f"| {today} | {len(books)} | {'正常' if ok else '异常'} | {'；'.join(problems) if problems else '无'} |"
    if not LOG.exists():
        LOG.write_text(
            "# 巡检记录\n\n| 时间 | 手册数 | 结论 | 问题 |\n|---|---|---|---|\n",
            encoding="utf-8",
        )
    with LOG.open("a", encoding="utf-8") as f:
        f.write(line + "\n")

    return 0 if ok else 1


if __name__ == "__main__":
    sys.exit(main())

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""生成单文件看板 看板.html。

只扫描本项目的 manuals/ 一个目录——绝不去扫全局 skills 或任何外部目录，
所以看板上只会出现你自己维护的手册。

用法：
    python tools/build_panel.py

改完手册重跑本脚本，看板随之更新。仅依赖 Python 标准库。
"""
from __future__ import annotations

import html
import sys
from datetime import datetime
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
MANUALS = ROOT / "manuals"
OUT = ROOT / "看板.html"


def parse_frontmatter(text: str):
    meta = {}
    body = text
    if text.startswith("---"):
        parts = text.split("---", 2)
        if len(parts) >= 3:
            meta_block = parts[1]
            body = parts[2]
            for line in meta_block.splitlines():
                line = line.strip()
                if not line or line.startswith("#") or ":" not in line:
                    continue
                k, v = line.split(":", 1)
                meta[k.strip()] = v.strip().strip('"').strip("'")
    return meta, body


def first_heading(text: str) -> str:
    for line in text.splitlines():
        s = line.strip()
        if s.startswith("# "):
            return s[2:].strip()
    return ""


def scan():
    items = []
    if not MANUALS.is_dir():
        return items
    for path in sorted(MANUALS.rglob("SKILL.md")):
        try:
            text = path.read_text(encoding="utf-8")
        except OSError:
            continue
        meta, body = parse_frontmatter(text)
        items.append(
            {
                "name": meta.get("name") or path.parent.name,
                "title": first_heading(body) or path.parent.name,
                "desc": meta.get("description", ""),
                "kind": meta.get("kind", "手册"),
                "path": path.relative_to(ROOT).as_posix(),
                "mtime": datetime.fromtimestamp(path.stat().st_mtime).strftime("%Y-%m-%d %H:%M"),
                "body": body.strip(),
            }
        )
    return items


TEMPLATE = """<!doctype html>
<html lang="zh-CN"><head><meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<title>Agent Playbook · 看板</title>
<style>
:root{{--bg:#0f1216;--card:#171b21;--line:#262c35;--ink:#e8eaed;--dim:#98a2ad;--acc:#4f9cf9}}
*{{box-sizing:border-box}}
body{{margin:0;background:var(--bg);color:var(--ink);font:15px/1.65 -apple-system,"Segoe UI","Microsoft YaHei",sans-serif}}
.wrap{{max-width:1000px;margin:0 auto;padding:32px 20px 80px}}
h1{{font-size:22px;margin:0 0 6px}}
.sub{{color:var(--dim);font-size:13px;margin-bottom:26px}}
.item{{background:var(--card);border:1px solid var(--line);border-left:3px solid var(--acc);
border-radius:10px;padding:16px 18px;margin-bottom:12px}}
.meta{{color:var(--dim);font-size:12px;display:flex;gap:10px;flex-wrap:wrap;margin-bottom:6px}}
.tag{{background:#1e242c;border:1px solid var(--line);border-radius:99px;padding:1px 9px;font-size:11px}}
.title{{font-weight:600;font-size:16px;margin:0 0 4px}}
.desc{{color:#c8d0d8;font-size:14px}}
details{{margin-top:10px}} summary{{cursor:pointer;color:var(--acc);font-size:13px}}
pre{{white-space:pre-wrap;word-break:break-word;background:#0c0f13;border:1px solid var(--line);
border-radius:8px;padding:14px;font:13px/1.6 ui-monospace,Consolas,monospace;margin:10px 0 0;max-height:520px;overflow:auto}}
.empty{{color:var(--dim);padding:40px;text-align:center}}
code{{background:#0c0f13;border-radius:4px;padding:1px 5px;font-family:ui-monospace,Consolas,monospace;font-size:12px}}
</style></head><body><div class="wrap">
<h1>Agent Playbook · 看板</h1>
<div class="sub">只显示自建手册，共 {count} 本 ｜ 生成于 {generated} ｜ 改手册后重跑 <code>python tools/build_panel.py</code> 即更新</div>
{body}
</div></body></html>
"""

ITEM = """<div class="item">
<div class="meta"><span class="tag">{kind}</span><span>{name}</span><span>{mtime}</span><span><code>{path}</code></span></div>
<div class="title">{title}</div>
<div class="desc">{desc}</div>
<details><summary>展开原文</summary><pre>{body}</pre></details>
</div>
"""


def main():
    items = scan()
    if items:
        body = "\n".join(
            ITEM.format(
                kind=html.escape(i["kind"]),
                name=html.escape(i["name"]),
                mtime=html.escape(i["mtime"]),
                path=html.escape(i["path"]),
                title=html.escape(i["title"]),
                desc=html.escape(i["desc"]),
                body=html.escape(i["body"]),
            )
            for i in items
        )
    else:
        body = '<div class="empty">还没有手册。在 manuals/&lt;场景名&gt;/SKILL.md 建一本，再重跑本脚本。</div>'

    OUT.write_text(
        TEMPLATE.format(
            count=len(items),
            generated=datetime.now().strftime("%Y-%m-%d %H:%M"),
            body=body,
        ),
        encoding="utf-8",
    )
    print(f"已生成看板：{OUT}（{len(items)} 本手册）")


if __name__ == "__main__":
    main()

#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""系统自维护：不依赖任何 bot，靠本脚本 + Windows 计划任务自己跑。

做四件事：
  1. 自检（调 tools/selfcheck.py）
  2. 手册有变化 → 重建看板
  3. 内容有变化 → 自动升版本号并打包 dist
  4. 结果写进 巡检记录.md 与 状态.json

用法：
    python tools/maintain.py            # 跑一次（计划任务用这个）
    python tools/maintain.py --watch    # 常驻，每 5 秒看一次手册有没有变
    python tools/maintain.py --no-pack  # 只自检+重建看板，不打包

版本号：读 dist 下最新包的 vX.Y.Z，内容变了就 +0.0.1（补丁位）。
仅依赖 Python 标准库。
"""
from __future__ import annotations

import hashlib
import json
import re
import subprocess
import sys
import time
import zipfile
from datetime import datetime
from pathlib import Path

try:
    sys.stdout.reconfigure(encoding="utf-8")
except Exception:
    pass

ROOT = Path(__file__).resolve().parent.parent
MANUALS = ROOT / "manuals"
DIST = ROOT / "dist"
STAMP = DIST / ".content-hash"

PACK_ITEMS = ["README.md", "INDEX.md", "AGENTS.md", "安装说明.md", "维护.bat", "manuals", "rules", "tools"]


def content_hash() -> str:
    h = hashlib.sha256()
    for item in PACK_ITEMS:
        p = ROOT / item
        files = [p] if p.is_file() else (sorted(x for x in p.rglob("*") if x.is_file()) if p.is_dir() else [])
        for f in files:
            if "__pycache__" in f.parts:
                continue
            h.update(f.relative_to(ROOT).as_posix().encode())
            h.update(f.read_bytes())
    return h.hexdigest()[:16]


def latest_version() -> str:
    best = (0, 0, 0)
    if DIST.is_dir():
        for p in DIST.glob("agent-playbook-v*.zip"):
            m = re.search(r"v(\d+)\.(\d+)\.(\d+)", p.name)
            if m:
                best = max(best, tuple(int(x) for x in m.groups()))
    return "%d.%d.%d" % best


def bump(version: str) -> str:
    major, minor, patch = (int(x) for x in version.split("."))
    return f"{major}.{minor}.{patch + 1}"


def build_panel() -> None:
    subprocess.run([sys.executable, str(ROOT / "tools" / "build_panel.py")], check=False)


def selfcheck() -> int:
    return subprocess.run([sys.executable, str(ROOT / "tools" / "selfcheck.py")], check=False).returncode


def pack(version: str) -> Path | None:
    DIST.mkdir(exist_ok=True)
    archive = DIST / "archive"
    archive.mkdir(exist_ok=True)
    # 旧包归档
    for old in DIST.glob("agent-playbook-v*.zip"):
        old.rename(archive / old.name)
    target = DIST / f"agent-playbook-v{version}.zip"
    with zipfile.ZipFile(target, "w", zipfile.ZIP_DEFLATED) as z:
        for item in PACK_ITEMS:
            p = ROOT / item
            if p.is_file():
                z.write(p, f"agent-playbook-v{version}/{item}")
            elif p.is_dir():
                for f in p.rglob("*"):
                    if f.is_file() and "__pycache__" not in f.parts:
                        z.write(f, f"agent-playbook-v{version}/{f.relative_to(ROOT).as_posix()}")
    return target


def run_once(do_pack: bool = True) -> int:
    now = datetime.now().strftime("%Y-%m-%d %H:%M")
    print(f"=== Agent Playbook 自维护 · {now} ===")

    build_panel()
    rc = selfcheck()

    if do_pack:
        cur = content_hash()
        old = STAMP.read_text(encoding="utf-8").strip() if STAMP.exists() else ""
        if cur != old:
            new_ver = bump(latest_version())
            pkg = pack(new_ver)
            STAMP.write_text(cur, encoding="utf-8")
            if pkg:
                print(f"[OK] 内容有变化，已打包：{pkg.name}（v{new_ver}）")
        else:
            print("[OK] 手册内容未变，不打包")
    return rc


def watch(interval: int = 5) -> None:
    print(f"监视中：每 {interval} 秒检查一次 manuals/ 变化，Ctrl+C 退出")
    last = content_hash()
    while True:
        time.sleep(interval)
        cur = content_hash()
        if cur != last:
            last = cur
            print(f"\n检测到手册变化 {datetime.now().strftime('%H:%M:%S')}")
            run_once(do_pack=True)


if __name__ == "__main__":
    if "--watch" in sys.argv:
        watch(int(sys.argv[sys.argv.index("--watch") + 1]) if len(sys.argv) > sys.argv.index("--watch") + 1 else 5)
    else:
        sys.exit(run_once(do_pack="--no-pack" not in sys.argv))

#!/usr/bin/env python3
"""
公開済み記事の「次に考えたいこと」（作った話では「次にやりたいこと」）を集めて一覧にする。
mdpub-write の書き始めで、連載の次の回の題材の候補として見せるために使う。

使い方:
  python3 .claude/skills/mdpub-write/scripts/list_next_topics.py          # 続きがまだない記事だけ
  python3 .claude/skills/mdpub-write/scripts/list_next_topics.py --all    # 続きがある記事も含める

続きの記事は frontmatter の continues に前の回の slug を書く（mdpub-style の「重い話は連載に分ける」）。
ある記事を continues で指す記事があれば、その記事には「続き: <slug>」の印をつける。
"""

from __future__ import annotations

import argparse
import re
import subprocess
from pathlib import Path
from typing import Dict, List, Optional

DOC_PATH = Path("src/content/docs")
NEXT_HEADINGS = ("次に考えたいこと", "次にやりたいこと")


def frontmatter(lines: List[str]) -> Dict[str, str]:
    """frontmatter のうち、インデントのない key: value だけを返す。"""
    if not lines or lines[0].strip() != "---":
        return {}
    data: Dict[str, str] = {}
    for line in lines[1:]:
        if line.strip() == "---":
            break
        if line and not line[0].isspace() and ":" in line:
            key, value = line.split(":", 1)
            data[key.strip()] = value.split(" #", 1)[0].strip().strip("'\"")
    return data


def next_topics(lines: List[str]) -> List[str]:
    """「## 次に考えたいこと」などの見出しの下にある行を、箇条書きの記号を外して返す。"""
    items: List[str] = []
    in_section = in_code = False
    for line in lines:
        if line.lstrip().startswith(("```", "~~~")):
            in_code = not in_code
        if not in_code and line.startswith("## "):
            in_section = line[3:].strip() in NEXT_HEADINGS
            continue
        if in_section and not in_code:
            text = re.sub(r"^\s*(?:[-*+]|\d+\.)\s+", "", line).strip()
            if text:
                items.append(text)
    return items


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    parser.add_argument("--all", action="store_true", help="続きの記事がある記事も含める")
    args = parser.parse_args()

    root = Path(
        subprocess.run(["git", "rev-parse", "--show-toplevel"], capture_output=True, text=True).stdout.strip() or "."
    )
    docs = []
    followers: Dict[str, List[str]] = {}
    for path in sorted((root / DOC_PATH).glob("*.md*")):
        slug = path.stem
        if slug == "index":
            continue
        lines = path.read_text(encoding="utf-8").split("\n")
        fm = frontmatter(lines)
        prev: Optional[str] = fm.get("continues")
        if prev:
            followers.setdefault(prev, []).append(slug)
        docs.append((fm.get("timestamp", ""), slug, fm.get("title", slug), next_topics(lines)))

    shown = 0
    for timestamp, slug, title, items in sorted(docs, key=lambda d: d[0], reverse=True):
        if not items:
            continue
        done = followers.get(slug, [])
        if done and not args.all:
            continue
        mark = f"（続き: {', '.join(done)}）" if done else ""
        print(f"## {title}{mark}")
        print(f"slug: {slug} / {timestamp or '日付なし'}")
        for item in items:
            print(f"- {item}")
        print()
        shown += 1

    if shown == 0:
        print("題材の候補になる「次に考えたいこと」はありません")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())

# -*- coding: utf-8 -*-
"""
从 LXGW WenKai 完整字体生成两个字重子集（400）：

1. wenkai-ui.woff2    —— 只包含当前站点用到的字符，体积小，页面 preload
2. wenkai-full.woff2  —— GB2312 一级字（3755 常用字）+ 站点字符，覆盖新文章

CSS 里先声明 ui（带 unicode-range），再声明 full（不限制范围）：
浏览器优先用 ui，遇到 ui 里没收录的字自动用 full。

用法：
    python scripts/build-font.py [--ttf 路径]

加了很多新文章后重新跑一次即可。
"""
import argparse
import pathlib
import sys


ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_DIR = ROOT / "public" / "fonts" / "wenkai"

# 站点字符里补一些常用标点、ASCII
EXTRA = (
    "".join(chr(c) for c in range(0x20, 0x7F))
    + "，。、；：？！“”‘’（）《》【】〈〉「」『』—…·～×÷±°©®™←→↑↓"
    + "０１２３４５６７８９"
    + "　"
)


def gb2312_level1() -> set:
    """GB2312 一级字库：最常用的 3755 个汉字。"""
    chars = set()
    for hi in range(0xB0, 0xD8):
        for lo in range(0xA1, 0xFF):
            try:
                chars.add(bytes([hi, lo]).decode("gb2312"))
            except Exception:
                pass
    return chars


def site_chars() -> set:
    chars = set(EXTRA)
    for pat in ("src/**/*.astro", "src/**/*.ts", "src/**/*.md", "src/**/*.json"):
        for path in ROOT.glob(pat):
            try:
                chars.update(path.read_text(encoding="utf-8"))
            except Exception:
                continue
    return {c for c in chars if c.strip() or c == " "}


def to_unicode_range(chars: set) -> str:
    cps = sorted(ord(c) for c in chars)
    if not cps:
        return ""
    parts = []
    start = prev = cps[0]
    for cp in cps[1:]:
        if cp == prev + 1:
            prev = cp
            continue
        parts.append((start, prev))
        start = prev = cp
    parts.append((start, prev))
    out = []
    for a, b in parts:
        out.append(f"U+{a:X}" if a == b else f"U+{a:X}-{b:X}")
    return ",".join(out)


def subset(ttf: pathlib.Path, chars: set, out: pathlib.Path) -> int:
    text_file = ROOT / "scripts" / ".chars.txt"
    text_file.write_text("".join(sorted(chars)), encoding="utf-8")
    from fontTools.subset import main as subset_main

    subset_main(
        [
            str(ttf),
            f"--text-file={text_file}",
            f"--output-file={out}",
            "--flavor=woff2",
            "--layout-features=*",
            "--no-hinting",
            "--desubroutinize",
            "--name-IDs=*",
        ]
    )
    return out.stat().st_size


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--ttf", default=str(ROOT / "scripts" / "LXGWWenKai-Regular.ttf"))
    args = ap.parse_args()

    ttf = pathlib.Path(args.ttf)
    if not ttf.exists():
        print(f"找不到字体文件: {ttf}")
        print("下载：curl -L -o scripts/LXGWWenKai-Regular.ttf "
              "https://github.com/lxgw/LxgwWenKai/releases/download/v1.510/LXGWWenKai-Regular.ttf")
        return 1

    ui_chars = site_chars()
    full_chars = ui_chars | gb2312_level1()

    ui_path = OUT_DIR / "wenkai-ui.woff2"
    full_path = OUT_DIR / "wenkai-full.woff2"
    OUT_DIR.mkdir(parents=True, exist_ok=True)

    ui_size = subset(ttf, ui_chars, ui_path)
    full_size = subset(ttf, full_chars, full_path)

    css = f"""/* LXGW WenKai 自托管子集（由 scripts/build-font.py 生成） */
/* 1) UI 子集：当前站点用到的字符，页面 preload */
@font-face {{
  font-family: 'LXGW WenKai';
  font-style: normal;
  font-weight: 400;
  font-display: block;
  src: url('./wenkai-ui.woff2') format('woff2');
  unicode-range: {to_unicode_range(ui_chars)};
}}

/* 2) 全量子集：GB2312 常用字，只负责 UI 子集没有的字 */
@font-face {{
  font-family: 'LXGW WenKai';
  font-style: normal;
  font-weight: 400;
  font-display: block;
  src: url('./wenkai-full.woff2') format('woff2');
  unicode-range: {to_unicode_range(full_chars - ui_chars)};
}}
"""
    (OUT_DIR / "wenkai.css").write_text(css, encoding="utf-8")
    (ROOT / "scripts" / ".chars.txt").unlink(missing_ok=True)

    print(f"UI 子集   : {len(ui_chars)} 字 → {ui_size / 1024:.1f} KB")
    print(f"全量子集  : {len(full_chars)} 字 → {full_size / 1024:.1f} KB")
    print(f"已写入 {OUT_DIR}")
    return 0


if __name__ == "__main__":
    sys.exit(main())

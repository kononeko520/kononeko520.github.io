# -*- coding: utf-8 -*-
"""
从 LXGW WenKai 完整字体中裁剪出本站用到的字符，生成单个 woff2。

用法：
    python scripts/build-font.py [--ttf 路径] [--out 输出路径]

换字体 / 加了很多新文章后重新跑一次即可。
"""
import argparse
import pathlib
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

# 额外保留：ASCII、常用中英文标点、数字、常见符号
EXTRA = (
    "".join(chr(c) for c in range(0x20, 0x7F))
    + "，。、；：？！“”‘’（）《》【】〈〉「」『』—…·～×÷±°©®™←→↑↓"
    + "０１２３４５６７８９"
    + "　"
)


def collect_chars() -> str:
    chars = set(EXTRA)
    patterns = [
        "src/**/*.astro",
        "src/**/*.ts",
        "src/**/*.md",
        "src/**/*.json",
    ]
    for pat in patterns:
        for path in ROOT.glob(pat):
            try:
                text = path.read_text(encoding="utf-8")
            except Exception:
                continue
            chars.update(text)
    # 去掉控制字符和空白
    chars = {c for c in chars if c.strip() or c == " "}
    return "".join(sorted(chars))


def main() -> int:
    ap = argparse.ArgumentParser()
    ap.add_argument("--ttf", default=str(ROOT / "scripts" / "LXGWWenKai-Regular.ttf"))
    ap.add_argument("--out", default=str(ROOT / "public" / "fonts" / "wenkai" / "wenkai-site.woff2"))
    args = ap.parse_args()

    ttf = pathlib.Path(args.ttf)
    if not ttf.exists():
        print(f"找不到字体文件: {ttf}")
        return 1

    chars = collect_chars()
    text_file = ROOT / "scripts" / ".chars.txt"
    text_file.write_text(chars, encoding="utf-8")
    print(f"收集到 {len(chars)} 个字符")

    out = pathlib.Path(args.out)
    out.parent.mkdir(parents=True, exist_ok=True)

    from fontTools.subset import main as subset_main

    argv = [
        str(ttf),
        f"--text-file={text_file}",
        f"--output-file={out}",
        "--flavor=woff2",
        "--layout-features=*",
        "--no-hinting",
        "--desubroutinize",
        "--name-IDs=*",
    ]
    subset_main(argv)
    print(f"已生成 {out} ({out.stat().st_size / 1024:.1f} KB)")
    return 0


if __name__ == "__main__":
    sys.exit(main())

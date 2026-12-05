"""把 src/ 打包成 Toy 可上传的 dist/：一个 index.html（CSS 和 JS 全部内联）加 assets/。

用法：python build.py
只用 Python 标准库。
"""
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent
SRC = ROOT / "src"
DIST = ROOT / "dist"
ASSETS = ROOT / "assets"

# 顺序有依赖：core → data → platform
JS_FILES = [
    "core/url.js",
    "core/inline.js",
    "core/i18n.js",
    "core/browser.js",
    "data/urls.js",
    "data/toy-config.js",
    "data/legacy-links.js",
    "legacy/pages.js",
    "legacy/scripts.js",
    "data/pages/forum.js",
    "data/pages/yearbook.js",
    "data/pages/news.js",
    "data/pages/legacy.js",
    "data/scenes/opening.js",
    "data/yearbook-search.js",
    "data/sites.js",
    "data/components.js",
    "platform/toy/storage.js",
    "platform/toy/sdk.js",
    "platform/toy/cloud.js",
    "platform/toy/features.js",
    "platform/toy/scene.js",
    "platform/toy/legacy.js",
    "platform/toy/view.js",
    "platform/toy/main.js",
]
CSS_FILES = ["platform/toy/style.css"] + sorted(
    str(p.relative_to(SRC)).replace("\\", "/") for p in (SRC / "platform/toy/themes").glob("*.css")
) + ["platform/toy/legacy-fixes.css", "platform/toy/features.css"]
SHELL = "platform/toy/shell.html"

# Toy 规定：入口 index.html 解压后不超过 1 MB，超出无法发布
ENTRY_LIMIT = 1024 * 1024
WARN_AT = int(ENTRY_LIMIT * 0.8)


def read(rel):
    return (SRC / rel).read_text(encoding="utf-8")


def main():
    js = "\n;\n".join(read(f) for f in JS_FILES)
    css = "\n".join(read(f) for f in CSS_FILES)

    if re.search(r"</script", js, re.I):
        sys.exit("错误：JS 里出现了 </script，会截断内联脚本。")

    shell = read(SHELL)
    html = shell.replace("/*__CSS__*/", css).replace("/*__JS__*/", js)

    # Toy 运行在 /toy/<slug>/ 下，以 / 开头的资源路径会白屏
    bad = re.findall(r"""(?:src|href)\s*=\s*["']/(?!/)[^"']*|url\(\s*["']?/(?!/)[^)"']*""", html)
    if bad:
        sys.exit("错误：发现根路径资源引用，请改成相对路径：\n  " + "\n  ".join(bad[:10]))

    if DIST.exists():
        shutil.rmtree(DIST)
    DIST.mkdir()
    out = DIST / "index.html"
    out.write_text(html, encoding="utf-8")

    if ASSETS.exists() and any(ASSETS.iterdir()):
        shutil.copytree(ASSETS, DIST / "assets")

    size = out.stat().st_size
    print(f"dist/index.html  {size / 1024:.1f} KB / 1024 KB")
    if size > ENTRY_LIMIT:
        sys.exit("错误：index.html 超过 1 MB，Toy 会拒绝发布。把大段数据或图片移到 assets/。")
    if size > WARN_AT:
        print("注意：index.html 已超过上限的 80%。")


if __name__ == "__main__":
    main()

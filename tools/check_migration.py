"""核对迁移是否完整：原版的每个页面、脚本、存档键、资源，在新版里都有着落。

用法：python tools/check_migration.py <原版项目目录>
需要 Node.js（用来加载新版的数据层）。全部通过时退出码为 0。
"""
import json
import pathlib
import re
import subprocess
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent

# 改写成块格式的页面 → 新版的网址键名
HANDWRITTEN = {
    "index.html": "forumThread",
    "school.html": "school",
    "03-photo-submit-notice.html": "photoNotice",
    "04-stop-maintenance-notice.html": "rumorNotice",
    "ending-minus-one.html": "endingMinusOne",
}
# 由新框架接管、不需要迁移的原版脚本
REPLACED_SCRIPTS = {
    "i18n.js": "语言包加载（Toy 版只有中文，文案直接写在数据里）",
    "pagination.js": "页码（platform/toy/legacy.js 的 addPageIndex，数据在 legacy-links.js）",
    "image-cache.js": "图片缓存（Toy 平台负责）",
    "service-worker.js": "离线缓存（Toy 不支持 Service Worker）",
    "search.js": "同窗录检索和留言簿（data/yearbook-search.js + components.js）",
    "input-history.js": "输入历史（同窗录用 components.js；后台页仍运行原版脚本）",
    "opening-intro.js": "开场介绍（data/scenes/opening.js + platform/toy/scene.js）",
}

NODE_DUMP = r"""
const path = require('path');
const R = process.argv[1];
global.VBU = require(path.join(R, 'src/data/urls.js'));
global.VBLegacyLinks = require(path.join(R, 'src/data/legacy-links.js'));
global.VBLegacyPages = require(path.join(R, 'src/legacy/pages.js'));
global.VBPagesForum = require(path.join(R, 'src/data/pages/forum.js'));
global.VBPagesYearbook = require(path.join(R, 'src/data/pages/yearbook.js'));
global.VBPagesNews = require(path.join(R, 'src/data/pages/news.js'));
global.VBPagesLegacy = require(path.join(R, 'src/data/pages/legacy.js'));
global.VBSceneOpening = require(path.join(R, 'src/data/scenes/opening.js'));
const S = require(path.join(R, 'src/data/sites.js'));
const Search = require(path.join(R, 'src/data/yearbook-search.js'));
const hrefs = [];
['公告','林若萱','窗下的花朵','冷血的暴君','逝去的生命','教室里的星星','黑箱','赫伊希尔','福安饭','相册','折棠','管理员','林媛',
 '学生','梁致远','魏兆','方砚','张宇航','admin','本2兔','大毛','哈希','煎饼','许知夏','幽灵','奥摩耶他'].forEach(q => {
  Search.run(q, 'zh').results.forEach(r => { if (r.href) hrefs.push(r.href); });
});
console.log(JSON.stringify({
  urls: global.VBU,
  files: global.VBLegacyLinks.files,
  aliases: Object.keys(global.VBLegacyLinks.storageAliases),
  pages: Object.keys(S.pages),
  legacy: global.VBLegacyPages,
  searchHrefs: [...new Set(hrefs)]
}));
"""


def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1]).resolve()
    data = json.loads(subprocess.check_output(["node", "-e", NODE_DUMP, str(ROOT)], text=True))
    U, files, pages, legacy = data["urls"], data["files"], set(data["pages"]), data["legacy"]
    problems = []
    report = []

    # 1. 页面
    originals = ["index.html", "school.html", "admin.html"] + sorted(p.name for p in (src / "pages").glob("*.html"))
    for name in originals:
        if name in HANDWRITTEN:
            url = U[HANDWRITTEN[name]]
            how = "改写为块格式"
        elif name in legacy:
            url = files.get(name)
            how = "原版页面运行"
        else:
            problems.append(f"页面未迁移：{name}")
            continue
        if not url or url not in pages:
            problems.append(f"页面没有注册网址：{name} → {url}")
            continue
        report.append(f"  {name:40s} {url:48s} {how}")

    # 2. 链接目标
    for name, url in files.items():
        if url not in pages:
            problems.append(f"链接表里的网址没有页面：{name} → {url}")
    for href in data["searchHrefs"]:
        if href not in pages:
            problems.append(f"同窗录检索结果指向不存在的页面：{href}")

    # 3. 脚本
    needed = {s for p in legacy.values() for s in p["scripts"] if not s.startswith("inline:")}
    for js in sorted(p.name for p in src.glob("*.js")):
        if js in needed:
            continue
        if js in REPLACED_SCRIPTS:
            continue
        problems.append(f"原版脚本没有着落：{js}")

    # 4. 存档键：原版写入的每个 localStorage 键，在新版要么是别名标记，要么由原版脚本原样读写
    legacy_code = (ROOT / "src/legacy/scripts.js").read_text(encoding="utf-8")
    keys = set()
    for f in list(src.glob("*.js")) + list((src / "pages").glob("*.html")):
        text = f.read_text(encoding="utf-8")
        keys.update(re.findall(r'localStorage\.setItem\(\s*["\']([^"\']+)["\']', text))
    keys.update(re.findall(r'"(zhetang6_[a-z0-9_]+)"', (src / "choice-summary.js").read_text(encoding="utf-8")))
    for key in sorted(keys):
        if key in data["aliases"]:
            continue
        if key in legacy_code:
            continue
        problems.append(f"存档键没有着落：{key}")

    # 5. 资源
    text = (ROOT / "src/legacy/pages.js").read_text(encoding="utf-8") + legacy_code + \
        (ROOT / "src/platform/toy/themes/legacy.css").read_text(encoding="utf-8")
    for d in ["src/data", "src/data/pages"]:
        for f in (ROOT / d).glob("*.js"):
            text += f.read_text(encoding="utf-8")
    for ref in sorted(set(re.findall(r"assets/([A-Za-z0-9_.-]+)", text)) - {"xxx"}):
        if not (ROOT / "assets" / ref).exists():
            problems.append(f"缺少资源：assets/{ref}")

    print("页面对照：")
    print("\n".join(report))
    print(f"\n原版页面 {len(originals)} 个，已迁移 {len(report)} 个；原版存档键 {len(keys)} 个。")
    if problems:
        print("\n问题：")
        print("\n".join("  - " + p for p in problems))
        sys.exit(1)
    print("全部通过。")


if __name__ == "__main__":
    main()

"""从原版《同窗录》项目导入剩余页面，生成 Toy 版可用的源文件。

用法：python tools/import_legacy.py <原版项目目录>

生成：
  src/legacy/pages.js        每个原版页面的正文 HTML、body class、标题、脚本列表
  src/legacy/scripts.js      原版脚本，每个包成一个函数，由 platform/toy/legacy.js 提供运行环境
  src/platform/toy/themes/legacy.css   原版 styles.css + pancake-control.css，限定在 .vb-legacy 内
  assets/                    页面用到的图片、视频、字体（扁平存放）

已经手工迁移成块格式的页面（论坛帖、同窗录首页、公告 03/04、结局 -1）不在这里处理。
只保留中文：原版的法语翻译在 locales/fr，以后做外文版时再接入。
"""
import json
import pathlib
import re
import shutil
import sys

ROOT = pathlib.Path(__file__).resolve().parent.parent
OUT_LEGACY = ROOT / "src" / "legacy"
OUT_CSS = ROOT / "src" / "platform" / "toy" / "themes" / "legacy.css"
ASSETS = ROOT / "assets"

# 已手工迁移的页面
DONE = {"index.html", "school.html", "03-photo-submit-notice.html",
        "04-stop-maintenance-notice.html", "ending-minus-one.html"}

# 不导入的脚本：语言包加载、页码、图片缓存都由新框架负责
SKIP_SCRIPTS = {"i18n.js", "pagination.js", "image-cache.js"}

# 手机版措辞（Toy 版只在触屏上玩）
MOBILE_TEXT = {
    "点击鼠标左键继续": "轻触屏幕继续",
}

# Toy 平台规则：不能跳转站外、不能出现第三方收款（爱发电等）。
# 作者的话里的站外链接改成平台动作（toy:home 个人主页 / toy:space B站空间 / toy:share 分享，
# 由 platform/toy/features.js 处理），爱发电那一句去掉。
TOY_LINKS = [
    ('<a href="https://bentootoo.github.io/" target="_blank" rel="noopener noreferrer">个人主页</a>',
     '<a href="toy:home">Toy 个人主页</a>'),
    ('<a href="https://space.bilibili.com/224155770" target="_blank" rel="noopener noreferrer">B站账号</a>',
     '<a href="toy:space">B站账号</a>'),
    ('也请多多分享给身边的人', '也请多多<a href="toy:share">分享</a>给身边的人'),
    ('如果你愿意支持我继续创作，也可以前往我的<a href="https://afdian.com/a/bentootoo" target="_blank" '
     'rel="noopener noreferrer">爱发电主页</a>。', ''),
]


def patch_toy_links(html):
    for old, new in TOY_LINKS:
        html = html.replace(old, new)
    if re.search(r'href="https?://', html):
        sys.exit("页面里还有站外链接，Toy 平台不允许：" + re.search(r'href="https?://[^"]*', html).group(0))
    return html


# 体积大的 PNG 转成 WebP
CONVERT_TO_WEBP = {"monitor-memo-note.png"}


def read(p):
    return p.read_text(encoding="utf-8")


# ---------------------------------------------------------------- 资源

def asset_files(src):
    files = {}
    for pattern in ["*.webp", "pics/*", "vids/*", "fonts/*"]:
        for f in src.glob(pattern):
            if f.is_file():
                files[f.name] = f
    return files


def asset_target_name(name):
    if name in CONVERT_TO_WEBP:
        return pathlib.Path(name).with_suffix(".webp").name
    return name


def rewrite_assets(text, names, used):
    for name in sorted(names, key=len, reverse=True):
        pattern = r'(["\'(])(?:\.\./)?(?:pics/|vids/|fonts/)?' + re.escape(name) + r'(?=[?"\')])'
        if re.search(pattern, text):
            used.add(name)
            text = re.sub(pattern, lambda m: m.group(1) + "assets/" + asset_target_name(name), text)
    return text


# ---------------------------------------------------------------- 页面

SCRIPT_RE = re.compile(r"<script([^>]*)>(.*?)</script>", re.S)


def extract_page(path, base, names, used):
    html = read(path)
    title = re.search(r"<title[^>]*>(.*?)</title>", html, re.S).group(1).strip()
    body_attrs = re.search(r"<body([^>]*)>", html).group(1)
    m = re.search(r'class="([^"]*)"', body_attrs)
    body_class = m.group(1) if m else ""
    body = html[html.index(re.search(r"<body[^>]*>", html).group(0)):]
    body = body[body.index(">") + 1: body.rindex("</body>")]

    scripts = []
    inline_index = 0
    for attrs, code in SCRIPT_RE.findall(body):
        src = re.search(r'src="([^"]+)"', attrs)
        if src:
            name = src.group(1).split("/")[-1].split("?")[0]
            if name not in SKIP_SCRIPTS:
                scripts.append(name)
        else:
            scripts.append(f"inline:{path.name}:{inline_index}")
            inline_index += 1
    body = SCRIPT_RE.sub("", body)
    body = rewrite_assets(body, names, used).strip()
    for old, new in MOBILE_TEXT.items():
        body = body.replace(old, new)
    body = patch_toy_links(body)
    return {
        "base": base,
        "title": title,
        "bodyClass": body_class,
        "html": body,
        "scripts": scripts,
    }


def inline_scripts(path):
    html = read(path)
    out = []
    for attrs, code in SCRIPT_RE.findall(html):
        if "src=" not in attrs:
            out.append(code)
    return out


# ---------------------------------------------------------------- 灵魂小游戏：我的世界式触屏操作

SOUL_TOUCH_ACTIONS_OLD = re.compile(r'<div class="soul-touch-actions".*?</div>', re.S)
SOUL_TOUCH_ACTIONS_NEW = (
    '<div class="soul-touch-actions" aria-label="调查">'
    '<button type="button" class="soul-touch-interact" id="soulTouchInteract" aria-label="调查眼前的画像">交互</button>'
    '</div>'
)
SOUL_TOUCH_HINT = '<p class="soul-touch-hint" id="soulTouchHint">拖动屏幕转动视角 · 轻点屏幕调查</p>'


def patch_soul_html(html):
    assert SOUL_TOUCH_ACTIONS_OLD.search(html), "soul-touch-actions 结构变了"
    html = SOUL_TOUCH_ACTIONS_OLD.sub(SOUL_TOUCH_ACTIONS_NEW, html, count=1)
    html = html.replace('<div class="soul-touch-controls"', SOUL_TOUCH_HINT + '<div class="soul-touch-controls"', 1)
    return html


def patch_soul_js(code):
    def rep(old, new):
        nonlocal code
        assert code.count(old) == 1, old
        code = code.replace(old, new)

    # 轻点屏幕调查改由拖动逻辑判断，避免和 click 重复触发
    rep("""  if (usesTouchControls) {
    dismissControlGuide();
    interactWithPortrait();
    return;
  }""", """  if (usesTouchControls) return;""")
    rep("""function dismissControlGuide() {""", """function dismissControlGuide() {
  const touchHint = document.querySelector('#soulTouchHint');
  if (touchHint && !touchHint.classList.contains('dismissed')) {
    touchHint.classList.add('dismissed');
    window.setTimeout(() => touchHint.remove(), 320);
  }""")
    rep("""enterLandscapeButton?.addEventListener('click',""", """// 触屏：拖动屏幕转视角，轻点屏幕调查（我的世界式操作，Toy 版新增）
let lookPointer = null;
stage.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' || jumpscareActive) return;
  if (event.target.closest('button, .soul-touch-controls, .soul-mirror-note')) return;
  lookPointer = { id: event.pointerId, x: event.clientX, startX: event.clientX, startY: event.clientY, time: performance.now() };
  try { stage.setPointerCapture?.(event.pointerId); } catch { /* 指针已结束时忽略 */ }
  dismissControlGuide();
});
stage.addEventListener('pointermove', (event) => {
  if (!lookPointer || event.pointerId !== lookPointer.id) return;
  const width = Math.max(stage.clientWidth, 1);
  camera.angle += (event.clientX - lookPointer.x) / width * Math.PI * 1.2;
  lookPointer.x = event.clientX;
});
const endLook = (event) => {
  if (!lookPointer || event.pointerId !== lookPointer.id) return;
  const moved = Math.hypot(event.clientX - lookPointer.startX, event.clientY - lookPointer.startY);
  const isTap = event.type === 'pointerup' && moved < 10 && performance.now() - lookPointer.time < 350;
  lookPointer = null;
  if (isTap && !jumpscareActive) interactWithPortrait();
};
stage.addEventListener('pointerup', endLook);
stage.addEventListener('pointercancel', endLook);

enterLandscapeButton?.addEventListener('click',""")
    return code


# ---------------------------------------------------------------- CSS 限定到 .vb-legacy

def split_top(s, sep):
    parts, depth, cur = [], 0, ""
    for ch in s:
        if ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        if ch == sep and depth == 0:
            parts.append(cur)
            cur = ""
        else:
            cur += ch
    parts.append(cur)
    return parts


def first_compound(sel):
    depth = 0
    for i, ch in enumerate(sel):
        if ch in "([":
            depth += 1
        elif ch in ")]":
            depth -= 1
        elif depth == 0 and ch in " >+~":
            return sel[:i], sel[i:]
    return sel, ""


def scope_selector(sel):
    sel = sel.strip()
    if not sel:
        return []
    if sel.startswith(":root"):
        return [".vb-legacy" + sel[5:]]
    first, rest = first_compound(sel)
    m = re.match(r"^(html|body)(?![\w-])", first)
    if m:
        return [".vb-legacy" + first[m.end():] + rest]
    if first.startswith((".", "[", "#")):
        # 原版 body/html 上的 class 现在在 .vb-legacy 根元素上，所以再生成一个"根元素自身匹配"的版本
        return [".vb-legacy " + sel, ".vb-legacy" + first + rest]
    return [".vb-legacy " + sel]


def scope_css(css):
    css = re.sub(r"/\*.*?\*/", "", css, flags=re.S)
    out = []
    i = 0
    n = len(css)
    while i < n:
        j = css.find("{", i)
        if j < 0:
            break
        head = css[i:j].strip()
        # 找到匹配的右括号
        depth, k = 1, j + 1
        while k < n and depth:
            if css[k] == "{":
                depth += 1
            elif css[k] == "}":
                depth -= 1
            k += 1
        block = css[j + 1:k - 1]
        if head.startswith("@media") or head.startswith("@supports"):
            out.append(head + "{" + scope_css(block) + "}")
        elif head.startswith("@"):
            out.append(head + "{" + block + "}")
        else:
            sels = []
            for s in split_top(head, ","):
                sels.extend(scope_selector(s))
            out.append(",".join(sels) + "{" + block.strip() + "}")
        i = k
    text = "\n".join(out)
    # 全屏高度改成虚拟浏览器内容区的高度
    text = re.sub(r"(?<![\w.-])100vh\b", "var(--vb-vh, 100vh)", text)
    text = re.sub(r"(?<![\w.-])100dvh\b", "var(--vb-vh, 100dvh)", text)
    text = re.sub(r"[ \t]*\n[ \t]*", "\n", text)
    text = re.sub(r"[ \t]{2,}", " ", text)
    return text


# ---------------------------------------------------------------- 主流程

def main():
    if len(sys.argv) < 2:
        sys.exit(__doc__)
    src = pathlib.Path(sys.argv[1]).resolve()
    names = asset_files(src)
    used = set()

    pages = {}
    inline = {}
    candidates = [(p, "pages/") for p in sorted((src / "pages").glob("*.html"))]
    candidates.append((src / "admin.html", ""))
    for path, base in candidates:
        if path.name in DONE:
            continue
        page = extract_page(path, base, names, used)
        if path.name == "password_is_shxao.html":
            page["html"] = patch_soul_html(page["html"])
        pages[path.name] = page
        for idx, code in enumerate(inline_scripts(path)):
            inline[f"inline:{path.name}:{idx}"] = code

    needed = []
    for page in pages.values():
        for s in page["scripts"]:
            if s not in needed:
                needed.append(s)

    chunks = []
    for key in needed:
        if key.startswith("inline:"):
            code = inline[key]
        else:
            code = read(src / key)
            if key == "soul-game.js":
                code = patch_soul_js(code)
        code = rewrite_assets(code, names, used)
        for old, new in MOBILE_TEXT.items():
            code = code.replace(old, new)
        if re.search(r"</script", code, re.I):
            sys.exit(f"{key} 含有 </script，无法内联")
        chunks.append(
            f"// ---- {key}\n"
            f"VBLegacyScripts[{json.dumps(key)}] = function (window, document, localStorage, sessionStorage, location, "
            f"setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {{\n"
            f"{code.rstrip()}\n}};\n"
        )

    OUT_LEGACY.mkdir(parents=True, exist_ok=True)
    header = "// 由 tools/import_legacy.py 从原版项目生成，请勿手改；要改原版内容后重新生成。\n"
    (OUT_LEGACY / "pages.js").write_text(
        header + "var VBLegacyPages = " + json.dumps(pages, ensure_ascii=False, indent=1) + ";\n\n"
        + "if (typeof module !== 'undefined' && module.exports) module.exports = VBLegacyPages;\n",
        encoding="utf-8")
    (OUT_LEGACY / "scripts.js").write_text(
        header + "var VBLegacyScripts = {};\n\n" + "\n".join(chunks), encoding="utf-8")

    css = read(src / "styles.css") + "\n" + read(src / "pancake-control.css")
    css = rewrite_assets(css, names, used)
    OUT_CSS.write_text(
        "/* 由 tools/import_legacy.py 从原版 styles.css、pancake-control.css 生成，限定在 .vb-legacy 内。请勿手改。 */\n"
        + scope_css(css), encoding="utf-8")

    ASSETS.mkdir(exist_ok=True)
    for name in sorted(used):
        target = ASSETS / asset_target_name(name)
        if name in CONVERT_TO_WEBP:
            from PIL import Image
            Image.open(names[name]).convert("RGB").save(target, "WEBP", quality=82)
        else:
            shutil.copyfile(names[name], target)

    print(f"页面 {len(pages)}，脚本 {len(needed)}，资源 {len(used)}")
    print("页面：", ", ".join(sorted(pages)))


if __name__ == "__main__":
    main()

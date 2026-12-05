# 同窗录 · B站 Toy 正式版（虚拟浏览器）

把游戏里的假网站装进游戏自带的浏览器外壳里，不碰真实浏览器的网址和历史。
和原版内容一致，区别是适配手机、每个网站有更真实的网址。之后转译到微信小程序。

## 语言

本版本只有中文：开场不问语言，面板里没有语言切换。
多语言的代码和所有法语文案（`{ zh, fr }`）都保留着。以后做外文版，把 `src/data/sites.js` 里的
`languages: ['zh']` 改成 `['zh', 'fr']`，语言确认和切换会自动回来。

## 结构

```
src/
  core/            纯逻辑，不碰 window/document，微信端原样复用
    url.js         虚拟网址规范化（相对链接、搜索词识别）
    inline.js      行内标记 [文字](网址) / **加粗** 解析
    i18n.js        外壳文字（中 / 法 / 英），首次跟随设备语言，不支持时显示英文
    browser.js     内核：历史栈、最近、收藏、备忘录、剧情标记、站内搜索、表单动作
  legacy/          原版页面（由 tools/import_legacy.py 生成，请勿手改）
    pages.js       39 个原版页面的正文 HTML
    scripts.js     原版脚本（后台、哈希破解器、监控台、灵魂小游戏、各结局流程等）
  data/            游戏内容，微信端原样复用
    urls.js        所有假网址（改域名只改这里）
    toy-config.js  B站 Toy 相关配置：作者 mid、个人主页的 toy id、关注者留言
    legacy-links.js 原版文件名 → 新网址、原版页码、原版存档键的别名
    pages/         各站点页面：forum.js（黑箱同城）、yearbook.js（同窗录）、news.js（娱闻直击）
    scenes/        全屏剧情的剧情图：opening.js（开场介绍）
    yearbook-search.js  同窗录站内检索的记录和匹配规则（从原版 search.js 提取）
    sites.js       汇总页面、起始页、404
    components.js  自定义块（检索框、留言簿等），每个平台各写一份
  platform/toy/    Toy 专用，迁移微信时重写这一层
    shell.html     页面骨架
    style.css      外壳样式
    themes/        页面皮肤，沿用原版 class 名：forum.css、yearbook.css
    storage.js     localStorage 适配
    sdk.js         B站 Toy JS SDK 的封装（不在 Toy 环境时安静降级）
    cloud.js       云存档（进度同步到 Toy 云存储）
    features.js    平台功能在游戏里的位置：关注、个人主页、分享、关注者留言
    features.css   上面这些东西的样式
    view.js        DOM 渲染
    scene.js       全屏剧情播放器
    legacy.js      原版页面运行环境（跳转、存档、计时器、监听都接到虚拟浏览器上）
    legacy-fixes.css  原版页面的手机适配
tools/
  import_legacy.py   从原版项目导入页面：python tools/import_legacy.py <原版目录>
  check_migration.py 核对迁移是否完整：python tools/check_migration.py <原版目录>
    main.js        入口
assets/            图片、视频等，打包时原样复制，用相对路径 assets/xxx 引用
home/              Toy 个人主页（另一个独立的 Toy，见下面「Toy 个人主页」）
build.py           打包成 dist/
```

## 打包

```
python build.py
```

每次改完源文件都要重新运行，`dist/` 才会更新（包括 `dist/assets/` 里的图片和视频）。

输出 `dist/index.html`（CSS、JS 全部内联）和 `dist/assets/`。上传 Toy 时传整个 `dist` 文件夹或打成 zip。
脚本会检查入口文件大小和根路径引用。

## 遵守的 Toy 规则（来自官方 bilibili/toy 仓库的 content-checklist）

- 作品运行在 `/toy/<slug>/` 下：资源一律相对路径，不能以 `/` 开头，否则白屏。
- 入口 `index.html` 解压后不超过 1 MB，超出直接拒绝发布。图片、视频放 `assets/`，不要内联成 base64。
- 不用 `location.hash`、`history.pushState` 做页内导航。本项目所有导航都在内核里完成，真实网址始终不变。
- 只上传构建产物（`dist`），不传 `src`、`.git`。
- slug 发布后不能改，第一次发布前定好。
- 封面 4:3 横图（约 1200×900），本地文件；图标单独准备。
- 如果以后用 Toy 云存储：只在关键节点写入，批量读写，不轮询，遇到 `307044` 退避重试。

## 接入的 Toy 平台功能

SDK 在 `shell.html` 里用 `<script>` 加载成 `window.toy`，所有调用都经过 `platform/toy/sdk.js`。
SDK 没有"一键关注"接口：只能读"是否已关注"，再跳到作者的 B站空间让玩家自己点。

| 功能 | 在游戏里的位置 | 说明 |
|---|---|---|
| 关注 | 黑箱百科「本2兔」词条，头像下方 | 显示真实粉丝数；点按钮跳 B站空间；回来后自动变成"已关注" |
| 关注者留言 | 同一词条正文末尾 | 已关注才出现，纯附加内容。文字在 `data/toy-config.js` 的 `followNote` |
| 个人主页 | 「本2兔」词条信息栏、作者的话 | 跳到 `home/` 那个 Toy；`homeToyId` 没填时退回 B站空间 |
| 分享 | 作者的话、结局1 页、好结局帖子 | 只在 B站 App 里显示（网页端 SDK 不支持分享） |
| 云存档 | 玩家看不到；面板底部有一行状态 | 剧情标记、收藏、备忘录、停留页面同步到云端，换设备可接着玩 |

页面里用 `toy:space` / `toy:home` / `toy:share` 这种链接表示平台动作，由 `legacy.js` 交给 `features.js` 处理。
站外链接一律不打开（平台禁止跳转站外，也禁止爱发电等第三方收款），`tools/import_legacy.py` 导入时会把
作者的话里的站外链接换掉，发现还有别的站外链接会直接报错。

云存档的调用额度是全体玩家共享的，`cloud.js` 的节奏：启动时读一次；进度变化后攒 20 秒再写，两次写入
至少隔 30 秒；切到后台时补写；遇到限流（`307044`）指数退避。不要改成每次点击都写。

## Toy 个人主页（home/）

`home/` 是另一个独立的 Toy：像素风的作品架，列出我做的全部 Toy。它不需要打包，直接上传整个 `home` 文件夹。

- 加新作品：改 `home/index.html` 里的 `TOYS` 数组，封面（4:3 小像素图）放进 `home/assets/`。
- 各 Toy 之间用 `toy.navigate({ type: 'toy', id })` 互相跳转，`id` 是发布后平台分配的 toy id（`toy mylist --json` 能查到）。

所以第一次发布有个先后顺序：

1. 先发布游戏和主页（这时两边的 id 都还是空的：主页上按钮显示"即将上架"，游戏里"个人主页"暂时跳 B站空间）。
2. `toy mylist --json` 查到两个 toy id。
3. 游戏的 id 填进 `home/index.html` 的 `TOYS[0].id`；主页的 id 填进 `src/data/toy-config.js` 的 `homeToyId`。
4. `python build.py` 后分别更新两个 Toy。

## 写页面

见 `src/data/sites.js` 顶部注释。要点：

- 键是完整假网址，例如 `'zhetang6.edu.cn/admin'`（小写、无协议、无末尾斜杠）。
- 块类型：`h1 h2 h3 p notice list img link divider table form custom`。
- 文字可以写成 `{ zh: '…', fr: '…' }`，按当前语言显示。
- `requires: ['标记']` 控制解锁；表单动作在 `actions` 里返回 `{ flags, open, message }`。
- 标准块做不到的，用 `{ type: 'custom', name: '…' }`，在 `components.js` 里实现。

## 转微信小程序时

- `core/` 和 `data/sites.js` 直接复制，文件末尾已经有 `module.exports`。
- 重写 `platform/`：存储换成 `wx.getStorageSync / wx.setStorageSync`；视图用一个 WXML 页面，按块类型写 template；行内片段用 `<text>` 渲染。
- `components.js` 里的自定义块要用小程序组件重写一遍。
- 个人主体小程序不能用 web-view，所以不能把这个 HTML 直接嵌进去。

## 迁移进度

原版 44 个页面全部迁移，`tools/check_migration.py` 逐项核对通过（页面、链接、脚本、存档键、资源）。

两种迁移方式：
- **改写为块格式**（内容在 data 层，转微信时可直接复用）：论坛帖、开场介绍、同窗录首页、公告 03/04、结局 -1。
- **原版页面运行**（其余 39 页）：原版 HTML 和脚本原样导入，由 `platform/toy/legacy.js` 提供运行环境；
  样式是原版 styles.css 限定到页面范围内，再加 `legacy-fixes.css` 做手机适配。
  转微信时这部分需要按页重写界面（小程序没有 DOM），文案可以从 `src/legacy/pages.js` 里取。

Toy 版的改动：
- 每个网站都有真实感的网址（见 `src/data/urls.js`）；结局和剧情演出用 `about:` 地址。
- 灵魂小游戏（返魂录）：去掉横屏限制；左下方向键移动，拖动屏幕转视角，轻点屏幕或按"交互"调查。
- 监控台的录像下载链接改成直接播放。
- "点击鼠标左键继续"改成"轻触屏幕继续"。

## 原版存档键 → 剧情标记

原版页面里的 localStorage 读写由运行环境转存为剧情标记：键名不变，存成 `ls:<原键名>`。
下面几个键在新版块格式页面里已有自己的标记，两边自动互通（`legacy-links.js` 的 storageAliases）：

| 原版 localStorage 键 | 标记 |
|---|---|
| zhetang6_searched_zhang_yaqi_v1 | searchedZhangYaqi |
| zhetang6_guestbook_guest2094_v1 | guestbookEntry |
| zhetang6_guestbook_second_attempt_v1 | guestbookSecondAttempt |
| zt6InputHistory:site-search | searchHistory |
| zhetang6_reduced_stimulation_v1 | reducedStimulation（为真时 html 带 reduced-stimulation 类） |
| zhetang6_choice_rebellious_v1 | choiceRebellious |
| zhetang6_choice_quick_reaction_v1 | choiceQuickReaction |

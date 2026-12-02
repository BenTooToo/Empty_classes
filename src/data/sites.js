// 游戏内容入口：汇总各站点的页面。Toy 和微信共用，迁移时原样复制。
//
// 页面定义 pages['网址'] = {
//   title:      '标题' 或 { zh, fr } 或 function(ctx)
//   blocks:     [块...] 或 function(ctx) 返回 [块...]
//   theme:      'forum' / 'yearbook' …   页面皮肤，对应 themes/<名>.css
//   style:      { bg, fg, accent }       页面外围配色
//   requires:   ['标记名']                标记全部满足才能打开，否则显示 404
//   searchable: true                     能被地址栏搜索到（默认不能，防止绕过游戏内检索）
//   private:    true                     不记入"最近"
//   keywords:   ['词']                    地址栏搜索关键词
//   loadDelay:  毫秒                      假装加载
//   onEnter:    function(ctx)            进入页面时执行（如 ctx.api.setFlag）
// }
//
// 块（所有块都可加 cls 指定 class）：
//   { type: 'h1'|'h2'|'h3'|'p'|'notice', text }
//   { type: 'text', tag: 'span'|'strong'|'em'|'b'|'small'|'time'|'dt'|'dd'|'label'|'div', text }
//   { type: 'box', tag: 'div'|'section'|'article'|'header'|'footer'|'aside'|'main'|'nav'|'dl'|'p', blocks: [...] }
//   { type: 'a', text, href }                       独立链接
//   { type: 'link', text, desc, href }              链接卡片
//   { type: 'img', src, alt, caption, zoom }        zoom: true 点击放大
//   { type: 'list', items, ordered } / { type: 'table', head, rows } / { type: 'divider' }
//   { type: 'form', action, submit, fields: [{ name, type, label, placeholder }] }
//   { type: 'custom', name, ... }                   见 components.js
// 文字支持 [文字](网址) 和 **加粗**；任何文字都可写成 { zh, fr }。
// 网址一律通过 urls.js 引用。图片用相对路径 assets/xxx。

var VBSites = (function () {
  var U = typeof VBU !== 'undefined' ? VBU : require('./urls.js');
  var groups = [
    typeof VBPagesForum !== 'undefined' ? VBPagesForum : require('./pages/forum.js'),
    typeof VBPagesYearbook !== 'undefined' ? VBPagesYearbook : require('./pages/yearbook.js'),
    typeof VBPagesNews !== 'undefined' ? VBPagesNews : require('./pages/news.js'),
    typeof VBPagesLegacy !== 'undefined' ? VBPagesLegacy : require('./pages/legacy.js')
  ];
  var Opening = typeof VBSceneOpening !== 'undefined' ? VBSceneOpening : require('./scenes/opening.js');
  function tr(zh, fr, en) { return { zh: zh, fr: fr, en: en }; }

  var pages = {
    // 原版"退出游戏"会跳到空白页
    'about:blank': { title: 'about:blank', private: true, blocks: [] },

    // 地址栏输入的不是网址时进入这里
    'about:search': {
      title: function (ctx) { return ctx.params.q || ''; },
      private: true,
      blocks: function (ctx) {
        var q = ctx.params.q || '';
        var results = ctx.api.search(q);
        var blocks = [{ type: 'h2', text: tr('“' + q + '” 的搜索结果', 'Résultats pour « ' + q + ' »', 'Results for “' + q + '”') }];
        if (!results.length) blocks.push({ type: 'p', text: tr('没有找到相关网页。', 'Aucune page trouvée.', 'No pages found.') });
        results.forEach(function (r) { blocks.push({ type: 'link', text: r.title, href: r.url }); });
        return blocks;
      }
    }
  };

  groups.forEach(function (g) {
    Object.keys(g).forEach(function (url) {
      if (pages[url]) throw new Error('重复的网址：' + url);
      pages[url] = g[url];
    });
  });

  return {
    id: 'empty-classes',
    saveVersion: 2,          // 存档格式变了就加一，旧存档作废
    // 本版本启用的语言。B站 Toy 版只开中文：不显示语言切换，开场不问语言。
    // 文案里的 { zh, fr } 都保留着，以后做外文版把 'fr' 加回来即可。
    languages: ['zh'],
    name: tr('同窗录', 'Album de classe', 'Classmates'),
    home: U.forumThread,
    pages: pages,
    notFound: {
      title: '404 Not Found',
      blocks: function (ctx) {
        return [
          { type: 'h1', text: '404 Not Found' },
          { type: 'p', text: ctx.url }
        ];
      }
    },
    // 全屏剧情
    scenes: { opening: Opening },

    // 启动时停在论坛帖，就播放开场介绍（原版每次打开 index.html 都会播）
    startScene: function (ctx) {
      return ctx.path === U.forumThread ? 'opening' : null;
    },

    onSceneEnd: function (name, result, api) {
      if (name === 'opening' && result.type === 'death') {
        api.open(U.endingMinusOne + (result.late ? '?lateReaction=1' : ''));
      }
    },

    actions: {
      // 结局页"重新开始游戏"：回到论坛并重播开场
      restartGame: function (values, ctx) {
        ctx.api.open(U.forumThread);
        ctx.api.playScene('opening');
        return {};
      }
    }
  };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBSites;

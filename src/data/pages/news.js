// 娱闻直击（娱乐新闻站）。原版：ending-minus-one.html（其余新闻页后续迁移）
var VBPagesNews = (function () {
  var U = typeof VBU !== 'undefined' ? VBU : require('../urls.js');
  function tr(zh, fr) { return { zh: zh, fr: fr }; }
  function p(text, cls) { return { type: 'p', text: text, cls: cls }; }
  function span(text, cls) { return { type: 'text', tag: 'span', text: text, cls: cls }; }

  var NEWS_STYLE = { bg: '#f0f2f5' };

  // 新闻站共用页头
  function header() {
    var nav = [tr('首页', 'Accueil'), tr('明星', 'Célébrités'), tr('电影', 'Cinéma'), tr('音乐', 'Musique'),
      tr('社会', 'Société'), tr('现场', 'Sur le terrain'), tr('热搜', 'Tendances')];
    return { type: 'box', tag: 'header', cls: 'ent-header', blocks: [
      { type: 'box', cls: 'ent-topbar', blocks: [
        span(tr('社会 · 校园 · 突发', 'Société · Campus · Dernière minute')),
        span(tr('地方新闻', 'Actualités locales'))
      ] },
      { type: 'box', cls: 'ent-brand-row', blocks: [
        { type: 'box', blocks: [
          p('YuWen Entertainment News', 'ent-network'),
          { type: 'text', tag: 'div', cls: 'ent-logo', text: tr('娱闻直击', 'YuWen en direct') }
        ] },
        p(tr('热点追踪 · 现场图片 · 独家线索', 'Sujets brûlants · Images du terrain · Informations exclusives'), 'ent-slogan')
      ] },
      { type: 'box', tag: 'nav', cls: 'ent-nav', blocks: nav.map(function (t) { return span(t); }) }
    ] };
  }

  function rank(items) {
    return { type: 'box', tag: 'aside', cls: 'ent-sidebar', blocks: [
      { type: 'box', tag: 'section', cls: 'ent-side-box', blocks: [
        { type: 'h2', text: tr('24小时热榜', 'Les plus lus en 24 heures') },
        { type: 'box', cls: 'ent-rank', blocks: items.map(function (t, i) {
          return { type: 'box', cls: 'ent-rank-item', blocks: [span(String(i + 1), 'ent-rank-no'), p(t)] };
        }) }
      ] }
    ] };
  }

  function footer() {
    return { type: 'box', tag: 'footer', cls: 'ent-footer', blocks: [
      p(tr('娱闻直击 · 转载内容仅保留新闻页面 · 页面编码 UTF-8', 'YuWen en direct · Seule la page de l’article est conservée · Encodage UTF-8'))
    ] };
  }

  var pages = {};

  // 结局 -1：开场被卡车撞死。?lateReaction=1 表示"逃跑"分支，多一句嘲讽
  pages[U.endingMinusOne] = {
    title: tr('结局 -1 · 你的死亡让所有人都高兴了', 'Fin -1 · Votre mort a réjoui tout le monde'),
    theme: 'news',
    style: NEWS_STYLE,
    blocks: function (ctx) {
      var article = [
        p(tr('地方新闻', 'Actualités locales'), 'ent-channel'),
        { type: 'h1', text: tr('震惊，折棠6中2016届又一同学离奇死亡', 'Choc : nouvelle mort mystérieuse parmi les diplômés 2016 du lycée no 6 de Zhetang') },
        { type: 'box', cls: 'ent-meta', blocks: [
          span(tr('来源：娱闻直击', 'Source : YuWen en direct')),
          span(tr('综合报道', 'Synthèse de la rédaction'))
        ] },
        p(tr('折棠6中学生死亡事件。', 'Décès d’un ancien élève du lycée no 6 de Zhetang.'), 'ent-lede'),
        { type: 'img', cls: 'ent-photo', src: 'assets/truck.webp',
          alt: tr('折棠市车祸事故现场的受损卡车', 'Camion endommagé sur les lieux d’un accident à Zhetang'),
          caption: tr('折棠市车祸事故现场。', 'Lieu de l’accident de la route à Zhetang.') },
        { type: 'box', cls: 'ent-copy', blocks: [
          p(tr('学校方面表示，他们向家属表示深深的歉意。学校方面会更加严格地加强学生的意外防范意识，并且尽可能地教育同学不要成为一名自以为是的孤傲之人。',
            'L’établissement présente ses profondes excuses à la famille. Il renforcera la prévention des accidents et s’efforcera d’apprendre aux élèves à ne pas devenir des personnes arrogantes, persuadées d’avoir toujours raison.'))
        ] },
        { type: 'box', tag: 'section', cls: 'ending-minus-one-card', blocks: [
          p(tr('结局 -1', 'Fin -1')),
          { type: 'h2', text: tr('你的死亡让所有人都高兴了', 'Votre mort a réjoui tout le monde') },
          { type: 'a', action: 'restartGame', text: tr('重新开始游戏', 'Recommencer le jeu') }
        ] }
      ];
      if (ctx.params.lateReaction) {
        article.push(p(tr('你的反应力只让你死前多了几秒尿裤子的时间，杂鱼。',
          'Vos réflexes ne vous ont offert que quelques secondes supplémentaires pour vous faire dessus avant de mourir, minable.'), 'ending-late-reaction'));
      }
      return [{ type: 'box', cls: 'ent-page', blocks: [
        header(),
        { type: 'box', cls: 'ent-breaking', blocks: [
          span(tr('突发', 'FLASH')),
          { type: 'text', tag: 'strong', text: tr('折棠6中校友死亡事件再添一例，事故原因仍在调查', 'Un nouvel ancien élève du lycée no 6 de Zhetang est décédé ; les causes restent à déterminer') }
        ] },
        { type: 'box', tag: 'main', cls: 'ent-layout', blocks: [
          { type: 'box', tag: 'article', cls: 'ent-article', blocks: article },
          rank([
            tr('折棠市车祸惨案', 'Terrible accident de la route à Zhetang'),
            tr('本2兔发布最新视频震撼全球', 'La dernière vidéo de Ben2Tu stupéfie le monde'),
            tr('震惊！母猪原来真的可以上树', 'Incroyable : les truies peuvent vraiment grimper aux arbres'),
            tr('AI引发失业潮', 'L’IA provoque une vague de chômage')
          ])
        ] },
        footer()
      ] }];
    }
  };

  return pages;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBPagesNews;

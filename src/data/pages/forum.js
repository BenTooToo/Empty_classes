// 黑箱同城论坛。原版：index.html（开场介绍 opening-intro.js 下一批迁移）
var VBPagesForum = (function () {
  var U = typeof VBU !== 'undefined' ? VBU : require('../urls.js');
  function tr(zh, fr) { return { zh: zh, fr: fr }; }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function ymd(d) { return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()); }

  function post(o) {
    return {
      type: 'box', tag: 'article', cls: 'forum-post' + (o.cls ? ' ' + o.cls : ''),
      blocks: [
        { type: 'box', cls: 'post-user', blocks: [
          { type: 'text', tag: 'strong', text: o.floor },
          { type: 'text', tag: 'span', text: o.user }
        ] },
        { type: 'box', cls: 'post-body', blocks: [{ type: 'text', tag: 'time', text: o.time }].concat(o.body) }
      ]
    };
  }

  function p(text, cls) { return { type: 'p', text: text, cls: cls }; }

  var pages = {};

  pages[U.forumThread] = {
    title: tr('盘点那些bug特别多的网站 - 黑箱同城', 'Ces sites complètement bourrés de bugs - Boîte noire locale'),
    theme: 'forum',
    searchable: true,
    keywords: ['黑箱', '黑箱同城', '论坛', 'bug', 'forum'],
    style: { bg: '#d6d1bc' },
    blocks: function () {
      // 帖子时间按玩家本地日期换算成"昨天/今天"；00:02 前看不到 6 楼；凌晨 5 点前出现深夜提示
      var now = new Date();
      var yesterday = new Date(now);
      yesterday.setDate(yesterday.getDate() - 1);
      var day = { today: ymd(now), yesterday: ymd(yesterday) };
      var minutes = now.getHours() * 60 + now.getMinutes();
      var lateNight = minutes < 5 * 60;
      function at(d, clock) { return day[d] + ' ' + clock; }

      var posts = [
        post({
          floor: tr('楼主', 'Auteur du fil'), user: tr('bug收集员', 'collectionneur de bugs'), time: at('yesterday', '22:48'),
          body: [
            p(tr('先开个坑，大家把见过的离谱旧站都丢这里。打不开、乱码、搜索框乱吐东西、后台入口没关的都算。',
              'J’ouvre le fil : balancez ici tous les vieux sites les plus absurdes que vous avez croisés. Pages inaccessibles, caractères corrompus, moteur de recherche qui recrache n’importe quoi, accès administrateur laissé ouvert… tout compte.')),
            p(tr('只盘点，不攻击，不爆破，看到能访问的旧页面也别乱填资料。',
              'On se contente de les recenser : aucune attaque, aucune intrusion. Et si une vieille page fonctionne encore, n’y saisissez aucune donnée.'))
          ]
        }),
        post({
          floor: tr('2楼', '#2'), user: tr('路过一下', 'juste de passage'), time: at('yesterday', '22:51'),
          body: [p(tr('占楼。以前学校机房那个选课系统算不算？点三次刷新能把上届名单刷出来。',
            'Je pose ça là. Le vieux système d’inscription aux cours dans la salle informatique de mon lycée, ça compte ? En actualisant trois fois, on pouvait faire apparaître la liste de la promo précédente.'))]
        }),
        post({
          floor: tr('3楼', '#3'), user: tr('灰色缓存', 'cache gris'), time: at('yesterday', '23:07'), cls: 'highlight-post',
          body: [
            p(tr('我先来一个：**折棠6中同窗录**。不知道是谁做的，像是同学自己搭的纪念站，网站停止维护好几年了，页面还停在旧式同学录风格。',
              'J’en ai un : **Annuaire des anciens du lycée no 6 de Zhetang**. Aucune idée de qui l’a créé. On dirait un site souvenir bricolé par des élèves. Il n’est plus entretenu depuis des années et ressemble toujours à un vieil annuaire de classe.')),
            p(tr('最离谱的是它那个内置搜索引擎。搜相册编号、姓名、留言关键词，会把一些内网路径和数据库备份标题也翻出来，什么缺席名单、留言恢复、后台备注全混在公开结果里，特别搞笑。',
              'Le plus absurde, c’est son moteur de recherche interne. En cherchant un numéro d’album, un nom ou un mot-clé dans les messages, il ressort aussi des chemins de l’intranet et des titres de sauvegardes de la base de données. Listes d’absences, messages restaurés, notes d’administration : tout se retrouve mélangé aux résultats publics. C’est à mourir de rire.')),
            { type: 'box', cls: 'link-line', blocks: [
              { type: 'text', tag: 'span', text: tr('传送门：', 'Portail : ') },
              { type: 'a', cls: 'thread-link', href: U.school, text: tr('折棠6中同窗录', 'Annuaire des anciens du lycée no 6 de Zhetang') }
            ] }
          ]
        }),
        post({
          floor: tr('4楼', '#4'), user: tr('旧网盘考古', 'archéologue du cloud'), time: at('yesterday', '23:13'),
          body: [p(tr('卧槽这个网站我知道，前几年不是爆出来有好几个死亡事故都是这个班的同学么，这种网站我是真的不敢看啊',
            'Putain, je connais ce site. Il y a quelques années, on n’avait pas découvert que plusieurs élèves de cette classe étaient morts dans des accidents ? Franchement, je n’ose pas y mettre les pieds.'))]
        }),
        post({
          floor: tr('5楼', '#5'), user: tr('路过吃瓜', 'venu voir le spectacle'), time: at('yesterday', '23:19'),
          body: [p(tr('坏了坏了，本来想找个乐子，结果找的真的闹鬼网站了',
            'Ça sent mauvais… Je voulais juste rigoler un peu, et voilà qu’on a vraiment trouvé un site hanté.'))]
        })
      ];

      if (minutes >= 2) {
        posts.push(post({
          floor: tr('6楼', '#6'), user: tr('404今天也在', '404, encore là aujourd’hui'), time: at('today', '00:02'),
          body: [p(tr('我点了，确实很旧。那个访问计数器还在跳，但留言时间都停在几年前。搜索“缺席”会出来一些很不像公开网页的东西。',
            'J’ai cliqué. Il est vraiment vieux. Le compteur de visites tourne encore, mais les messages datent tous d’il y a plusieurs années. Chercher « absence » fait apparaître des choses qui ne ressemblent pas du tout à des pages publiques.'))]
        }));
      }

      posts.push(post({
        floor: tr('系统提示', 'Message système'), user: tr('推荐算法', 'algorithme de recommandation'), cls: 'quiet-post',
        time: lateNight ? tr('时间异常', 'HEURE ANORMALE') : at('today', '02:16'),
        body: [p(lateNight
          ? tr('据统计不睡觉玩恐怖游戏会导致猝死，本2兔推荐你睡醒了再玩会有更好的游戏体验',
            'D’après les statistiques, jouer à un jeu d’horreur sans dormir peut provoquer une mort subite. Ben2tu vous conseille de revenir après une bonne nuit de sommeil pour profiter pleinement du jeu.')
          : tr('该主题已根据你的浏览记录置顶。', 'Ce sujet a été épinglé d’après votre historique de navigation.'))]
      }));

      return [
        { type: 'box', cls: 'forum-shell', blocks: [
          { type: 'box', tag: 'header', cls: 'forum-header', blocks: [
            { type: 'box', cls: 'forum-brand', blocks: [{ type: 'h1', text: tr('黑箱同城', 'Boîte noire locale') }] }
          ] },
          { type: 'box', tag: 'main', cls: 'forum-layout', blocks: [
            { type: 'box', tag: 'aside', cls: 'forum-sidebar', blocks: [
              { type: 'box', tag: 'section', cls: 'forum-box account-box', blocks: [
                { type: 'h2', text: tr('当前访问', 'Session en cours') },
                { type: 'box', tag: 'dl', blocks: [
                  { type: 'text', tag: 'dt', text: tr('昵称', 'Pseudo') },
                  { type: 'text', tag: 'dd', text: tr('肖云', 'Xiao Yun') },
                  { type: 'text', tag: 'dt', text: tr('权限', 'Accès') },
                  { type: 'text', tag: 'dd', text: tr('游客', 'Visiteur') },
                  { type: 'text', tag: 'dt', text: tr('访问来源', 'Provenance') },
                  { type: 'text', tag: 'dd', text: tr('论坛推荐', 'Recommandation du forum') }
                ] }
              ] }
            ] },
            { type: 'box', tag: 'section', cls: 'thread-column', blocks: [
              { type: 'box', cls: 'thread-titlebar', blocks: [
                p(tr('技术闲聊 / 旧站考古', 'Discussions techniques / Archéologie du Web')),
                { type: 'h2', text: tr('盘点那些bug特别多的网站', 'Ces sites complètement bourrés de bugs') }
              ] }
            ].concat(posts) }
          ] },
          { type: 'box', tag: 'footer', cls: 'forum-footer', blocks: [
            { type: 'box', tag: 'p', cls: 'footer-meta', blocks: [
              { type: 'text', tag: 'span', text: tr('黑箱同城 · 页面缓存来自公开主题索引', 'Boîte noire locale · Page mise en cache depuis l’index public des sujets') },
              { type: 'text', tag: 'span', cls: 'page-index-note', text: '0/33' }
            ] }
          ] }
        ] }
      ];
    }
  };

  return pages;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBPagesForum;

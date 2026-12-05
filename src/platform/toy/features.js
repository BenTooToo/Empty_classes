// B站 Toy 的平台功能放进游戏页面里的位置（关注、个人主页、分享、关注者留言）。
// 原版页面的正文不在这里改，这里只在页面挂载后往里加东西；不在 Toy 环境时什么都不加。
//
// 页面里的链接用 toy: 开头的特殊地址表示平台动作（由 legacy.js 交给 action 处理）：
//   toy:space  跳到作者的 B站空间（玩家在那里点关注）
//   toy:home   跳到作者的 Toy 个人主页
//   toy:share  拉起 B站 App 的分享面板
var VBToyFeatures = (function () {
  var cfg = typeof VBToyConfig !== 'undefined' ? VBToyConfig : {};
  var OUTSIDE = '请在哔哩哔哩里打开这个 Toy';

  function make(tag, cls, text) {
    var n = document.createElement(tag);
    if (cls) n.className = cls;
    if (text != null) n.textContent = text;
    return n;
  }

  function formatCount(n) {
    n = Number(n) || 0;
    if (n >= 10000) return (Math.round(n / 1000) / 10) + ' 万';
    return String(n);
  }

  // 处理 toy: 链接。必须在点击事件里同步调用（站内跳转要求用户手势）。
  function action(name, kit) {
    var toast = kit && kit.toast ? kit.toast : function () {};
    var run = name === 'space' ? VBToy.openSpace
      : name === 'home' ? VBToy.openHome
      : name === 'share' ? VBToy.share
      : null;
    if (!run) return;
    run().then(function (ok) {
      if (!ok) toast(name === 'share' ? '请在哔哩哔哩 App 里分享' : OUTSIDE);
    });
  }

  // ---------- 黑箱百科「本2兔」词条：粉丝数、关注、个人主页、关注者留言 ----------
  function decorateProfile(root, kit) {
    if (!VBToy.available()) return;
    var infobox = root.querySelector('.baike-infobox');
    var list = root.querySelector('.baike-info-list');
    var article = root.querySelector('.baike-article');
    if (!infobox || !list || !article) return;
    var alive = true;
    var waitingReturn = false;

    // 信息栏：个人主页
    list.appendChild(make('dt', null, '个人主页'));
    var homeDd = make('dd');
    var homeLink = make('a', 'toy-link', 'Toy 个人主页');
    homeLink.setAttribute('href', 'toy:home');
    homeDd.appendChild(homeLink);
    list.appendChild(homeDd);

    // 信息栏：粉丝数（拿到真实数据才显示）
    VBToy.authorProfile().then(function (p) {
      if (!alive || !p) return;
      list.appendChild(make('dt', null, '粉丝数'));
      list.appendChild(make('dd', null, formatCount(p.follower)));
    });

    // 头像下面：关注按钮
    var box = make('div', 'toy-follow');
    var btn = make('button', 'toy-follow-btn', '+ 关注');
    btn.type = 'button';
    var hint = make('p', 'toy-follow-hint', '在 bilibili 关注本2兔');
    box.appendChild(btn);
    box.appendChild(hint);
    var portrait = infobox.querySelector('.baike-portrait');
    if (portrait && portrait.nextSibling) infobox.insertBefore(box, portrait.nextSibling);
    else infobox.appendChild(box);

    btn.addEventListener('click', function () {
      waitingReturn = true;
      action('space', kit);
    });

    // 关注者留言（纯附加内容）
    var note = null;
    function showNote() {
      if (note || !cfg.followNote) return;
      note = make('section', 'baike-section toy-follow-note');
      note.appendChild(make('h2', null, cfg.followNote.title || '写给关注者'));
      (cfg.followNote.lines || []).forEach(function (line) { note.appendChild(make('p', null, line)); });
      var ref = article.querySelector('.baike-reference');
      if (ref) article.insertBefore(note, ref);
      else article.appendChild(note);
    }

    function refresh() {
      VBToy.authorRelation().then(function (rel) {
        if (!alive || !rel) return;
        var following = !!(rel.isFollowing || rel.isAuthor);
        btn.textContent = following ? '已关注' : '+ 关注';
        btn.classList.toggle('is-following', following);
        hint.textContent = following ? '感谢关注，词条下方多了一段留言' : '在 bilibili 关注本2兔';
        if (following) showNote();
      });
    }
    refresh();

    // 玩家点了关注、从空间回来时再查一次（只在回来这一下查，不轮询）
    function onVisible() {
      if (document.visibilityState !== 'visible' || !waitingReturn) return;
      waitingReturn = false;
      refresh();
    }
    document.addEventListener('visibilitychange', onVisible);
    kit.onLeave(function () {
      alive = false;
      document.removeEventListener('visibilitychange', onVisible);
    });
  }

  // ---------- 作者的话：分享只在 B站 App 里可用，其他环境把"分享"还原成普通文字 ----------
  function decorateAuthorNote(root) {
    var link = root.querySelector('a[href="toy:share"]');
    if (!link) return;
    VBToy.supports('share').then(function (ok) {
      if (ok || !link.parentNode) return;
      link.parentNode.replaceChild(document.createTextNode(link.textContent), link);
    });
  }

  // ---------- 结局页：加一行"分享给朋友"（仅 B站 App 内显示） ----------
  function shareLine(text) {
    var p = make('p', 'toy-share-line');
    var a = make('a', 'toy-link', text);
    a.setAttribute('href', 'toy:share');
    p.appendChild(a);
    return p;
  }

  function decorateEnding(anchorSelector, text) {
    return function (root, kit) {
      var alive = true;
      kit.onLeave(function () { alive = false; });
      VBToy.supports('share').then(function (ok) {
        if (!ok || !alive) return;
        var anchor = root.querySelector(anchorSelector);
        if (!anchor || !anchor.parentNode) return;
        anchor.parentNode.insertBefore(shareLine(text), anchor.nextSibling);
      });
    };
  }

  var decorators = {
    '27-ben2tu-profile.html': decorateProfile,
    '45-author-note.html': decorateAuthorNote,
    '34-author-note.html': decorateEnding('.memoir-ending-actions', '把这个故事分享给朋友'),
    '36-ending-good.html': decorateEnding('.thread-column .forum-post:last-child', '把这个帖子分享给朋友')
  };

  function decorate(file, root, kit) {
    var fn = decorators[file];
    if (!fn) return;
    try { fn(root, kit); } catch (e) { if (window.console) console.error('[toy features]', e); }
  }

  return { decorate: decorate, action: action };
})();

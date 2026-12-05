// B站 Toy JS SDK 的薄封装。SDK 由 shell.html 里的 <script> 加载成 window.toy；
// 不在 Toy 环境（本地预览、SDK 没加载到）时所有能力都安静地降级，不抛错。
// 数据类接口（作者资料、关注关系）不抛错，看返回的 status；动作类接口（跳转、分享）失败会 reject。
var VBToy = (function () {
  var cfg = typeof VBToyConfig !== 'undefined' ? VBToyConfig : {};
  var supportCache = {};
  var profilePromise = null;

  function sdk() {
    return typeof window !== 'undefined' && window.toy ? window.toy : null;
  }

  function available() { return !!sdk(); }

  // 当前环境是否支持某项能力（结果缓存，不重复问）
  function supports(ability) {
    var t = sdk();
    if (!t || typeof t.isSupport !== 'function') return Promise.resolve(false);
    if (!supportCache[ability]) {
      supportCache[ability] = Promise.resolve()
        .then(function () { return t.isSupport(ability); })
        .then(function (ok) { return !!ok; }, function () { return false; });
    }
    return supportCache[ability];
  }

  // 站内跳转。必须在用户点击事件里调用。成功返回 true，没跳成返回 false。
  function navigate(type, id) {
    var t = sdk();
    if (!t || !id || typeof t.navigate !== 'function') return Promise.resolve(false);
    try {
      return Promise.resolve(t.navigate({ type: type, id: String(id), extra: { from: 'toy' } }))
        .then(function () { return true; }, function () { return false; });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  function openSpace() { return navigate('space', cfg.authorMid); }

  // Toy 个人主页；还没填 id 时退回 B站空间
  function openHome() {
    return cfg.homeToyId ? navigate('toy', cfg.homeToyId) : openSpace();
  }

  // 拉起分享面板（仅 B站 App 内支持，调用前先用 supports('share') 判断）
  function share() {
    var t = sdk();
    if (!t || typeof t.share !== 'function') return Promise.resolve(false);
    try {
      return Promise.resolve(t.share({ path: cfg.sharePath || 'index.html' }))
        .then(function () { return true; }, function () { return false; });
    } catch (e) {
      return Promise.resolve(false);
    }
  }

  // 作者公开资料（昵称、头像、粉丝数…）。只取一次，本地复用。取不到返回 null。
  function authorProfile() {
    var t = sdk();
    if (!t || typeof t.getAuthorProfile !== 'function') return Promise.resolve(null);
    if (!profilePromise) {
      profilePromise = Promise.resolve()
        .then(function () { return t.getAuthorProfile(); })
        .then(function (r) { return r && r.status === 'ok' && r.data ? r.data : null; },
          function () { return null; });
    }
    return profilePromise;
  }

  // 当前玩家和作者的关系（是否已关注等）。每次调用都查一次：玩家去关注后回来要能拿到新状态。
  // 调用方自己控制频率（进页面查一次、从空间回来查一次），不要轮询。取不到返回 null。
  function authorRelation() {
    var t = sdk();
    if (!t || typeof t.getAuthorRelation !== 'function') return Promise.resolve(null);
    return Promise.resolve()
      .then(function () { return t.getAuthorRelation(); })
      .then(function (r) { return r && r.status === 'ok' && r.data ? r.data : null; },
        function () { return null; });
  }

  return {
    sdk: sdk,
    available: available,
    supports: supports,
    openSpace: openSpace,
    openHome: openHome,
    share: share,
    authorProfile: authorProfile,
    authorRelation: authorRelation
  };
})();

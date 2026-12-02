// 虚拟浏览器内核：网址表、历史栈、最近访问、收藏、备忘录、剧情标记。
// 纯逻辑，不碰 window / document。存储通过传入的 storage 适配器读写，
// 界面通过 subscribe() 拿到状态快照后自己渲染。
var VBBrowser = (function () {
  var Url = typeof VBUrl !== 'undefined' ? VBUrl : require('./url.js');

  var MAX_RECENT = 50;
  var MAX_HISTORY = 100;

  function create(opts) {
    var sites = opts.sites;
    var store = opts.storage;
    var now = opts.now || function () { return Date.now(); };
    var home = sites.home || 'about:home';
    var listeners = [];
    var muted = false;

    var saved = store.get('session', null);
    var history, index, seq;
    if (saved && saved.history && saved.history.length) {
      history = saved.history;
      index = Math.max(0, Math.min(saved.index | 0, history.length - 1));
      seq = saved.seq || history.length;
    } else {
      history = [{ id: 1, url: home }];
      index = 0;
      seq = 1;
    }

    var recent = store.get('recent', []);
    var favorites = store.get('favorites', []);
    var notes = store.get('notes', []);
    var flags = store.get('flags', {});
    var current = null;
    var visitCount = 0;
    var pendingScene = null;   // 等界面播放的全屏剧情（如开场介绍）

    // 页面数据里的函数（blocks、onEnter、actions）通过 ctx.api 调用这些
    var api = { open: open, setFlag: setFlag, getFlag: getFlag, search: search, playScene: playScene };

    function snapshot() {
      return {
        page: current,
        entryId: history[index].id,
        visit: visitCount,
        canBack: index > 0,
        canForward: index < history.length - 1,
        isFavorite: !!current && isFavorite(current.url),
        recent: recent,
        favorites: favorites,
        notes: notes,
        flags: flags,
        scene: pendingScene
      };
    }

    function emit() {
      if (muted) return;
      var snap = snapshot();
      listeners.slice().forEach(function (fn) { fn(snap); });
    }

    function saveSession() {
      store.set('session', { history: history, index: index, seq: seq });
    }

    function isUnlocked(def) {
      return !def.requires || def.requires.every(function (f) { return !!flags[f]; });
    }

    function makeCtx(url) {
      var parts = Url.split(url);
      return { url: url, path: parts.path, params: Url.parseQuery(parts.query), flags: flags, api: api };
    }

    // 进入当前历史项：查表 → onEnter → 生成页面模型 → 记入最近
    function visit() {
      var url = history[index].url;
      var ctx = makeCtx(url);
      var def = sites.pages[ctx.path];
      var found = !!def && isUnlocked(def);
      if (!found) def = sites.notFound;

      muted = true;
      try {
        if (found && typeof def.onEnter === 'function') def.onEnter(ctx);
        var title = typeof def.title === 'function' ? def.title(ctx) : def.title;
        var blocks = typeof def.blocks === 'function' ? def.blocks(ctx) : def.blocks;
        current = {
          url: url,
          path: ctx.path,
          found: found,
          title: title || ctx.path,
          blocks: blocks || [],
          style: def.style || null,
          theme: def.theme || null,
          loadDelay: def.loadDelay || 0
        };
      } finally {
        muted = false;
      }

      visitCount++;
      if (found && !def.private && url.indexOf('about:') !== 0) addRecent(url, current.title);
      saveSession();
      emit();
    }

    function addRecent(url, title) {
      recent = recent.filter(function (r) { return r.url !== url; });
      recent.unshift({ url: url, title: title, time: now() });
      if (recent.length > MAX_RECENT) recent.length = MAX_RECENT;
      store.set('recent', recent);
    }

    function open(input) {
      var target = Url.normalize(input, current ? current.url : null);
      if (!target) return false;
      if (current && target === current.url) { visit(); return true; }
      history = history.slice(0, index + 1);
      seq++;
      history.push({ id: seq, url: target });
      if (history.length > MAX_HISTORY) history.shift();
      index = history.length - 1;
      visit();
      return true;
    }

    // 替换当前历史项（原版的 location.replace）：后退时不会回到被替换的页面
    function replace(input) {
      var target = Url.normalize(input, current ? current.url : null);
      if (!target) return false;
      seq++;
      history[index] = { id: seq, url: target };
      visit();
      return true;
    }

    function back() { if (index > 0) { index--; visit(); } }
    function forward() { if (index < history.length - 1) { index++; visit(); } }
    function goHome() { open(home); }
    function reload() { visit(); }

    // 表单提交：调用 sites.actions[action]，按返回值处理
    // 返回值：{ message } 显示在表单下方；{ flags: {...} } 写入标记；{ open: 网址 } 跳转
    function submit(action, values) {
      var fn = sites.actions && sites.actions[action];
      if (typeof fn !== 'function') return { message: null, unknown: true };
      var res = fn(values || {}, makeCtx(current ? current.url : home)) || {};
      if (res.flags) {
        Object.keys(res.flags).forEach(function (k) { setFlag(k, res.flags[k]); });
      }
      if (res.open) open(res.open);
      return res;
    }

    function isFavorite(url) {
      return favorites.some(function (f) { return f.url === url; });
    }

    // 返回 true 已收藏 / false 已取消 / null 不可收藏
    function toggleFavorite() {
      if (!current || !current.found || current.url.indexOf('about:') === 0) return null;
      var url = current.url;
      var on;
      if (isFavorite(url)) {
        favorites = favorites.filter(function (f) { return f.url !== url; });
        on = false;
      } else {
        favorites.unshift({ url: url, title: current.title, time: now() });
        on = true;
      }
      store.set('favorites', favorites);
      emit();
      return on;
    }

    function removeFavorite(url) {
      favorites = favorites.filter(function (f) { return f.url !== url; });
      store.set('favorites', favorites);
      emit();
    }

    function clearRecent() {
      recent = [];
      store.set('recent', recent);
      emit();
    }

    function addNote(text) {
      var body = String(text || '').trim();
      if (!body) return null;
      var linkable = current && current.found && current.url.indexOf('about:') !== 0;
      var note = {
        id: now().toString(36) + Math.random().toString(36).slice(2, 6),
        text: body,
        url: linkable ? current.url : null,
        title: linkable ? current.title : null,
        time: now()
      };
      notes = [note].concat(notes);
      store.set('notes', notes);
      emit();
      return note.id;
    }

    function updateNote(id, text) {
      var body = String(text || '').trim();
      if (!body) return;
      notes = notes.map(function (n) {
        return n.id === id ? { id: n.id, text: body, url: n.url, title: n.title, time: now() } : n;
      });
      store.set('notes', notes);
      emit();
    }

    function removeNote(id) {
      notes = notes.filter(function (n) { return n.id !== id; });
      store.set('notes', notes);
      emit();
    }

    function setFlag(key, value) {
      if (value === undefined) value = true;
      if (value === false || value === null) delete flags[key];
      else flags[key] = value;
      store.set('flags', flags);
      emit();
    }

    function getFlag(key) { return flags[key]; }

    // 地址栏搜索：只搜标了 searchable 的公开页面，避免玩家绕过游戏内检索直接搜出剧情页
    function search(q) {
      var needle = String(q || '').trim().toLowerCase();
      if (!needle) return [];
      var results = [];
      Object.keys(sites.pages).forEach(function (path) {
        if (path.indexOf('about:') === 0) return;
        var d = sites.pages[path];
        if (!d.searchable || !isUnlocked(d)) return;
        var titles = [];
        if (typeof d.title === 'string') titles.push(d.title);
        else if (d.title && typeof d.title === 'object') {
          Object.keys(d.title).forEach(function (k) { titles.push(d.title[k]); });
        }
        var hay = [path].concat(titles, d.keywords || []).join(' ').toLowerCase();
        if (hay.indexOf(needle) >= 0) results.push({ url: path, title: d.title || path });
      });
      return results;
    }

    // 请求界面播放一段全屏剧情；界面通过 consumeScene() 取走
    function playScene(name) {
      pendingScene = name;
      emit();
    }

    function consumeScene() {
      var name = pendingScene;
      pendingScene = null;
      return name;
    }

    // 界面播完剧情后回报结果，由内容层决定接下来去哪
    function endScene(name, result) {
      if (typeof sites.onSceneEnd === 'function') sites.onSceneEnd(name, result || {}, api);
    }

    // 启动：先问内容层要不要播开场剧情，再进入当前页面
    function start() {
      if (typeof sites.startScene === 'function') {
        pendingScene = sites.startScene(makeCtx(history[index].url)) || null;
      }
      visit();
    }

    function subscribe(fn) {
      listeners.push(fn);
      return function () { listeners = listeners.filter(function (l) { return l !== fn; }); };
    }

    return {
      start: start,
      playScene: playScene,
      consumeScene: consumeScene,
      endScene: endScene,
      open: open,
      replace: replace,
      back: back,
      forward: forward,
      home: goHome,
      reload: reload,
      submit: submit,
      toggleFavorite: toggleFavorite,
      removeFavorite: removeFavorite,
      clearRecent: clearRecent,
      addNote: addNote,
      updateNote: updateNote,
      removeNote: removeNote,
      setFlag: setFlag,
      getFlag: getFlag,
      search: search,
      subscribe: subscribe,
      getState: snapshot
    };
  }

  return { create: create };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBBrowser;

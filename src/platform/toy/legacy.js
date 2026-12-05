// 原版页面运行环境（Toy 端）。
// 原版页面的正文和脚本由 tools/import_legacy.py 导入到 src/legacy/。这里给每个页面提供一个"假浏览器环境"：
//   location    读取的是原版文件路径和当前网址的参数；assign / replace / href= 都转成虚拟浏览器的跳转
//   localStorage 存进剧情标记（原版键名不变；新版已有对应标记的几项按 legacy-links.js 的别名表互通）
//   sessionStorage 只在本次打开期间有效
//   document.body / documentElement 指向页面根元素，原版加的 class、样式变量离开页面就消失
//   计时器、事件监听在离开页面时全部清理
// 原版页面里的 <a href> 也按文件名换成新网址；指向视频的下载链接改成直接播放。
// toy: 开头的链接是平台动作（关注、个人主页、分享）；站外链接不打开（平台不允许跳转站外）。
var VBLegacy = (function () {
  var sessionStore = {};
  var MEDIA_RE = /\.(mp4|webm|webp|png|jpe?g|gif|svg)$/i;
  var LEGACY_ORIGIN = 'https://legacy.local/';

  function basename(path) {
    return String(path || '').split('?')[0].split('#')[0].split('/').pop();
  }

  var i18nShim = {
    locale: 'zh-CN',
    ready: Promise.resolve(),
    t: function (key, fallback) { return fallback; },
    get: function (key, fallback) { return fallback === undefined ? null : fallback; },
    translateDocument: function () {},
    preserveLocaleInLinks: function () {}
  };

  function mount(container, block, kit) {
    var file = block.file;
    var def = VBLegacyPages[file];
    var Links = VBLegacyLinks;
    var browser = kit.browser;
    var root = container;
    var view = root.closest('.vb-view') || document.body;
    var alive = true;
    var timers = [];
    var intervals = [];
    var frames = [];
    var listeners = [];
    var scoped = {};

    root.className = 'b-custom vb-legacy' + (def.bodyClass ? ' ' + def.bodyClass : '');
    if (browser.getFlag('reducedStimulation')) root.classList.add('reduced-stimulation');
    root.innerHTML = def.html;

    var current = browser.getState().page;
    var parts = VBUrl.split(current.url);
    var search = parts.query ? '?' + parts.query : '';
    var legacyHref = LEGACY_ORIGIN + def.base + file + search;

    // ---------- 导航 ----------
    function resolve(href) {
      var raw = String(href || '');
      if (/^about:blank/i.test(raw)) return { url: 'about:blank' };
      var toyAction = /^toy:([a-z-]+)$/i.exec(raw);   // 平台动作：关注、个人主页、分享（见 features.js）
      if (toyAction) return { toy: toyAction[1].toLowerCase() };
      var u;
      try { u = new URL(raw, legacyHref); } catch (e) { return null; }
      var sameSite = u.origin === LEGACY_ORIGIN.slice(0, -1) || u.origin === window.location.origin;
      if (!sameSite) return { external: u.href };
      var name = basename(u.pathname);
      if (!name && u.hash) return { hash: u.hash };
      if (Links.files[name]) return { url: Links.files[name] + u.search };
      if (MEDIA_RE.test(name)) return { media: 'assets/' + name };
      return { url: 'about:blank' };
    }

    function go(href, replace) {
      var target = resolve(href);
      if (!target) return;
      if (target.toy) { VBToyFeatures.action(target.toy, kit); return; }
      if (target.external) return;   // Toy 平台不允许跳转站外，站外链接一律不打开
      if (target.media) { openMedia(target.media); return; }
      if (target.hash) { scrollToHash(target.hash); return; }
      alive = false;
      // 推迟到当前脚本执行完再跳，避免在页面挂载过程中重入
      Promise.resolve().then(function () {
        if (replace) browser.replace(target.url);
        else browser.open(target.url);
      });
    }

    function scrollToHash(hash) {
      var el = root.querySelector(hash);
      if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }

    var locationShim = {
      get href() { return legacyHref; },
      set href(v) { go(v, false); },
      get search() { return search; },
      get pathname() { return '/' + def.base + file; },
      get hash() { return ''; },
      get origin() { return LEGACY_ORIGIN.slice(0, -1); },
      get protocol() { return 'https:'; },
      get host() { return 'legacy.local'; },
      assign: function (v) { go(v, false); },
      replace: function (v) { go(v, true); },
      reload: function () { browser.reload(); },
      toString: function () { return legacyHref; }
    };

    // ---------- 存储 ----------
    var aliases = Links.storageAliases;
    var localShim = {
      getItem: function (key) {
        var a = aliases[key];
        if (a) {
          var v = browser.getFlag(a.flag);
          if (v === undefined || v === null || v === false) return null;
          return a.type === 'json' ? JSON.stringify(v) : String(v);
        }
        var raw = browser.getFlag('ls:' + key);
        return raw === undefined || raw === null ? null : String(raw);
      },
      setItem: function (key, value) {
        var a = aliases[key];
        if (a) {
          if (a.type === 'json') {
            try { browser.setFlag(a.flag, JSON.parse(value)); } catch (e) { browser.setFlag(a.flag, String(value)); }
          } else {
            browser.setFlag(a.flag, String(value) === 'true');
          }
          return;
        }
        browser.setFlag('ls:' + key, String(value));
      },
      removeItem: function (key) {
        var a = aliases[key];
        browser.setFlag(a ? a.flag : 'ls:' + key, null);
      },
      clear: function () {}
    };
    var sessionShim = {
      getItem: function (k) { return Object.prototype.hasOwnProperty.call(sessionStore, k) ? sessionStore[k] : null; },
      setItem: function (k, v) { sessionStore[k] = String(v); },
      removeItem: function (k) { delete sessionStore[k]; },
      clear: function () { sessionStore = {}; }
    };

    // ---------- 计时器和监听（离开页面时清理） ----------
    function st(fn, ms) {
      if (!alive) return 0;
      var args = Array.prototype.slice.call(arguments, 2);
      var id = window.setTimeout(function () { if (alive) fn.apply(null, args); }, ms);
      timers.push(id);
      return id;
    }
    function si(fn, ms) {
      if (!alive) return 0;
      var id = window.setInterval(function () { if (alive) fn(); }, ms);
      intervals.push(id);
      return id;
    }
    function raf(fn) {
      if (!alive) return 0;
      var id = window.requestAnimationFrame(function (t) { if (alive) fn(t); });
      frames.push(id);
      return id;
    }
    function listen(target, type, fn, opts) {
      if (!alive) return;
      target.addEventListener(type, fn, opts);
      listeners.push([target, type, fn, opts]);
    }
    function unlisten(target, type, fn, opts) {
      target.removeEventListener(type, fn, opts);
    }

    // ---------- 媒体播放（原版的视频下载链接） ----------
    function openMedia(src) {
      var box = document.createElement('div');
      box.className = 'vb-media';
      var media;
      if (/\.(mp4|webm)$/i.test(src)) {
        media = document.createElement('video');
        media.controls = true;
        media.autoplay = true;
        media.setAttribute('playsinline', '');
      } else {
        media = document.createElement('img');
      }
      media.src = src;
      var close = document.createElement('button');
      close.type = 'button';
      close.className = 'vb-media-close';
      close.textContent = '×';
      close.setAttribute('aria-label', '关闭');
      close.addEventListener('click', function () { box.remove(); });
      box.appendChild(media);
      box.appendChild(close);
      root.appendChild(box);
    }

    // ---------- window / document 代理 ----------
    function bindIfFn(target, prop) {
      var v = target[prop];
      if (typeof v === 'function' && /^[a-z]/.test(String(prop))) return v.bind(target);
      return v;
    }

    var docOverrides = {
      body: root,
      documentElement: root,
      location: locationShim,
      addEventListener: function (t, f, o) { listen(document, t, f, o); },
      removeEventListener: function (t, f, o) { unlisten(document, t, f, o); },
      querySelector: function (s) { return root.querySelector(s); },
      querySelectorAll: function (s) { return root.querySelectorAll(s); },
      getElementById: function (id) { return root.querySelector('#' + CSS.escape(id)); }
    };
    var docProxy = new Proxy(document, {
      get: function (t, p) {
        if (p === 'title') return def.title;
        if (Object.prototype.hasOwnProperty.call(docOverrides, p)) return docOverrides[p];
        return bindIfFn(t, p);
      },
      set: function (t, p, v) {
        if (p === 'title') return true;
        t[p] = v;
        return true;
      }
    });

    var winProxy;
    var winOverrides = {
      document: docProxy,
      location: locationShim,
      localStorage: localShim,
      sessionStorage: sessionShim,
      setTimeout: st,
      clearTimeout: function (id) { window.clearTimeout(id); },
      setInterval: si,
      clearInterval: function (id) { window.clearInterval(id); },
      requestAnimationFrame: raf,
      cancelAnimationFrame: function (id) { window.cancelAnimationFrame(id); },
      addEventListener: function (t, f, o) { listen(window, t, f, o); },
      removeEventListener: function (t, f, o) { unlisten(window, t, f, o); },
      gameI18n: i18nShim,
      open: function (href) {
        go(href, false);
        return null;
      },
      close: function () {},
      scrollTo: function (x, y) {
        if (typeof x === 'object' && x) view.scrollTo(x);
        else view.scrollTo(x || 0, y || 0);
      }
    };
    winProxy = new Proxy(window, {
      get: function (t, p) {
        if (p === 'window' || p === 'self' || p === 'globalThis') return winProxy;
        if (Object.prototype.hasOwnProperty.call(winOverrides, p)) return winOverrides[p];
        if (Object.prototype.hasOwnProperty.call(scoped, p)) return scoped[p];
        return bindIfFn(t, p);
      },
      set: function (t, p, v) { scoped[p] = v; return true; },
      has: function (t, p) { return p in winOverrides || p in scoped || p in t; }
    });

    // ---------- 页面链接 ----------
    function onClick(e) {
      if (e.defaultPrevented) return;
      var a = e.target && e.target.closest ? e.target.closest('a[href]') : null;
      if (!a || !root.contains(a)) return;
      e.preventDefault();
      go(a.getAttribute('href'), false);
    }
    root.addEventListener('click', onClick);

    // 原版全屏页面用 100vh，这里换成内容区高度
    function setVh() { root.style.setProperty('--vb-vh', view.clientHeight + 'px'); }
    setVh();
    listen(window, 'resize', setVh);

    addPageIndex();
    VBToyFeatures.decorate(file, root, kit);

    // ---------- 依次运行原版脚本 ----------
    def.scripts.forEach(function (key) {
      if (!alive) return;
      var fn = VBLegacyScripts[key];
      if (!fn) return;
      try {
        fn.call(winProxy, winProxy, docProxy, localShim, sessionShim, locationShim,
          st, winOverrides.clearTimeout, si, winOverrides.clearInterval, raf, winOverrides.cancelAnimationFrame);
      } catch (err) {
        if (window.console) console.error('[legacy ' + key + ']', err);
      }
    });

    // 原版 pagination.js：游戏主线 / Extra 页码
    function addPageIndex() {
      if (root.querySelector('.page-index-note')) return;
      var n = Links.mainPages[file];
      var extra = Links.extraPages[file];
      if (file === 'admin-file-view.html') {
        var q = VBUrl.parseQuery(parts.query);
        n = Links.fileViewPages[q.role + ':' + q.file];
      }
      if (!n && !extra) return;
      var note = document.createElement('span');
      note.className = 'page-index-note page-index-note-fixed';
      note.textContent = extra ? 'ex' + extra + '/' + Links.totalExtra : n + '/' + Links.totalMain;
      note.setAttribute('aria-label', extra
        ? 'Extra 第 ' + extra + ' 页，共 ' + Links.totalExtra + ' 页'
        : '游戏主线第 ' + n + ' 页，共 ' + Links.totalMain + ' 页');
      root.appendChild(note);
    }

    kit.onLeave(function () {
      alive = false;
      timers.forEach(function (id) { window.clearTimeout(id); });
      intervals.forEach(function (id) { window.clearInterval(id); });
      frames.forEach(function (id) { window.cancelAnimationFrame(id); });
      listeners.forEach(function (l) { l[0].removeEventListener(l[1], l[2], l[3]); });
      root.removeEventListener('click', onClick);
      root.querySelectorAll('video, audio').forEach(function (m) { try { m.pause(); } catch (e) { /* 忽略 */ } });
      if (document.pointerLockElement && root.contains(document.pointerLockElement)) document.exitPointerLock();
    });
  }

  return { mount: mount };
})();

// 云存档：把剧情进度同步到 B站 Toy 的云存储，换设备、清缓存后还能接着玩。
// 本地 localStorage 仍是主存储，云端只是备份；不在 Toy 环境或没登录时这一层什么都不做。
//
// 云存储的调用额度是同一个 Toy 的全部玩家共享的，所以这里严格控制节奏：
//   读：每次打开只读一次（启动时），读失败的话等到要上传前再补读一次，不轮询。
//   写：进度有变化后攒 20 秒再写，两次写入至少间隔 30 秒；切到后台 / 关闭页面时补写一次。
//       一次 setCloudStorage 带上全部分片，不逐个 key 调。内容没变就不写。
//   限流（307044）或其他网络错误：指数退避（30 秒起，最长 10 分钟），不立即重试。
//
// 云存储单个 value 上限 1024 字节、最多 128 个 key，所以存档拆成若干片：
//   sv_meta = { v: 存档版本, t: 修改时间, n: 分片数 }，sv_0 … sv_(n-1) 拼起来是存档 JSON。
var VBCloud = (function () {
  var TRACKED = { session: 1, flags: 1, favorites: 1, notes: 1 };
  var CHUNK = 1000;            // 每片字符数（内容已转成纯 ASCII，1 字符 = 1 字节）
  var MAX_CHUNKS = 100;
  var WRITE_DELAY = 20000;
  var WRITE_GAP = 30000;
  var BACKOFF_MIN = 30000;
  var BACKOFF_MAX = 600000;

  var store = null;            // 原始存储适配器
  var version = 1;
  var meta = { t: 0, up: 0 };  // t：本地进度最后修改时间；up：已和云端对齐到的时间
  var lastContent = null;      // 本地进度当前的内容（不含时间），用来判断有没有真的变化
  var uploaded = null;         // 上次成功上传的内容
  var readDone = false;        // 本次打开是否已成功读过云端
  var canUpload = false;       // 只有确认云端没有"没见过的新进度"才允许上传
  var disabled = false;        // 不在 Toy 环境 / 未登录：整层关闭
  var booted = false;
  var timer = null;
  var busy = false;
  var lastWrite = 0;
  var backoff = 0;
  var blockedUntil = 0;
  var state = 'off';           // off | synced | pending | limited | newer
  var listeners = [];

  function sdk() { return typeof VBToy !== 'undefined' ? VBToy.sdk() : null; }

  function setState(s) {
    if (state === s) return;
    state = s;
    listeners.slice().forEach(function (fn) { try { fn(s); } catch (e) { /* 忽略 */ } });
  }

  function toAscii(s) {
    return s.replace(/[\u0080-￿]/g, function (c) {
      return '\\u' + ('0000' + c.charCodeAt(0).toString(16)).slice(-4);
    });
  }

  function currentUrl() {
    var s = store.get('session', null);
    if (!s || !s.history || !s.history.length) return null;
    var i = Math.max(0, Math.min(s.index | 0, s.history.length - 1));
    return s.history[i].url || null;
  }

  function localData() {
    return {
      url: currentUrl(),
      flags: store.get('flags', {}),
      favorites: store.get('favorites', []),
      notes: store.get('notes', [])
    };
  }

  function contentOf(data) { return JSON.stringify(data); }

  function saveMeta() { store.set('cloud', meta); }

  // ---------- 读云端 ----------
  function parseCloud(all) {
    if (!all || !all.sv_meta) return null;
    try {
      var m = JSON.parse(all.sv_meta);
      if (!m || m.v !== version || !(m.n > 0)) return null;
      var text = '';
      for (var i = 0; i < m.n; i++) {
        if (typeof all['sv_' + i] !== 'string') return null;
        text += all['sv_' + i];
      }
      var data = JSON.parse(text);
      return data && typeof data === 'object' ? { t: m.t || 0, data: data } : null;
    } catch (e) {
      return null;
    }
  }

  function readCloud() {
    var t = sdk();
    return Promise.resolve().then(function () { return t.getCloudStorage(); }).then(parseCloud);
  }

  function isRateLimit(err) {
    return !!err && err.type === 'http_error' && Number(err.code) === 307044;
  }

  // 未登录、参数非法之类重试无用的错误：本次打开不再碰云存储
  function isFatal(err) {
    return !!err && !!err.type && err.type !== 'http_error';
  }

  function onError(err) {
    if (isFatal(err)) {
      disabled = true;
      setState('off');
      return;
    }
    backoff = backoff ? Math.min(backoff * 2, BACKOFF_MAX) : BACKOFF_MIN;
    blockedUntil = Date.now() + backoff;
    if (isRateLimit(err)) setState('limited');
  }

  // ---------- 合并（只在启动前做，这时内核还没读存档） ----------
  function unionBy(key, a, b) {
    var seen = {};
    var out = [];
    (a || []).concat(b || []).forEach(function (item) {
      if (!item || seen[item[key]]) return;
      seen[item[key]] = 1;
      out.push(item);
    });
    return out;
  }

  function writeLocal(data, keepSession) {
    store.set('flags', data.flags || {});
    store.set('favorites', data.favorites || []);
    store.set('notes', data.notes || []);
    if (!keepSession && data.url) {
      store.set('session', { history: [{ id: 1, url: data.url }], index: 0, seq: 1 });
    }
  }

  // 启动前拿到云端存档后的处理。返回 true 表示本地存档被改写了。
  function reconcile(cloud) {
    readDone = true;
    canUpload = true;
    if (!cloud || cloud.t <= meta.up) return false;       // 云端没有没见过的新进度

    var localChanged = meta.t > meta.up;
    if (!localChanged) {
      // 本地没有未同步的改动：直接用云端的（换设备、清缓存后回来）
      writeLocal(cloud.data, false);
      meta.t = cloud.t;
      meta.up = cloud.t;
      uploaded = contentOf(localData());
    } else {
      // 两边都有新进度：剧情标记取并集（标记只增不减），收藏和备忘录按条目合并，停留页面保持本机的
      var local = localData();
      var flags = {};
      Object.keys(cloud.data.flags || {}).forEach(function (k) { flags[k] = cloud.data.flags[k]; });
      Object.keys(local.flags || {}).forEach(function (k) { flags[k] = local.flags[k]; });
      writeLocal({
        flags: flags,
        favorites: unionBy('url', local.favorites, cloud.data.favorites),
        notes: unionBy('id', local.notes, cloud.data.notes)
      }, true);
      meta.t = Date.now();
      meta.up = cloud.t;
    }
    saveMeta();
    lastContent = contentOf(localData());
    return true;
  }

  // 启动前调用：最多等 timeoutMs 毫秒。超时就先开始游戏，本次打开不上传（避免盖掉云端更新的进度）。
  function restore(timeoutMs) {
    var t = sdk();
    if (!store || !t || typeof t.getCloudStorage !== 'function' || typeof t.setCloudStorage !== 'function') {
      disabled = true;
      return Promise.resolve(false);
    }
    return new Promise(function (resolve) {
      var settled = false;
      var limit = setTimeout(function () { settled = true; resolve(false); }, timeoutMs || 2500);
      readCloud().then(function (cloud) {
        if (settled) {
          // 迟到的结果：游戏已经开始，不能再改本地存档
          readDone = true;
          if (!cloud || cloud.t <= meta.up) { canUpload = true; setState(dirty() ? 'pending' : 'synced'); schedule(); }
          else setState('newer');
          return;
        }
        settled = true;
        clearTimeout(limit);
        var changed = reconcile(cloud);
        setState(dirty() ? 'pending' : 'synced');
        resolve(changed);
      }, function (err) {
        onError(err);
        if (settled) return;
        settled = true;
        clearTimeout(limit);
        resolve(false);
      });
    });
  }

  // ---------- 写云端 ----------
  function dirty() { return lastContent !== uploaded; }

  function buildItems(data, t) {
    var variants = [
      data,
      { url: data.url, flags: data.flags, favorites: data.favorites, notes: [] },
      { url: data.url, flags: data.flags, favorites: [], notes: [] }
    ];
    for (var v = 0; v < variants.length; v++) {
      var text = toAscii(JSON.stringify(variants[v]));
      var n = Math.ceil(text.length / CHUNK);
      if (n > MAX_CHUNKS) continue;      // 太大：先不带备忘录，再不带收藏
      var items = { sv_meta: JSON.stringify({ v: version, t: t, n: n }) };
      for (var i = 0; i < n; i++) items['sv_' + i] = text.slice(i * CHUNK, (i + 1) * CHUNK);
      return items;
    }
    return null;
  }

  function schedule() {
    if (disabled || !booted || timer || busy || !dirty()) return;
    var now = Date.now();
    var wait = Math.max(WRITE_DELAY, lastWrite + WRITE_GAP - now, blockedUntil - now);
    timer = setTimeout(function () { timer = null; flush(false); }, wait);
  }

  // urgent：切到后台 / 关闭页面时的补写，不等 20 秒，但仍然遵守写入间隔和退避
  function flush(urgent) {
    if (disabled || !booted || busy || !dirty()) return;
    var now = Date.now();
    if (now < blockedUntil) { schedule(); return; }
    if (urgent && now - lastWrite < WRITE_GAP) { schedule(); return; }
    if (timer) { clearTimeout(timer); timer = null; }

    busy = true;
    var first = readDone ? Promise.resolve() : readCloud().then(function (cloud) {
      // 启动时没读成，上传前补读一次确认云端没有更新的进度
      readDone = true;
      if (cloud && cloud.t > meta.up) setState('newer');
      else canUpload = true;
    });

    first.then(function () {
      if (!canUpload) return null;
      var data = localData();
      var content = contentOf(data);
      var items = buildItems(data, meta.t);
      if (!items) return null;
      lastWrite = Date.now();
      return Promise.resolve(sdk().setCloudStorage(items)).then(function () {
        uploaded = content;
        meta.up = meta.t;
        saveMeta();
        backoff = 0;
        setState(dirty() ? 'pending' : 'synced');
      });
    }).then(function () {
      busy = false;
      schedule();
    }, function (err) {
      busy = false;
      onError(err);
      schedule();
    });
  }

  // ---------- 接入 ----------
  // 包一层存储适配器：进度相关的键有变化时记下修改时间，并安排上传
  function attach(storage, opts) {
    store = storage;
    version = (opts && opts.version) || 1;
    var saved = storage.get('cloud', null);
    if (saved && typeof saved === 'object') meta = { t: saved.t || 0, up: saved.up || 0 };
    lastContent = contentOf(localData());
    if (meta.t <= meta.up) uploaded = lastContent;

    function changed(key) {
      if (!TRACKED[key]) return;
      var content = contentOf(localData());
      if (content === lastContent) return;
      lastContent = content;
      meta.t = Date.now();
      saveMeta();
      if (!disabled && canUpload) setState('pending');
      schedule();
    }

    return {
      get: storage.get,
      set: function (key, value) { storage.set(key, value); changed(key); },
      remove: function (key) { storage.remove(key); changed(key); }
    };
  }

  // 游戏启动后调用：开始监听"切到后台 / 关闭页面"
  function start() {
    booted = true;
    if (disabled) return;
    document.addEventListener('visibilitychange', function () {
      if (document.visibilityState === 'hidden') flush(true);
    });
    window.addEventListener('pagehide', function () { flush(true); });
    var t = sdk();
    if (t && typeof t.onPageClose === 'function' && typeof VBToy !== 'undefined') {
      VBToy.supports('onPageClose').then(function (ok) {
        if (!ok) return;
        try { t.onPageClose(function () { flush(true); }); } catch (e) { /* 忽略 */ }
      });
    }
    schedule();
  }

  function onState(fn) {
    listeners.push(fn);
    return function () { listeners = listeners.filter(function (l) { return l !== fn; }); };
  }

  return {
    attach: attach,
    restore: restore,
    start: start,
    onState: onState,
    getState: function () { return state; }
  };
})();

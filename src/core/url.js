// 虚拟网址规范化。纯逻辑，不碰 window / document，Toy 和微信共用。
// 规范形式：host/path（小写、无协议、无 www、无末尾斜杠），或 about:xxx。
var VBUrl = (function () {
  function split(url) {
    var s = String(url || '');
    var i = s.indexOf('?');
    return i < 0 ? { path: s, query: '' } : { path: s.slice(0, i), query: s.slice(i + 1) };
  }

  function decode(s) {
    try { return decodeURIComponent(s.replace(/\+/g, ' ')); } catch (e) { return s; }
  }

  function parseQuery(q) {
    var out = {};
    if (!q) return out;
    q.split('&').forEach(function (pair) {
      if (!pair) return;
      var kv = pair.split('=');
      out[decode(kv[0])] = decode(kv.slice(1).join('='));
    });
    return out;
  }

  // 去掉空段和 "."，处理 ".."（不越过 host）
  function cleanSegments(segs) {
    var out = [];
    for (var i = 0; i < segs.length; i++) {
      var p = segs[i];
      if (p === '' || p === '.') continue;
      if (p === '..') { if (out.length > 1) out.pop(); continue; }
      out.push(p);
    }
    return out;
  }

  function finish(path, query) {
    path = path.toLowerCase().replace(/^www\./, '');
    return path + (query ? '?' + query : '');
  }

  // input：地址栏输入或页面里的链接；base：当前网址（用于相对链接）
  // 返回规范网址；无法解析时返回 null；不像网址的输入转成站内搜索
  function normalize(input, base) {
    var raw = String(input == null ? '' : input).trim();
    if (!raw) return null;

    if (/^about:/i.test(raw)) {
      var a = split(raw);
      return a.path.toLowerCase() + (a.query ? '?' + a.query : '');
    }

    var isRelative = /^\.{1,2}(\/|$)/.test(raw) || raw.charAt(0) === '/';
    if (isRelative) {
      if (!base || /^about:/.test(base)) return null;
      var b = split(base).path.split('/');
      var r = split(raw);
      var start = raw.charAt(0) === '/' ? [b[0]] : (b.length > 1 ? b.slice(0, -1) : b.slice());
      return finish(cleanSegments(start.concat(r.path.split('/'))).join('/'), r.query);
    }

    var s = raw.replace(/^[a-z][a-z0-9+.-]*:\/\//i, '');
    var host = s.split(/[\/?]/)[0];
    if (/\s/.test(s) || host.indexOf('.') < 0) {
      return 'about:search?q=' + encodeURIComponent(raw);
    }
    var p = split(s);
    return finish(cleanSegments(p.path.split('/')).join('/'), p.query);
  }

  return { split: split, parseQuery: parseQuery, normalize: normalize };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBUrl;

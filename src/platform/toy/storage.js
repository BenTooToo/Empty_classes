// Toy 端存储适配：localStorage，不可用时退回内存。
// 微信端换成 wx.getStorageSync / wx.setStorageSync，接口保持 get / set / remove。
var VBStorage = (function () {
  function create(prefix) {
    var mem = {};
    var ls = null;
    try {
      ls = window.localStorage;
      var probe = prefix + '__probe';
      ls.setItem(probe, '1');
      ls.removeItem(probe);
    } catch (e) {
      ls = null;
    }

    function read(key) {
      if (Object.prototype.hasOwnProperty.call(mem, key)) return mem[key];
      try { return ls ? ls.getItem(prefix + key) : null; } catch (e) { return null; }
    }

    return {
      get: function (key, fallback) {
        var raw = read(key);
        if (raw == null) return fallback;
        try { return JSON.parse(raw); } catch (e) { return fallback; }
      },
      set: function (key, value) {
        var raw = JSON.stringify(value);
        mem[key] = raw;
        try { if (ls) ls.setItem(prefix + key, raw); } catch (e) { /* 配额满时只留在内存 */ }
      },
      remove: function (key) {
        delete mem[key];
        try { if (ls) ls.removeItem(prefix + key); } catch (e) { /* 忽略 */ }
      }
    };
  }

  return { create: create };
})();

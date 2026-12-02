// 行内标记解析：[文字](网址) 和 **加粗**。输出片段数组，
// Toy 端渲染成 DOM，微信端渲染成 <text>，两边共用同一份解析结果。
var VBInline = (function () {
  var RE = /\[([^\]]+)\]\(([^)\s]+)\)|\*\*([^*]+)\*\*/g;

  function parse(str) {
    var s = String(str == null ? '' : str);
    var out = [];
    var last = 0;
    var m;
    RE.lastIndex = 0;
    while ((m = RE.exec(s))) {
      if (m.index > last) out.push({ t: 'text', v: s.slice(last, m.index) });
      if (m[1] != null) out.push({ t: 'link', v: m[1], href: m[2] });
      else out.push({ t: 'b', v: m[3] });
      last = RE.lastIndex;
    }
    if (last < s.length) out.push({ t: 'text', v: s.slice(last) });
    return out;
  }

  return { parse: parse };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBInline;

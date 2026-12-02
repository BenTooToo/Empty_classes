// 由原版导入的页面（src/legacy/pages.js）：按 legacy-links.js 的网址注册，交给 legacy 自定义块运行。
var VBPagesLegacy = (function () {
  var Links = typeof VBLegacyLinks !== 'undefined' ? VBLegacyLinks : require('../legacy-links.js');
  var Pages = typeof VBLegacyPages !== 'undefined' ? VBLegacyPages : require('../../legacy/pages.js');
  var pages = {};
  Object.keys(Pages).forEach(function (file) {
    var url = Links.files[file];
    if (!url) throw new Error('原版页面没有对应网址：' + file);
    pages[url] = {
      title: Pages[file].title,
      theme: 'legacy',
      blocks: [{ type: 'custom', name: 'legacy', file: file }]
    };
  });
  return pages;
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBPagesLegacy;

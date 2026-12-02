// Toy 端入口：组装存储、内核、视图。
(function () {
  var storage = VBStorage.create('vb:' + VBSites.id + ':' + (VBSites.saveVersion || 1) + ':');
  var preferred = (navigator.languages && navigator.languages.length)
    ? navigator.languages
    : [navigator.language || 'en'];
  var languages = VBSites.languages || VBI18n.langs;
  var lang = languages.length === 1
    ? languages[0]
    : VBI18n.pick(preferred, storage.get('lang', null), languages);

  var browser = VBBrowser.create({ sites: VBSites, storage: storage });
  VBView.mount(document.getElementById('app'), browser, {
    lang: lang,
    storage: storage,
    components: Object.assign({ legacy: VBLegacy.mount }, VBComponents),
    scenes: VBSites.scenes,
    siteName: VBSites.name,
    languages: languages
  });
  browser.start();
})();

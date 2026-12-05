// Toy 端入口：组装存储、云存档、内核、视图。
(function () {
  var local = VBStorage.create('vb:' + VBSites.id + ':' + (VBSites.saveVersion || 1) + ':');
  // 进度相关的读写经过云存档这一层（不在 Toy 环境或没登录时它什么都不做）
  var storage = VBCloud.attach(local, { version: VBSites.saveVersion || 1 });

  function boot() {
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
    VBCloud.start();
  }

  // 先看云端有没有更新的进度（最多等 2.5 秒），再启动；内核启动后就不能再换存档了
  VBCloud.restore(2500).then(boot, boot);
})();

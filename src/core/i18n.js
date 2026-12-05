// 浏览器外壳的界面文字。首次按设备语言选择，不支持的语言显示英文；
// 玩家手动选择后保留。页面内容的多语言用 { zh, fr, en } 对象，见 text()。
var VBI18n = (function () {
  var dict = {
    zh: {
      address: '输入网址或搜索', reload: '刷新', back: '后退', forward: '前进', home: '起始页',
      favorite: '收藏', panel: '最近 · 收藏 · 备忘录', close: '关闭',
      recent: '最近', favorites: '收藏', notes: '备忘录',
      clear: '清空', confirm: '再点一次确认', remove: '移除',
      emptyRecent: '还没有访问记录', emptyFavorites: '还没有收藏', emptyNotes: '还没有备忘',
      notePlaceholder: '记点什么…', addNote: '添加', attachTo: '关联：',
      edit: '编辑', save: '保存', cancel: '取消', delete: '删除',
      favAdded: '已收藏', favRemoved: '已取消收藏', favUnavailable: '这个页面无法收藏',
      language: '语言', submit: '提交', unknownAction: '操作无效',
      cloudSynced: '云存档：已同步', cloudPending: '云存档：等待同步', cloudLimited: '云存档：服务器繁忙，稍后自动重试',
      cloudNewer: '云存档：云端有更新的进度，重新打开游戏后载入'
    },
    fr: {
      address: 'Saisir une adresse ou rechercher', reload: 'Actualiser', back: 'Précédent', forward: 'Suivant', home: 'Accueil',
      favorite: 'Favori', panel: 'Récents · Favoris · Notes', close: 'Fermer',
      recent: 'Récents', favorites: 'Favoris', notes: 'Notes',
      clear: 'Effacer', confirm: 'Toucher encore pour confirmer', remove: 'Retirer',
      emptyRecent: 'Aucune page visitée', emptyFavorites: 'Aucun favori', emptyNotes: 'Aucune note',
      notePlaceholder: 'Noter quelque chose…', addNote: 'Ajouter', attachTo: 'Liée à : ',
      edit: 'Modifier', save: 'Enregistrer', cancel: 'Annuler', delete: 'Supprimer',
      favAdded: 'Ajouté aux favoris', favRemoved: 'Retiré des favoris', favUnavailable: 'Impossible d’ajouter cette page',
      language: 'Langue', submit: 'Envoyer', unknownAction: 'Action invalide',
      cloudSynced: 'Sauvegarde en ligne : à jour', cloudPending: 'Sauvegarde en ligne : en attente', cloudLimited: 'Sauvegarde en ligne : serveur occupé, nouvel essai automatique',
      cloudNewer: 'Sauvegarde en ligne : une progression plus récente sera chargée à la prochaine ouverture'
    },
    en: {
      address: 'Enter address or search', reload: 'Reload', back: 'Back', forward: 'Forward', home: 'Start page',
      favorite: 'Bookmark', panel: 'Recent · Bookmarks · Notes', close: 'Close',
      recent: 'Recent', favorites: 'Bookmarks', notes: 'Notes',
      clear: 'Clear', confirm: 'Tap again to confirm', remove: 'Remove',
      emptyRecent: 'No pages visited yet', emptyFavorites: 'No bookmarks yet', emptyNotes: 'No notes yet',
      notePlaceholder: 'Write something…', addNote: 'Add', attachTo: 'Linked to: ',
      edit: 'Edit', save: 'Save', cancel: 'Cancel', delete: 'Delete',
      favAdded: 'Bookmarked', favRemoved: 'Bookmark removed', favUnavailable: 'This page can’t be bookmarked',
      language: 'Language', submit: 'Submit', unknownAction: 'Invalid action',
      cloudSynced: 'Cloud save: up to date', cloudPending: 'Cloud save: waiting to sync', cloudLimited: 'Cloud save: server busy, will retry automatically',
      cloudNewer: 'Cloud save: newer progress will load next time you open the game'
    }
  };

  var langs = ['zh', 'fr', 'en'];
  var names = { zh: '中文', fr: 'Français', en: 'English' };

  // preferred：设备语言列表（如 navigator.languages）；saved：玩家手动选过的语言；
  // enabled：本版本启用的语言（默认全部）
  function pick(preferred, saved, enabled) {
    var ok = function (code) { return !!dict[code] && (!enabled || enabled.indexOf(code) >= 0); };
    if (saved && ok(saved)) return saved;
    var list = preferred || [];
    for (var i = 0; i < list.length; i++) {
      var base = String(list[i] || '').toLowerCase().split(/[-_]/)[0];
      if (ok(base)) return base;
    }
    return ok('en') ? 'en' : (enabled && enabled[0]) || 'en';
  }

  function t(lang, key) {
    return (dict[lang] && dict[lang][key]) || dict.en[key] || key;
  }

  // 页面内容文字：字符串直接用；对象按 当前语言 → en → 第一个 取值
  function text(v, lang) {
    if (v == null) return '';
    if (typeof v === 'object') {
      if (v[lang] != null) return String(v[lang]);
      if (v.en != null) return String(v.en);
      var keys = Object.keys(v);
      return keys.length ? String(v[keys[0]]) : '';
    }
    return String(v);
  }

  function htmlLang(lang) {
    return lang === 'zh' ? 'zh-CN' : lang;
  }

  return { pick: pick, t: t, text: text, langs: langs, names: names, htmlLang: htmlLang };
})();

if (typeof module !== 'undefined' && module.exports) module.exports = VBI18n;

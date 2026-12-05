// Toy 端视图层：把内核状态渲染成 DOM。迁移微信时只重写这一层。
// 不改真实网址（不用 location.hash / history API），所有导航都在内核里完成。
var VBView = (function () {
  var SVGNS = 'http://www.w3.org/2000/svg';
  var ICONS = {
    back: '<path d="M15 5l-7 7 7 7"/>',
    forward: '<path d="M9 5l7 7-7 7"/>',
    home: '<path d="M4 11.5L12 4l8 7.5"/><path d="M6.5 10v10h11V10"/>',
    star: '<path d="M12 3.8l2.5 5.1 5.6.8-4 4 .9 5.6-5-2.6-5 2.6.9-5.6-4-4 5.6-.8z"/>',
    panel: '<path d="M5 6h14M5 12h14M5 18h9"/>',
    reload: '<path d="M19 12a7 7 0 1 1-2.1-5"/><path d="M19 4.5V8h-3.5"/>',
    lock: '<rect x="6" y="11" width="12" height="9" rx="2"/><path d="M8.5 11V8a3.5 3.5 0 0 1 7 0v3"/>',
    close: '<path d="M6 6l12 12M18 6L6 18"/>'
  };

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  function icon(name) {
    var s = document.createElementNS(SVGNS, 'svg');
    s.setAttribute('viewBox', '0 0 24 24');
    s.setAttribute('aria-hidden', 'true');
    s.innerHTML = ICONS[name];
    return s;
  }

  function iconButton(name) {
    var b = el('button', 'vb-icon-btn');
    b.type = 'button';
    b.appendChild(icon(name));
    return b;
  }

  var TEXT_TAGS = ['span', 'strong', 'em', 'b', 'small', 'time', 'dt', 'dd', 'label', 'div'];
  var BOX_TAGS = ['div', 'section', 'article', 'header', 'footer', 'aside', 'main', 'nav', 'dl', 'p'];
  function pickTag(tag, allowed, fallback) {
    return allowed.indexOf(tag) >= 0 ? tag : fallback;
  }

  // 地址栏和列表里显示解码后的网址（搜索词不显示成 %E5...）
  function displayUrl(url) {
    try { return decodeURIComponent(url); } catch (e) { return url; }
  }

  var CLOUD_TEXT = { synced: 'cloudSynced', pending: 'cloudPending', limited: 'cloudLimited', newer: 'cloudNewer' };

  function mount(root, browser, opts) {
    var storage = opts.storage;
    var components = opts.components || {};
    var scenes = opts.scenes || {};
    var languages = opts.languages || VBI18n.langs;
    var siteName = opts.siteName;
    var lang = opts.lang;
    var T = function (k) { return VBI18n.t(lang, k); };
    var L = function (v) { return VBI18n.text(v, lang); };

    var state = null;
    var lastVisit = -1;
    var lastEntryId = null;
    var scrollMemory = {};
    var loadToken = 0;
    var sheetOpen = false;
    var tab = 'recent';
    var draft = '';
    var editingId = null;
    var editDraft = '';
    var pending = null;
    var pendingTimer = null;
    var toastTimer = null;
    var scenePlaying = false;
    var leaveHandlers = [];   // 当前页面的清理函数（自定义块通过 kit.onLeave 注册）

    // ---------- 结构 ----------
    root.textContent = '';
    var app = el('div', 'vb');

    var top = el('header', 'vb-top');
    var form = el('form', 'vb-address');
    form.setAttribute('role', 'search');
    var lock = el('span', 'vb-lock');
    lock.appendChild(icon('lock'));
    var input = el('input', 'vb-url');
    input.type = 'text';
    input.setAttribute('inputmode', 'url');
    input.setAttribute('autocomplete', 'off');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('spellcheck', 'false');
    input.setAttribute('enterkeyhint', 'go');
    var bReload = iconButton('reload');
    form.appendChild(lock);
    form.appendChild(input);
    form.appendChild(bReload);
    var progress = el('div', 'vb-progress');
    top.appendChild(form);
    top.appendChild(progress);

    var view = el('main', 'vb-view');
    var page = el('article', 'vb-page');
    view.appendChild(page);

    var bar = el('nav', 'vb-bar');
    var bBack = iconButton('back');
    var bForward = iconButton('forward');
    var bHome = iconButton('home');
    var bFav = iconButton('star');
    var bPanel = iconButton('panel');
    [bBack, bForward, bHome, bFav, bPanel].forEach(function (b) { bar.appendChild(b); });

    var sheet = el('div', 'vb-sheet');
    sheet.hidden = true;
    var backdrop = el('div', 'vb-sheet-backdrop');
    var sheetBody = el('section', 'vb-sheet-body');
    sheetBody.setAttribute('role', 'dialog');
    sheetBody.setAttribute('aria-modal', 'true');
    var sheetHead = el('div', 'vb-sheet-head');
    var tabs = el('div', 'vb-tabs');
    tabs.setAttribute('role', 'tablist');
    var bClose = iconButton('close');
    sheetHead.appendChild(tabs);
    sheetHead.appendChild(bClose);
    var sheetList = el('div', 'vb-sheet-list');
    var sheetFoot = el('div', 'vb-sheet-foot');
    sheetBody.appendChild(sheetHead);
    sheetBody.appendChild(sheetList);
    sheetBody.appendChild(sheetFoot);
    sheet.appendChild(backdrop);
    sheet.appendChild(sheetBody);

    var lightbox = el('div', 'vb-lightbox');
    lightbox.hidden = true;
    lightbox.setAttribute('role', 'dialog');
    lightbox.setAttribute('aria-modal', 'true');
    var lightboxImg = el('img');
    lightbox.appendChild(lightboxImg);

    var toast = el('div', 'vb-toast');
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');

    app.appendChild(top);
    app.appendChild(view);
    app.appendChild(bar);
    app.appendChild(sheet);
    app.appendChild(lightbox);
    app.appendChild(toast);
    root.appendChild(app);

    // ---------- 事件 ----------
    form.addEventListener('submit', function (e) {
      e.preventDefault();
      var value = input.value;
      input.blur();
      browser.open(value);
    });
    input.addEventListener('focus', function () { input.select(); });
    input.addEventListener('blur', function () { if (state) input.value = displayUrl(state.page.url); });
    bReload.addEventListener('click', function () { browser.reload(); });

    bBack.addEventListener('click', function () { browser.back(); });
    bForward.addEventListener('click', function () { browser.forward(); });
    bHome.addEventListener('click', function () { browser.home(); });
    bFav.addEventListener('click', function () {
      var on = browser.toggleFavorite();
      showToast(on === null ? T('favUnavailable') : on ? T('favAdded') : T('favRemoved'));
    });
    bPanel.addEventListener('click', function () { openSheet(); });
    bClose.addEventListener('click', closeSheet);
    backdrop.addEventListener('click', closeSheet);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (!lightbox.hidden) closeLightbox();
      else if (sheetOpen) closeSheet();
    });
    lightbox.addEventListener('click', closeLightbox);

    function openLightbox(src, alt) {
      lightboxImg.src = src;
      lightboxImg.alt = alt || '';
      lightbox.hidden = false;
    }
    function closeLightbox() {
      lightbox.hidden = true;
      lightboxImg.removeAttribute('src');
    }

    function linkTarget(e) {
      var t = e.target;
      return t && t.closest ? t.closest('[data-href]') : null;
    }
    page.addEventListener('click', function (e) {
      var t = e.target && e.target.closest ? e.target.closest('[data-action]') : null;
      if (t) {
        e.preventDefault();
        browser.submit(t.getAttribute('data-action'), {});
        return;
      }
      var a = linkTarget(e);
      if (!a) return;
      e.preventDefault();
      browser.open(a.getAttribute('data-href'));
    });
    page.addEventListener('keydown', function (e) {
      if (e.key !== 'Enter') return;
      var a = linkTarget(e);
      if (a) browser.open(a.getAttribute('data-href'));
    });

    // ---------- 外壳文字 ----------
    function renderChrome() {
      document.documentElement.lang = VBI18n.htmlLang(lang);
      if (siteName) document.title = L(siteName);
      input.placeholder = T('address');
      input.setAttribute('aria-label', T('address'));
      [[bReload, 'reload'], [bBack, 'back'], [bForward, 'forward'], [bHome, 'home'],
       [bFav, 'favorite'], [bPanel, 'panel'], [bClose, 'close']].forEach(function (p) {
        p[0].setAttribute('aria-label', T(p[1]));
        p[0].title = T(p[1]);
      });
    }

    // ---------- 页面 ----------
    function setPageStyle(style) {
      ['--page-bg', '--page-fg', '--page-accent'].forEach(function (v) { view.style.removeProperty(v); });
      if (!style) return;
      if (style.bg) view.style.setProperty('--page-bg', style.bg);
      if (style.fg) view.style.setProperty('--page-fg', style.fg);
      if (style.accent) view.style.setProperty('--page-accent', style.accent);
    }

    function runProgress(ms) {
      progress.classList.remove('run');
      void progress.offsetWidth;
      progress.style.animationDuration = (ms || 450) + 'ms';
      progress.classList.add('run');
    }

    function renderPage(force) {
      if (!state) return;
      if (!force && state.visit === lastVisit) return;
      lastVisit = state.visit;

      if (lastEntryId != null) scrollMemory[lastEntryId] = view.scrollTop;
      var entryId = state.entryId;
      lastEntryId = entryId;
      var p = state.page;
      var token = ++loadToken;

      var draw = function () {
        if (token !== loadToken) return;
        runLeaveHandlers();
        page.textContent = '';
        page.className = 'vb-page theme-' + (p.theme || 'default');
        setPageStyle(p.style);
        renderBlocks(page, p.blocks);
        view.scrollTop = scrollMemory[entryId] || 0;
      };

      if (p.loadDelay && !force) {
        runLeaveHandlers();
        page.textContent = '';
        setPageStyle(null);
        runProgress(p.loadDelay + 250);
        setTimeout(draw, p.loadDelay);
      } else {
        if (!force) runProgress();
        draw();
      }
    }

    function runLeaveHandlers() {
      var list = leaveHandlers;
      leaveHandlers = [];
      list.forEach(function (fn) {
        try { fn(); } catch (e) { if (window.console) console.error(e); }
      });
    }

    function inline(parent, text) {
      VBInline.parse(L(text)).forEach(function (seg) {
        if (seg.t === 'text') parent.appendChild(document.createTextNode(seg.v));
        else if (seg.t === 'b') parent.appendChild(el('strong', null, seg.v));
        else parent.appendChild(linkEl('a', 'b-link', seg.v, seg.href));
      });
      return parent;
    }

    function linkEl(tag, cls, text, href) {
      var a = el(tag, cls, text);
      a.setAttribute('data-href', href);
      a.setAttribute('role', 'link');
      a.tabIndex = 0;
      return a;
    }

    function renderBlocks(container, blocks) {
      (blocks || []).forEach(function (b) {
        if (!b) return;
        var node = renderBlock(b);
        if (node) container.appendChild(node);
      });
    }

    function renderBlock(b) {
      var node = renderBlockInner(b);
      if (node && b.cls) {
        String(b.cls).split(/\s+/).forEach(function (c) { if (c) node.classList.add(c); });
      }
      return node;
    }

    function renderBlockInner(b) {
      switch (b.type) {
        case 'text':
          return inline(el(pickTag(b.tag, TEXT_TAGS, 'span')), b.text);
        case 'box': {
          var box = el(pickTag(b.tag, BOX_TAGS, 'div'));
          renderBlocks(box, b.blocks);
          return box;
        }
        case 'a': {
          if (!b.action) return linkEl('a', 'b-a', L(b.text), b.href);
          var act = el('a', 'b-a', L(b.text));
          act.setAttribute('data-action', b.action);
          act.setAttribute('role', 'button');
          act.tabIndex = 0;
          return act;
        }
        case 'h1': case 'h2': case 'h3':
          return inline(el(b.type), b.text);
        case 'p':
          return inline(el('p'), b.text);
        case 'notice':
          return inline(el('div', 'b-notice'), b.text);
        case 'list': {
          var list = el(b.ordered ? 'ol' : 'ul', 'b-list');
          (b.items || []).forEach(function (it) { list.appendChild(inline(el('li'), it)); });
          return list;
        }
        case 'img': {
          var img = el('img', 'b-image');
          img.src = b.src;
          img.alt = L(b.alt);
          img.loading = 'lazy';
          img.decoding = 'async';
          if (b.zoom) {
            img.classList.add('is-zoomable');
            img.tabIndex = 0;
            img.setAttribute('role', 'button');
            img.addEventListener('click', function () { openLightbox(img.src, img.alt); });
            img.addEventListener('keydown', function (e) {
              if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openLightbox(img.src, img.alt); }
            });
          }
          if (!b.caption) return img;
          var fig = el('figure', 'b-img');
          fig.appendChild(img);
          fig.appendChild(inline(el('figcaption'), b.caption));
          return fig;
        }
        case 'link': {
          var card = linkEl('div', 'b-card', null, b.href);
          card.appendChild(el('div', 'b-card-title', L(b.text)));
          if (b.desc) card.appendChild(el('div', 'b-card-desc', L(b.desc)));
          card.appendChild(el('div', 'b-card-url', displayUrl(VBUrl.normalize(b.href, state.page.url) || b.href)));
          return card;
        }
        case 'divider':
          return el('hr', 'b-divider');
        case 'table': {
          var wrap = el('div', 'b-table-wrap');
          var table = el('table');
          if (b.head) {
            var thead = el('thead');
            var hr = el('tr');
            b.head.forEach(function (c) { hr.appendChild(inline(el('th'), c)); });
            thead.appendChild(hr);
            table.appendChild(thead);
          }
          var tbody = el('tbody');
          (b.rows || []).forEach(function (row) {
            var tr = el('tr');
            row.forEach(function (c) { tr.appendChild(inline(el('td'), c)); });
            tbody.appendChild(tr);
          });
          table.appendChild(tbody);
          wrap.appendChild(table);
          return wrap;
        }
        case 'form':
          return renderForm(b);
        case 'custom': {
          var customBox = el('div', 'b-custom');
          var fn = components[b.name];
          if (typeof fn === 'function') {
            fn(customBox, b, {
              browser: browser, lang: lang, L: L, el: el, inline: inline, renderBlocks: renderBlocks,
              onLeave: function (h) { leaveHandlers.push(h); },
              toast: showToast
            });
          }
          else customBox.appendChild(el('span', 'b-missing', '[' + b.name + ']'));
          return customBox;
        }
        default:
          return null;
      }
    }

    function renderForm(b) {
      var f = el('form', 'b-form');
      f.noValidate = true;
      var inputs = [];
      (b.fields || []).forEach(function (fd) {
        var label = el('label', 'b-field');
        if (fd.label) label.appendChild(el('span', 'b-label', L(fd.label)));
        var inp = el('input', 'b-input');
        inp.name = fd.name;
        inp.type = fd.type || 'text';
        if (fd.placeholder) inp.placeholder = L(fd.placeholder);
        inp.setAttribute('autocomplete', 'off');
        inp.setAttribute('autocapitalize', 'off');
        inp.setAttribute('spellcheck', 'false');
        label.appendChild(inp);
        f.appendChild(label);
        inputs.push(inp);
      });
      var sub = el('button', 'b-submit', L(b.submit) || T('submit'));
      sub.type = 'submit';
      var msg = el('p', 'b-form-msg');
      msg.setAttribute('role', 'alert');
      f.appendChild(sub);
      f.appendChild(msg);
      f.addEventListener('submit', function (e) {
        e.preventDefault();
        var values = {};
        inputs.forEach(function (inp) { values[inp.name] = inp.value; });
        var res = browser.submit(b.action, values);
        if (res && res.unknown) msg.textContent = T('unknownAction');
        else if (res && res.message) msg.textContent = L(res.message);
        else msg.textContent = '';
      });
      return f;
    }

    // ---------- 面板：最近 / 收藏 / 备忘录 ----------
    function openSheet(which) {
      if (which) tab = which;
      sheetOpen = true;
      sheet.hidden = false;
      renderSheet();
      void sheet.offsetWidth;
      sheet.classList.add('open');
    }

    function closeSheet() {
      if (!sheetOpen) return;
      sheetOpen = false;
      editingId = null;
      pending = null;
      sheet.classList.remove('open');
      setTimeout(function () { if (!sheetOpen) sheet.hidden = true; }, 230);
    }

    function formatTime(t) {
      try {
        return new Date(t).toLocaleString(VBI18n.htmlLang(lang), {
          month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit'
        });
      } catch (e) {
        return '';
      }
    }

    // 两次点击确认，避免误删
    function confirmButton(key, label, onConfirm) {
      var armed = pending === key;
      var b = el('button', 'vb-text-btn' + (armed ? ' danger' : ''), armed ? T('confirm') : label);
      b.type = 'button';
      b.addEventListener('click', function () {
        if (pending === key) {
          pending = null;
          onConfirm();
          return;
        }
        pending = key;
        renderSheet();
        clearTimeout(pendingTimer);
        pendingTimer = setTimeout(function () {
          if (pending === key) { pending = null; if (sheetOpen) renderSheet(); }
        }, 3000);
      });
      return b;
    }

    function textButton(label, onClick) {
      var b = el('button', 'vb-text-btn', label);
      b.type = 'button';
      b.addEventListener('click', onClick);
      return b;
    }

    function openFromSheet(url) {
      closeSheet();
      browser.open(url);
    }

    function itemRow(entry, removeLabel, onRemove) {
      var row = el('div', 'vb-item');
      var main = el('button', 'vb-item-main');
      main.type = 'button';
      main.appendChild(el('span', 'vb-item-title', L(entry.title) || entry.url));
      main.appendChild(el('span', 'vb-item-sub', displayUrl(entry.url) + ' · ' + formatTime(entry.time)));
      main.addEventListener('click', function () { openFromSheet(entry.url); });
      row.appendChild(main);
      if (onRemove) {
        var x = iconButton('close');
        x.classList.add('vb-item-x');
        x.setAttribute('aria-label', removeLabel);
        x.title = removeLabel;
        x.addEventListener('click', onRemove);
        row.appendChild(x);
      }
      return row;
    }

    function renderSheet() {
      if (!sheetOpen || !state) return;

      tabs.textContent = '';
      ['recent', 'favorites', 'notes'].forEach(function (name) {
        var t = el('button', 'vb-tab', T(name));
        t.type = 'button';
        t.setAttribute('role', 'tab');
        t.setAttribute('aria-selected', String(tab === name));
        t.addEventListener('click', function () {
          tab = name;
          editingId = null;
          pending = null;
          renderSheet();
        });
        tabs.appendChild(t);
      });

      var scroll = sheetList.scrollTop;
      sheetList.textContent = '';
      if (tab === 'recent') renderRecent();
      else if (tab === 'favorites') renderFavorites();
      else renderNotes();
      sheetList.scrollTop = scroll;

      sheetFoot.textContent = '';
      // 云存档状态（只在 B站 Toy 里登录后才有）
      var cloudKey = typeof VBCloud !== 'undefined' ? CLOUD_TEXT[VBCloud.getState()] : null;
      sheetFoot.hidden = languages.length < 2 && !cloudKey;   // 只有一种语言时不显示切换
      if (sheetFoot.hidden) return;
      if (cloudKey) sheetFoot.appendChild(el('span', 'vb-cloud', T(cloudKey)));
      if (languages.length < 2) return;
      var label = el('label', 'vb-lang');
      label.appendChild(el('span', null, T('language')));
      var select = el('select', 'vb-select');
      languages.forEach(function (code) {
        var o = el('option', null, VBI18n.names[code]);
        o.value = code;
        if (code === lang) o.selected = true;
        select.appendChild(o);
      });
      select.addEventListener('change', function () { setLang(select.value); });
      label.appendChild(select);
      sheetFoot.appendChild(label);
    }

    function renderRecent() {
      if (!state.recent.length) {
        sheetList.appendChild(el('p', 'vb-empty', T('emptyRecent')));
        return;
      }
      var actions = el('div', 'vb-row-actions');
      actions.appendChild(confirmButton('clear-recent', T('clear'), function () { browser.clearRecent(); }));
      sheetList.appendChild(actions);
      state.recent.forEach(function (r) { sheetList.appendChild(itemRow(r)); });
    }

    function renderFavorites() {
      if (!state.favorites.length) {
        sheetList.appendChild(el('p', 'vb-empty', T('emptyFavorites')));
        return;
      }
      state.favorites.forEach(function (f) {
        sheetList.appendChild(itemRow(f, T('remove'), function () { browser.removeFavorite(f.url); }));
      });
    }

    function renderNotes() {
      var composer = el('div', 'vb-composer');
      var ta = el('textarea', 'vb-textarea');
      ta.placeholder = T('notePlaceholder');
      ta.value = draft;
      ta.rows = 3;
      var actions = el('div', 'vb-composer-actions');
      var p = state.page;
      var linkable = p && p.found && p.url.indexOf('about:') !== 0;
      actions.appendChild(el('span', 'vb-attach', linkable ? T('attachTo') + L(p.title) : ''));
      var add = el('button', 'vb-primary-btn', T('addNote'));
      add.type = 'button';
      add.disabled = !draft.trim();
      ta.addEventListener('input', function () {
        draft = ta.value;
        add.disabled = !draft.trim();
      });
      add.addEventListener('click', function () {
        if (!draft.trim()) return;
        var text = draft;
        draft = '';
        browser.addNote(text);
      });
      actions.appendChild(add);
      composer.appendChild(ta);
      composer.appendChild(actions);
      sheetList.appendChild(composer);

      if (!state.notes.length) {
        sheetList.appendChild(el('p', 'vb-empty', T('emptyNotes')));
        return;
      }

      state.notes.forEach(function (n) {
        var item = el('div', 'vb-note');
        if (editingId === n.id) {
          var et = el('textarea', 'vb-textarea');
          et.value = editDraft;
          et.addEventListener('input', function () { editDraft = et.value; });
          item.appendChild(et);
          var row = el('div', 'vb-note-meta');
          row.appendChild(el('span', 'vb-grow'));
          row.appendChild(textButton(T('cancel'), function () { editingId = null; renderSheet(); }));
          row.appendChild(textButton(T('save'), function () {
            var id = editingId;
            editingId = null;
            browser.updateNote(id, editDraft);
            renderSheet();
          }));
          item.appendChild(row);
          sheetList.appendChild(item);
          setTimeout(function () { et.focus(); }, 0);
          return;
        }
        item.appendChild(el('p', 'vb-note-text', n.text));
        var meta = el('div', 'vb-note-meta');
        if (n.url) {
          var src = el('button', 'vb-note-src', L(n.title) || n.url);
          src.type = 'button';
          src.addEventListener('click', function () { openFromSheet(n.url); });
          meta.appendChild(src);
        } else {
          meta.appendChild(el('span', 'vb-grow'));
        }
        meta.appendChild(el('span', 'vb-note-time', formatTime(n.time)));
        meta.appendChild(textButton(T('edit'), function () {
          editingId = n.id;
          editDraft = n.text;
          pending = null;
          renderSheet();
        }));
        meta.appendChild(confirmButton('note-' + n.id, T('delete'), function () { browser.removeNote(n.id); }));
        item.appendChild(meta);
        sheetList.appendChild(item);
      });
    }

    function showToast(text) {
      toast.textContent = text;
      toast.classList.add('show');
      clearTimeout(toastTimer);
      toastTimer = setTimeout(function () { toast.classList.remove('show'); }, 1800);
    }

    function setLang(code) {
      if (languages.indexOf(code) < 0) return;
      lang = code;
      storage.set('lang', lang);
      renderChrome();
      renderPage(true);
      renderSheet();
    }

    // ---------- 全屏剧情 ----------
    function maybePlayScene(s) {
      if (!s.scene || scenePlaying) return;
      var name = browser.consumeScene();
      var data = scenes[name];
      if (!data || typeof VBScene === 'undefined') return;
      scenePlaying = true;
      closeSheet();
      VBScene.play(data, {
        browser: browser,
        getLang: function () { return lang; },
        languages: languages,
        setLang: setLang,
        onEnd: function (result) {
          scenePlaying = false;
          browser.endScene(name, result);
        }
      });
    }

    // ---------- 状态 → 界面 ----------
    function render(s) {
      state = s;
      document.documentElement.classList.toggle('reduced-stimulation', !!s.flags.reducedStimulation);
      if (document.activeElement !== input) input.value = displayUrl(s.page.url);
      bBack.disabled = !s.canBack;
      bForward.disabled = !s.canForward;
      bFav.classList.toggle('is-on', s.isFavorite);
      bFav.setAttribute('aria-pressed', String(s.isFavorite));
      renderPage(false);
      renderSheet();
      maybePlayScene(s);
    }

    renderChrome();
    browser.subscribe(render);
    if (typeof VBCloud !== 'undefined') VBCloud.onState(function () { renderSheet(); });
  }

  return { mount: mount };
})();

// 自定义块：标准块做不到的玩法在这里实现。
// 页面里写 { type: 'custom', name: 'xxx', ...参数 }。
// 这是平台相关代码（用 DOM）：微信版要另写一份同名组件。
// 规则：文字全部从 block 里取（写在 data/pages），状态全部存在剧情标记里（kit.browser.setFlag），
// 这样换平台时只重写界面，不动文案和存档。
//
// 签名：function (container, block, kit)
//   kit = { browser, lang, L, el, inline, renderBlocks }

var VBComponents = (function () {
  var Search = typeof VBYearbookSearch !== 'undefined' ? VBYearbookSearch : null;
  var uid = 0;
  function nextId(prefix) { uid++; return prefix + uid; }

  function fill(template, vars) {
    return String(template).replace(/\{(\w+)\}/g, function (m, k) { return vars[k] != null ? vars[k] : m; });
  }

  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function stamp(iso) {
    var d = new Date(iso);
    if (isNaN(d.getTime())) d = new Date();
    return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' + pad(d.getHours()) + ':' + pad(d.getMinutes());
  }

  // ---------- 同窗录站内检索（原版 search.js + input-history.js）----------
  // 标记：searchHistory（最近 5 次查询），searchedZhangYaqi（原版 zhetang6_searched_zhang_yaqi_v1）
  function yearbookSearch(container, block, kit) {
    var el = kit.el;
    var L = kit.L;
    var t = block.text || {};
    var browser = kit.browser;
    var MAX_HISTORY = 5;

    var form = el('form', 'site-search');
    form.noValidate = true;
    form.setAttribute('autocomplete', 'off');
    var inputId = nextId('yb-search-');
    var label = el('label', null, L(t.label));
    label.htmlFor = inputId;
    var row = el('div', 'search-row');
    var input = el('input');
    input.id = inputId;
    input.type = 'search';
    input.placeholder = L(t.placeholder);
    input.setAttribute('enterkeyhint', 'search');
    input.setAttribute('autocapitalize', 'off');
    input.setAttribute('autocorrect', 'off');
    input.setAttribute('spellcheck', 'false');
    var button = el('button', null, L(t.button));
    button.type = 'submit';
    row.appendChild(input);
    row.appendChild(button);
    var historyMenu = el('div', 'input-history-menu');
    historyMenu.hidden = true;
    form.appendChild(label);
    form.appendChild(row);
    form.appendChild(historyMenu);
    container.appendChild(form);

    var modal = el('div', 'search-modal');
    var win = el('div', 'modal-window');
    win.setAttribute('role', 'dialog');
    win.setAttribute('aria-modal', 'true');
    var titlebar = el('div', 'modal-titlebar');
    titlebar.appendChild(el('h2', null, L(t.modalTitle)));
    var close = el('button', null, '×');
    close.type = 'button';
    close.setAttribute('aria-label', L(t.close));
    titlebar.appendChild(close);
    var body = el('div', 'modal-body');
    body.setAttribute('aria-live', 'polite');
    win.appendChild(titlebar);
    win.appendChild(body);
    modal.appendChild(win);
    container.appendChild(modal);

    function history() {
      var h = browser.getFlag('searchHistory');
      return Array.isArray(h) ? h : [];
    }

    function remember(value) {
      var v = String(value || '').trim();
      if (!v) return;
      var next = [v].concat(history().filter(function (x) { return x !== v; })).slice(0, MAX_HISTORY);
      browser.setFlag('searchHistory', next);
    }

    function showHistory() {
      var h = history();
      historyMenu.textContent = '';
      if (!h.length) { historyMenu.hidden = true; return; }
      h.forEach(function (item) {
        var b = el('button', 'input-history-item', item);
        b.type = 'button';
        // pointerdown 时阻止默认行为，输入框不会先失焦
        b.addEventListener('pointerdown', function (e) { e.preventDefault(); });
        b.addEventListener('click', function () {
          input.value = item;
          historyMenu.hidden = true;
          input.focus();
        });
        historyMenu.appendChild(b);
      });
      historyMenu.hidden = false;
    }

    input.addEventListener('focus', showHistory);
    input.addEventListener('blur', function () {
      remember(input.value);
      setTimeout(function () { historyMenu.hidden = true; }, 150);
    });

    function openModal() { modal.classList.add('is-open'); close.focus(); }
    function closeModal() { modal.classList.remove('is-open'); }
    close.addEventListener('click', closeModal);
    modal.addEventListener('click', function (e) { if (e.target === modal) closeModal(); });

    function emptyMessage(text) {
      body.textContent = '';
      body.appendChild(el('p', 'empty-result', text));
    }

    function renderResults(query, results) {
      body.textContent = '';
      var many = results.length > 1;
      body.appendChild(el('p', 'result-summary', fill(L(many ? t.summaryMany : t.summaryOne), { q: query, n: results.length })));
      var list = el('ul', 'result-list');
      results.forEach(function (r) {
        var li = el('li');
        if (r.href) {
          var a = el('a', null, r.title);
          a.setAttribute('data-href', r.href);
          a.setAttribute('role', 'link');
          a.tabIndex = 0;
          li.appendChild(a);
        } else {
          li.appendChild(el('strong', 'search-result-title', r.title));
        }
        li.appendChild(el('span', null, r.type));
        if (r.image) {
          var img = el('img', 'search-result-clue-image' + (r.rotated ? ' is-rotated' : ''));
          img.src = r.image;
          img.alt = r.imageAlt || '';
          li.appendChild(img);
        }
        if (r.text) li.appendChild(el('p', null, r.text));
        list.appendChild(li);
      });
      body.appendChild(list);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      remember(input.value);
      historyMenu.hidden = true;
      input.blur();
      var res = Search.run(input.value, kit.lang);
      Object.keys(res.flags).forEach(function (k) { browser.setFlag(k, res.flags[k]); });
      if (!res.query) emptyMessage(L(t.emptyPrompt));
      else if (!res.results.length) emptyMessage(fill(L(t.noResults), { q: res.query }));
      else renderResults(res.query, res.results);
      openModal();
    });
  }

  // ---------- 同窗录留言簿（原版 search.js 后半）----------
  // 标记：guestbookEntry（原版 zhetang6_guestbook_guest2094_v1），
  //       guestbookSecondAttempt（原版 zhetang6_guestbook_second_attempt_v1）
  function guestbook(container, block, kit) {
    var el = kit.el;
    var L = kit.L;
    var t = block.text || {};
    var browser = kit.browser;
    var toastTimer = null;
    container.classList.add('guestbook-strip');

    // 发表区
    var form = el('form', 'guestbook-compose panel compact');
    form.noValidate = true;
    form.setAttribute('autocomplete', 'off');
    form.appendChild(el('h2', null, L(t.composeHeading)));
    var fields = el('div', 'guestbook-compose-body');
    var nameId = nextId('gb-name-');
    var msgId = nextId('gb-msg-');
    var nameLabel = el('label', null, L(t.nickname));
    nameLabel.htmlFor = nameId;
    var nameInput = el('input');
    nameInput.id = nameId;
    nameInput.type = 'text';
    nameInput.maxLength = 20;
    nameInput.value = L(t.anonymous);
    var msgLabel = el('label', null, L(t.message));
    msgLabel.htmlFor = msgId;
    var msgInput = el('textarea');
    msgInput.id = msgId;
    msgInput.rows = 5;
    msgInput.maxLength = 500;
    var publish = el('button', null, L(t.publish));
    publish.type = 'submit';
    [nameLabel, nameInput, msgLabel, msgInput, publish].forEach(function (n) { fields.appendChild(n); });
    form.appendChild(fields);

    // 留言列表
    var section = el('section', 'panel guestbook-list');
    section.appendChild(el('h2', null, L(t.extractHeading)));
    var list = el('div', 'message-list');
    section.appendChild(list);

    function message(m) {
      var article = el('article', 'message' + (m.muted ? ' muted' : ''));
      var head = el('div', 'message-head');
      head.appendChild(el('strong', 'message-author', m.author));
      head.appendChild(el('span', 'message-id', m.id));
      if (m.role) head.appendChild(el('span', 'message-role', m.role));
      head.appendChild(el('time', null, m.time));
      article.appendChild(head);
      article.appendChild(el('p', null, m.text));
      return article;
    }

    (block.messages || []).forEach(function (m) {
      list.appendChild(message({ author: L(m.author), id: m.id, role: m.role ? L(m.role) : '', time: m.time, text: L(m.text), muted: m.muted }));
    });

    function entry() {
      var e = browser.getFlag('guestbookEntry');
      return e && typeof e.message === 'string' && e.message.trim() ? e : null;
    }

    function renderEntry(e) {
      var anon = L(t.anonymous);
      list.appendChild(message({
        author: String(e.nickname || anon).trim() || anon,
        id: block.playerId || 'guest',
        time: stamp(e.createdAt),
        text: e.message
      }));
    }

    if (entry()) renderEntry(entry());

    // 原版风格的系统提示
    var toast = el('div', 'guestbook-toast');
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    toast.appendChild(el('div', 'guestbook-toast-title', L(t.toastTitle)));
    var toastText = el('p');
    toast.appendChild(toastText);

    function showToast(text) {
      clearTimeout(toastTimer);
      toastText.textContent = text;
      toast.classList.add('is-visible');
      toastTimer = setTimeout(function () { toast.classList.remove('is-visible'); }, 2800);
    }

    form.addEventListener('submit', function (e) {
      e.preventDefault();
      if (entry()) {
        browser.setFlag('guestbookSecondAttempt', true);
        showToast(L(t.alreadyPublished));
        return;
      }
      var text = msgInput.value.trim();
      if (!text) {
        showToast(L(t.emptyMessage));
        msgInput.focus();
        return;
      }
      var created = { nickname: nameInput.value.trim() || L(t.anonymous), message: text, createdAt: new Date().toISOString() };
      browser.setFlag('guestbookEntry', created);
      renderEntry(created);
      msgInput.value = '';
      msgInput.blur();
      showToast(L(t.success));
    });

    container.appendChild(form);
    container.appendChild(section);
    container.appendChild(toast);
  }

  return {
    yearbookSearch: yearbookSearch,
    guestbook: guestbook
  };
})();

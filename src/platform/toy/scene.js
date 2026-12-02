// Toy 端全屏剧情播放器：播放 data/scenes 里的剧情图。微信端另写一份。
// 时间参数沿用原版 opening-intro.js。
var VBScene = (function () {
  var TYPE_MS = 48;

  function el(tag, cls, text) {
    var e = document.createElement(tag);
    if (cls) e.className = cls;
    if (text != null) e.textContent = text;
    return e;
  }

  // opts = { browser, getLang, setLang, onEnd(result) }
  //   result: { type: 'forum' } 或 { type: 'death', late }
  function play(scene, opts) {
    var browser = opts.browser;
    var timers = [];
    var typingTimer = null;
    var typing = false;
    var nextAction = null;
    var currentParts = [];
    var locked = false;   // 限时选项已被选中或超时，后续点击无效

    function lang() { return opts.getLang(); }
    function ctx() {
      return {
        contentLang: lang() === 'fr' ? 'fr' : 'zh',
        languages: opts.languages || ['zh'],
        flags: browser.getState().flags
      };
    }
    function L(v) { return VBI18n.text(v, lang()); }
    function resolve(v) { return typeof v === 'function' ? v(ctx()) : v; }
    function later(fn, ms) { var id = setTimeout(fn, ms); timers.push(id); return id; }
    function clearAll() {
      timers.forEach(clearTimeout);
      timers = [];
      clearInterval(typingTimer);
    }

    // ---------- 结构 ----------
    var root = el('div', 'vb-scene');
    root.setAttribute('role', 'dialog');
    root.setAttribute('aria-modal', 'true');
    var stage = el('main', 'scene-stage');
    stage.setAttribute('aria-live', 'polite');
    var text = el('p', 'scene-text');
    var options = el('div', 'scene-options');
    options.hidden = true;
    var hint = el('p', 'scene-hint');
    stage.appendChild(text);
    stage.appendChild(options);
    stage.appendChild(hint);
    root.appendChild(stage);
    document.body.appendChild(root);

    // ---------- 文字 ----------
    // 台词统一成片段数组 [{ text, strong }]
    function parts(line) {
      var v = resolve(line);
      var list = Array.isArray(v) ? v : [v];
      return list.map(function (p) {
        p = resolve(p);
        if (p && typeof p === 'object' && p.text != null) return { text: L(resolve(p.text)), strong: !!p.strong };
        return { text: L(p), strong: false };
      });
    }

    function length(ps) { return ps.reduce(function (n, p) { return n + p.text.length; }, 0); }

    function draw(target, ps, visible) {
      target.textContent = '';
      var left = visible == null ? Infinity : visible;
      ps.forEach(function (p) {
        if (left <= 0) return;
        var s = p.text.slice(0, left);
        target.appendChild(p.strong ? el('strong', null, s) : document.createTextNode(s));
        left -= s.length;
      });
    }

    function finishTyping() {
      clearInterval(typingTimer);
      draw(text, currentParts);
      typing = false;
    }

    function typeLine(line, after) {
      clearInterval(typingTimer);
      currentParts = parts(line);
      nextAction = after;
      options.hidden = true;
      hint.hidden = false;
      typing = true;
      var shown = 0;
      var total = length(currentParts);
      draw(text, currentParts, 0);
      typingTimer = setInterval(function () {
        shown++;
        draw(text, currentParts, shown);
        if (shown >= total) finishTyping();
      }, TYPE_MS);
    }

    function sayLines(lines, after) {
      var i = 0;
      (function step() {
        if (i < lines.length) typeLine(lines[i++], step);
        else after();
      })();
    }

    function resetText(cls) {
      text.className = 'scene-text' + (cls ? ' ' + cls : '');
      text.textContent = '';
    }

    // ---------- 节点 ----------
    function run(id) {
      var node = scene.nodes[id];
      if (!node) throw new Error('剧情节点不存在：' + id);
      hint.textContent = L(scene.hint);   // 语言可能在剧情中切换
      resetText();
      options.className = 'scene-options';
      if (node.say) sayLines(node.say, function () { follow(node); });
      else if (node.ask) ask(node);
      else if (node.day) dayTitle(node);
      else if (node.locked) lockedMessage(node);
      else if (node.cinematic) cinematic(node);
      else follow(node);
    }

    function follow(node) {
      if (node.end) finish(node.end);
      else run(node.next);
    }

    function ask(node) {
      clearAll();
      typing = false;
      nextAction = null;
      locked = false;
      currentParts = parts(node.ask);
      draw(text, currentParts);
      hint.hidden = true;
      options.textContent = '';
      if (node.urgent) options.classList.add('is-urgent');

      var c = ctx();
      var buttons = [];
      node.choices.forEach(function (choice) {
        if (choice.when && !choice.when(c)) return;
        var b = el('button');
        b.type = 'button';
        draw(b, parts(choice.label));
        b.addEventListener('click', function (e) {
          e.stopPropagation();
          if (locked) return;
          locked = true;
          clearAll();
          choose(choice);
        });
        options.appendChild(b);
        buttons.push(b);
      });
      options.hidden = false;
      if (buttons[0]) buttons[0].focus({ preventScroll: true });

      if (node.timeout) {
        later(function () {
          if (locked) return;
          locked = true;
          var pool = node.timeout.autoPick;
          var pick = pool[Math.floor(Math.random() * pool.length)];
          buttons.forEach(function (b) { b.disabled = true; });
          if (buttons[pick]) buttons[pick].classList.add('is-auto-selected');
          finish(node.timeout.end);
        }, node.timeout.ms);
      }
    }

    function choose(choice) {
      if (choice.flags) {
        Object.keys(choice.flags).forEach(function (k) { browser.setFlag(k, choice.flags[k]); });
      }
      if (choice.setLang) opts.setLang(choice.setLang);
      if (choice.end) finish(choice.end);
      else run(choice.next);
    }

    function silence() {
      clearInterval(typingTimer);
      typing = false;
      nextAction = null;
      options.hidden = true;
      hint.hidden = true;
    }

    // 黑屏 3 秒 → 标题淡入 → 停留 2.1 秒 → 淡出 1.2 秒
    function dayTitle(node) {
      silence();
      resetText('is-day-title');
      later(function () {
        text.textContent = L(resolve(node.day));
        text.classList.add('is-visible');
        later(function () {
          text.classList.remove('is-visible');
          later(function () { resetText(); run(node.next); }, 1200);
        }, 2100);
      }, 3000);
    }

    // 停留 3 秒 → 淡出 1.2 秒，不可跳过
    function lockedMessage(node) {
      silence();
      resetText('is-locked');
      text.textContent = L(resolve(node.locked));
      later(function () {
        text.classList.add('is-fading');
        later(function () { resetText(); run(node.next); }, 1200);
      }, 3000);
    }

    // 每行：淡入 → 停留 1.85 秒 → 淡出 0.85 秒，不可跳过
    function cinematic(node) {
      silence();
      resetText('is-cinematic');
      var i = 0;
      (function step() {
        if (i >= node.cinematic.length) { resetText(); follow(node); return; }
        text.textContent = L(resolve(node.cinematic[i++]));
        later(function () {
          text.classList.add('is-visible');
          later(function () {
            text.classList.remove('is-visible');
            later(function () { text.textContent = ''; step(); }, 850);
          }, 1850);
        }, 40);
      })();
    }

    function reduced() { return !!browser.getState().flags.reducedStimulation; }

    function finish(end) {
      silence();
      text.textContent = '';
      if (end === 'forum') {
        if (reduced()) { close({ type: 'forum' }); return; }
        root.classList.add('fade-white');
        later(function () { close({ type: 'forum' }); }, 1700);
        return;
      }
      if (end && end.death) {
        // 先跳转，再撤掉遮罩，避免露出论坛
        var go = function () { close({ type: 'death', late: !!end.death.late }); };
        later(function () {
          if (reduced()) { go(); return; }
          root.classList.add('fade-red');
          later(go, 1650);
        }, end.death.delay || 0);
      }
    }

    function close(result) {
      clearAll();
      opts.onEnd(result);
      root.classList.add('is-closing');
      setTimeout(function () {
        if (root.parentNode) root.parentNode.removeChild(root);
      }, 250);
      document.removeEventListener('keydown', onKey);
    }

    // ---------- 推进 ----------
    function advance() {
      if (!options.hidden) return;
      if (typing) { finishTyping(); return; }
      if (nextAction) {
        var a = nextAction;
        nextAction = null;
        a();
      }
    }

    function onKey(e) {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      if (!options.hidden) return;
      e.preventDefault();
      advance();
    }

    root.addEventListener('click', advance);
    document.addEventListener('keydown', onKey);
    run(resolve(scene.start));
  }

  return { play: play };
})();

// 由 tools/import_legacy.py 从原版项目生成，请勿手改；要改原版内容后重新生成。
var VBLegacyScripts = {};

// ---- inline:09-student-roster.html:0
VBLegacyScripts["inline:09-student-roster.html:0"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {

    if (new URLSearchParams(window.location.search).get("view") === "dark") {
      document.body.classList.add("roster-dark-page");
      const updateDarkTitle = () => {
        document.title = window.gameI18n?.t("page09.darkTitle", "学生名单 · 黑暗版本")
          || "学生名单 · 黑暗版本";
      };
      updateDarkTitle();
      window.gameI18n?.ready.then(updateDarkTitle);
    }
};

// ---- inline:16-hospital-report.html:0
VBLegacyScripts["inline:16-hospital-report.html:0"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {

    try {
      window.localStorage.setItem("sports-familiar-self-unlocked", "true");
    } catch (error) {
      // 无法访问本地存储时仍允许正常阅读病例。
    }
};

// ---- ending-i18n.js
VBLegacyScripts["ending-i18n.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
(() => {
  function translate(value) {
    const source = String(value ?? "");
    if (window.gameI18n?.locale !== "fr") return source;
    const map = window.gameI18n.get("endingFlow.text", {}) || {};
    if (typeof map[source] === "string") return map[source];
    let result = source;
    Object.entries(map)
      .filter(([needle, replacement]) => needle.length >= 2
        && typeof replacement === "string"
        && result.includes(needle))
      .sort(([left], [right]) => right.length - left.length)
      .forEach(([needle, replacement]) => {
        result = result.split(needle).join(replacement);
      });
    return result;
  }

  function localHref(rawHref) {
    if (window.gameI18n?.locale !== "fr") return rawHref;
    try {
      const url = new URL(rawHref, window.location.href);
      if (url.pathname.toLowerCase().endsWith(".html")) url.searchParams.set("lang", "fr");
      return url.href;
    } catch {
      return rawHref;
    }
  }

  window.endingI18n = { translate, localHref };
})();
};

// ---- ending-choice.js
VBLegacyScripts["ending-choice.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const storyText = document.querySelector("#endingChoiceText");
const options = document.querySelector("#endingChoiceOptions");
const hint = document.querySelector("#endingChoiceHint");

try {
  window.localStorage.setItem("zhetang6_true_ending_reached_v1", "true");
} catch {
  // 本地存储不可用时仍允许玩家继续逆转仪式。
}

const intro = [
  "你，是肖青。",
  "你是仪式的参与者，是被抛弃者，是失忆者，更是探索者。",
  "你决定复活林媛，你的朋友。"
];

const companionStories = {
  yes: [
    "你来到了信息委员的家中。",
    "信息委员跟你说：“这样啊，我了解了。根据我对你的监视，我也确实了解你没有恶意。”",
    "“我认为，以你现在的状态，可能比我更适合作为仪式的启动者，因为你自从失忆后少了很多的杂念。”",
    "信息委员向你交代了注意事项。很快，就又到了月圆之夜。"
  ],
  no: [
    "你偷偷地来到了信息委员的家中。",
    "你花了一点时间来了解许知夏的日程安排。",
    "一个月后，你趁着她出门的时候，偷走了她电脑里面所有的数据。",
    "很快，就又到了月圆之夜。"
  ]
};

const commonRitualEnding = [
  "也正因为你的愿望没有被实现，才使得你今天有机会再一次站在这里，启动逆转仪式。",
  "你的愿望是——"
];

const brutalWishes = [
  ["报仇", "报仇"],
  ["干掉所有知情者", "干掉所有知情者"],
  ["让他们被献祭，包括自己", "让所有知情者被献祭，包括自己"],
  ["让他们被献祭，不包括自己", "让所有知情者被献祭，不包括自己"],
  ["世界末日", "让世界迎来末日"],
  ["召唤旧日守护者", "召唤旧日守护者"]
];

const greedyWishes = [
  ["不老不死", "获得不老不死"],
  ["有钱", "拥有数不尽的财富"],
  ["后宫佳丽", "拥有后宫佳丽"],
  ["创造新的世界", "创造一个新的世界"],
  ["吃不完的美食", "拥有吃不完的美食"],
  ["更多的愿望", "获得更多的愿望"],
  ["获得超能力", "获得超能力"],
  ["全知全能", "成为全知全能的存在"]
];

const selfKindWishes = [
  ["让自己的身体重新变得健康", "让自己的身体重新变得健康"],
  ["戒掉成瘾品", "戒掉所有令自己成瘾的东西"]
];

const animals = ["狗", "猫", "牛", "羊", "猪", "马", "鸡", "鸭", "兔", "老鼠"];
const plants = ["水稻", "小麦", "玉米", "土豆", "番茄", "苹果树", "松树", "竹子", "玫瑰", "向日葵"];
const fantasyCreatures = ["龙", "凤凰", "独角兽", "精灵", "人鱼", "天使", "恶魔", "史莱姆", "巨人", "妖狐"];

let typingTimer = 0;
let typing = false;
let fullText = "";
let nextAction = null;

function finishTyping() {
  window.clearInterval(typingTimer);
  storyText.textContent = fullText;
  typing = false;
}

function typeLine(text, after) {
  text = window.endingI18n?.translate(text) || text;
  window.clearInterval(typingTimer);
  fullText = text;
  nextAction = after;
  storyText.textContent = "";
  options.hidden = true;
  hint.hidden = false;
  typing = true;
  let index = 0;
  typingTimer = window.setInterval(() => {
    storyText.textContent = text.slice(0, ++index);
    if (index >= text.length) finishTyping();
  }, 52);
}

function playSequence(lines, after) {
  let index = 0;
  const advance = () => index < lines.length ? typeLine(lines[index++], advance) : after();
  advance();
}

function showChoices(prompt, choices) {
  typeLine(prompt, null);
  finishTyping();
  hint.hidden = true;
  options.innerHTML = "";
  choices.forEach(({ label, action, className = "" }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = window.endingI18n?.translate(label) || label;
    button.className = className;
    button.addEventListener("click", (event) => { event.stopPropagation(); action(); });
    options.appendChild(button);
  });
  options.hidden = false;
}

function chooseCompanion(choice) {
  options.hidden = true;
  typeLine("很好。", () => playSequence([...companionStories[choice], ...commonRitualEnding], showWishRoot));
}

function askCompanion() {
  showChoices("你是否想让信息委员参与其中？", [
    { label: "是", action: () => chooseCompanion("yes") },
    { label: "不是", action: () => chooseCompanion("no") }
  ]);
}

function showWishRoot() {
  showChoices("你的愿望是？", [
    { label: "救同学", action: () => confirmWish("救回林媛", true) },
    { label: "不救同学", action: showWishCategories }
  ]);
}

function showWishCategories() {
  showChoices("选择欲望的种类。", [
    { label: "回到上一步", action: showWishRoot, className: "choice-back" },
    { label: "善念", action: showKindCategories },
    { label: "残暴", action: () => showWishList("残暴", brutalWishes) },
    { label: "贪欲", action: () => showWishList("贪欲", greedyWishes) },
    { label: "穿越", action: showTravelCategories },
    { label: "变身", action: showTransformationCategories }
  ]);
}

function showKindCategories() {
  showChoices("善念。你希望将幸福与健康给予谁？", [
    { label: "回到上一步", action: showWishCategories, className: "choice-back" },
    { label: "自己", action: () => showWishList("给予自己", selfKindWishes, showKindCategories) },
    { label: "所爱之人", action: () => confirmWish("让所爱之人永远幸福健康", false, showKindCategories) },
    { label: "自己和所爱之人", action: () => confirmWish("让所爱之人与自己永远幸福健康", false, showKindCategories) },
    { label: "所有人", action: () => confirmWish("让所有人永远幸福健康", false, showKindCategories) }
  ]);
}

function showTravelCategories() {
  showChoices("穿越。你想去哪里？", [
    { label: "回到上一步", action: showWishCategories, className: "choice-back" },
    { label: "回到过去", action: showPastDestinations },
    { label: "穿越到异世界", action: () => confirmWish("穿越到异世界", false, showTravelCategories) },
    { label: "穿越到二次元", action: () => confirmWish("穿越到二次元", false, showTravelCategories) }
  ]);
}

function showPastDestinations() {
  showChoices("你想回到哪个过去？", [
    { label: "回到上一步", action: showTravelCategories, className: "choice-back" },
    { label: "古代", action: () => askKeepMemory("古代") },
    { label: "近代", action: () => askKeepMemory("近代") },
    { label: "自己小时候", action: () => askKeepMemory("自己小时候") }
  ]);
}

function askKeepMemory(destination) {
  showChoices("你是否想要保留自己的记忆？", [
    { label: "回到上一步", action: showPastDestinations, className: "choice-back" },
    { label: "保留记忆", action: () => confirmWish(`保留记忆回到${destination}`, false, () => askKeepMemory(destination)) },
    { label: "抛弃记忆", action: () => confirmWish(`抛弃记忆回到${destination}`, false, () => askKeepMemory(destination)) }
  ]);
}

function showTransformationCategories() {
  showChoices("变身。你想成为什么？", [
    { label: "回到上一步", action: showWishCategories, className: "choice-back" },
    { label: "成为吸血鬼", action: () => confirmWish("成为吸血鬼", false, showTransformationCategories) },
    { label: "成为动物", action: () => showNamedTransformations("动物", animals) },
    { label: "成为植物", action: () => showNamedTransformations("植物", plants) },
    { label: "成为幻想生物", action: () => showNamedTransformations("幻想生物", fantasyCreatures) },
    { label: "成为真菌", action: () => confirmWish("成为真菌", false, showTransformationCategories) },
    { label: "成为细菌", action: () => confirmWish("成为细菌", false, showTransformationCategories) },
    { label: "成为病毒", action: () => confirmWish("成为病毒", false, showTransformationCategories) }
  ]);
}

function showNamedTransformations(category, names) {
  const wishes = names.map((name) => [name, `成为${name}`]);
  showWishList(`成为${category}`, wishes, showTransformationCategories);
}

function showWishList(category, wishes, categoryBack = showWishCategories) {
  const choices = [{ label: "回到上一步", action: categoryBack, className: "choice-back" }];
  wishes.forEach(([label, result]) => choices.push({
    label,
    action: () => confirmWish(result, false, () => showWishList(category, wishes, categoryBack))
  }));
  showChoices(`${category}。你想要的是？`, choices);
}

function confirmWish(wish, savesFriend, back = showWishRoot) {
  showChoices(`你确定么？这就是你最后的决定：${wish}。`, [
    { label: "回到上一步", action: back, className: "choice-back" },
    { label: "确定，这是我最后的决定", action: () => finishChoice(wish, savesFriend) }
  ]);
}

function finishChoice(wish, savesFriend) {
  options.hidden = true;
  hint.hidden = true;
  storyText.textContent = "";
  try {
    if (localStorage.getItem("zhetang6_reduced_stimulation_v1") === "true") {
      window.location.assign(window.endingI18n?.localHref(savesFriend ? "36-ending-good.html" : `37-ending-desire.html?wish=${encodeURIComponent(wish)}`) || (savesFriend ? "36-ending-good.html" : `37-ending-desire.html?wish=${encodeURIComponent(wish)}`));
      return;
    }
  } catch {
    // 本地存储不可用时保持普通转场。
  }
  document.body.classList.add("ending-fade-white");
  window.setTimeout(() => {
    const target = savesFriend ? "36-ending-good.html" : `37-ending-desire.html?wish=${encodeURIComponent(wish)}`;
    window.location.assign(window.endingI18n?.localHref(target) || target);
  }, 1800);
}

function advanceStory() {
  if (!options.hidden) return;
  if (typing) { finishTyping(); return; }
  if (nextAction) { const action = nextAction; nextAction = null; action(); }
}

document.addEventListener("click", advanceStory);
document.addEventListener("keydown", (event) => {
  if (["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
  event.preventDefault();
  advanceStory();
});

window.gameI18n?.ready.then(() => playSequence(intro, askCompanion));
};

// ---- inline:25-lin-ruoxuan-news.html:0
VBLegacyScripts["inline:25-lin-ruoxuan-news.html:0"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {

    const ambulancePhoto = document.querySelector("#ambulancePhoto");
    const comaCause = document.querySelector("#comaCause");
    const entLogo = document.querySelector(".ent-logo");
    const entNetwork = document.querySelector(".ent-network");
    const entSlogan = document.querySelector(".ent-slogan");
    const entTopbarItems = document.querySelectorAll(".ent-topbar span");
    const rankItems = document.querySelectorAll(".ent-rank p");
    let ambulanceSequenceStarted = false;
    const garblePools = window.gameI18n?.locale === "fr"
      ? [
        "err0rarchivescorruptionmemoire",
        "mensongepresencepeinturesalut",
        "!?><->!=#%&@*~",
        "0123456789abcdef"
      ]
      : [
        "縺繧譁螟蜿逕荳譛髯蠖隕邱莨譌豁ｻ",
        "薙守判後九舌励％蜈蜷蠕螟繝励ゃ",
        "ｫｯｪｩ＞＜→≠√∴∵※〓・",
        "0123456789abcdef"
      ];

    function entText(key, fallback) {
      return window.gameI18n?.t(key, fallback) || fallback;
    }

    function translatedEntOriginal(source) {
      const textMap = window.gameI18n?.get("main10.text", {}) || {};
      return textMap[source] || source;
    }

    function restoreEntText() {
      document.querySelectorAll("[data-ent-original]").forEach((node) => {
        node.textContent = translatedEntOriginal(node.dataset.entOriginal);
      });
    }

    function pickGarbledChar(poolIndex) {
      const pool = garblePools[poolIndex];
      return pool[Math.floor(Math.random() * pool.length)];
    }

    function generateGarbledChunk() {
      const chunkLength = 5 + Math.floor(Math.random() * 9);
      let chunk = "";

      for (let index = 0; index < chunkLength; index += 1) {
        const poolIndex = Math.floor(Math.random() * garblePools.length);
        chunk += pickGarbledChar(poolIndex);
      }

      return chunk;
    }

    ambulancePhoto.addEventListener("click", () => {
      if (ambulanceSequenceStarted) {
        return;
      }

      ambulanceSequenceStarted = true;
      ambulancePhoto.src = "assets/lin-ruoxuan-ambulance-cn.webp";
      let reducedStimulation = false;
      try {
        reducedStimulation = localStorage.getItem("zhetang6_reduced_stimulation_v1") === "true";
      } catch {
        // 本地存储不可用时保持普通版本。
      }
      if (!reducedStimulation) document.body.classList.add("ent-red-alert");
      rankItems.forEach((item) => {
        item.textContent = entText("main10.help", "救命！！！");
      });
      document.querySelector(".ent-photo figcaption").textContent = entText(
        "main10.changedCaption",
        "现场流出的照片显示，医护人员正将林若萱送上救赎车。"
      );

      window.setTimeout(() => {
        document.body.classList.add("ent-site-shift");
        entNetwork.textContent = "ZT6 CLASS ARCHIVE";
        entLogo.textContent = entText("main10.shiftLogo", "譁螟繝中同窗录");
        entSlogan.textContent = entText("main10.shiftSlogan", "只读镜像 · 资料恢复 · 错误重载");
        entTopbarItems[0].textContent = "2016-07-09 22:41";
        entTopbarItems[1].textContent = entText("main10.shiftTopbar", "虚伪 · 你在 · 现场");
      }, 520);

      window.setTimeout(() => {
        document.body.classList.remove("ent-red-alert", "ent-site-shift");
        restoreEntText();
        ambulancePhoto.src = "assets/lin-ruoxuan-ambulance-cn-final.webp";
        ambulancePhoto.classList.add("is-locked");
        ambulancePhoto.removeAttribute("title");
        comaCause.textContent = entText("main10.garbledCause", "縺薙％縺ｫ蜿守判縺後≠繧九→縺ｯ髯舌ｉ縺ｪ縺");
        comaCause.classList.add("garbled-cause");
        window.setInterval(() => {
          comaCause.textContent += generateGarbledChunk();
        }, 320);
      }, 1600);
    });
};

// ---- inline:29-ghost-girl-news.html:0
VBLegacyScripts["inline:29-ghost-girl-news.html:0"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {

    (() => {
      const decorateNames = () => {
        document.querySelectorAll("[data-linyuan-display]").forEach((container) => {
          const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
          const textNodes = [];
          while (walker.nextNode()) textNodes.push(walker.currentNode);

          textNodes.forEach((node) => {
            const match = /林媛|Lin Yuan/.exec(node.nodeValue);
            if (!match) return;

            const replacement = document.createElement(
              container.dataset.linyuanDisplay === "emphasis" ? "strong" : "span"
            );
            replacement.className = container.dataset.linyuanDisplay === "emphasis"
              ? "linyuan-emphasis"
              : "linyuan-corrupt";
            replacement.textContent = match[0];

            if (container.dataset.linyuanDisplay === "corrupt") {
              replacement.dataset.corruption = "鏋楀獩";
              replacement.setAttribute("aria-label", match[0]);
            }

            const after = node.splitText(match.index);
            after.nodeValue = after.nodeValue.slice(match[0].length);
            after.parentNode.insertBefore(replacement, after);
          });
        });
      };

      Promise.resolve(window.gameI18n?.ready).then(decorateNames);
    })();
};

// ---- inline:29-ghost-girl-news.html:1
VBLegacyScripts["inline:29-ghost-girl-news.html:1"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {

    (() => {
      const cards = document.querySelectorAll("[data-eye-redaction]");

      cards.forEach((card) => {
        const zone = card.querySelector("[data-redaction-zone]");
        const eyeStrip = card.querySelector("[data-eye-strip]");
        const selection = card.querySelector("[data-eye-selection]");

        const reset = () => {
          zone.classList.remove("has-selection");
          eyeStrip.style.clipPath = "";
          selection.style.clipPath = "";
        };

        const reveal = () => {
          eyeStrip.style.clipPath = "inset(0)";
          selection.style.clipPath = "inset(0)";
          zone.classList.add("has-selection");
        };

        const cardIsInsideRange = (range) => {
          try {
            return range.comparePoint(card, 0) === 0
              && range.comparePoint(card, card.childNodes.length) === 0;
          } catch {
            return false;
          }
        };

        const syncWithNativeSelection = () => {
          const nativeSelection = window.getSelection();
          const crossesCard = nativeSelection
            && !nativeSelection.isCollapsed
            && Array.from({ length: nativeSelection.rangeCount }, (_, index) => nativeSelection.getRangeAt(index))
              .some(cardIsInsideRange);

          if (crossesCard) reveal();
          else reset();
        };

        document.addEventListener("selectionchange", syncWithNativeSelection);

        document.addEventListener("keydown", (event) => {
          if (event.key === "Escape") {
            window.getSelection()?.removeAllRanges();
            reset();
          }
        });
      });
    })();
};

// ---- ritual-thread.js
VBLegacyScripts["ritual-thread.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const thread = document.querySelector('#thread');
const sentinel = document.querySelector('#ritualInfiniteSentinel');
const pad = (value) => String(value).padStart(2, '0');
let nextFloor = 9;
let loading = false;
let translationsReady = !window.gameI18n?.ready;

function ritualText(key, fallback) {
  return window.gameI18n?.t(key, fallback) || fallback;
}

function formatReplyTime() {
  const now = new Date();
  return `2016-${pad(now.getMonth() + 1)}-${pad(now.getDate())} ${pad(now.getHours())}:${pad(now.getMinutes())}`;
}

function appendReplies(amount = 10) {
  if (loading) return;
  loading = true;
  const fragment = document.createDocumentFragment();

  for (let index = 0; index < amount; index += 1) {
    const floor = nextFloor++;
    const label = formatReplyTime();
    const post = document.createElement('article');
    post.className = 'forum-post ritual-confirmed-post ritual-generated-post';
    post.innerHTML = `
      <div class="post-user"><strong>${ritualText("main12.floor", `${floor}楼`).replace("{floor}", floor)}</strong><span>${ritualText("main12.guest", "游客")}</span></div>
      <div class="post-body"><time datetime="${label.replace(' ', 'T')}">${label}</time><p>${ritualText("main12.confirmed", "已经灵验，谢谢楼主。")}</p></div>
    `;
    fragment.appendChild(post);
  }

  thread.insertBefore(fragment, sentinel);
  loading = false;
}

if (window.gameI18n?.ready) {
  window.gameI18n.ready.then(() => {
    translationsReady = true;
    appendReplies(12);
  });
} else {
  appendReplies(12);
}

const replyObserver = new IntersectionObserver((entries) => {
  if (translationsReady && entries.some((entry) => entry.isIntersecting)) {
    appendReplies(12);
  }
}, { rootMargin: '500px 0px' });

replyObserver.observe(sentinel);
};

// ---- committee-home.js
VBLegacyScripts["committee-home.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
(() => {
  try {
    window.localStorage.setItem('zhetang6_visited_heysir_committee_v1', 'true');
  } catch {
    // 本地存储不可用时，页面本身仍可正常浏览。
  }

  const updateLight = (event) => {
    document.documentElement.style.setProperty('--committee-light-x', `${event.clientX}px`);
    document.documentElement.style.setProperty('--committee-light-y', `${event.clientY}px`);
  };

  window.addEventListener('pointermove', updateLight, { passive: true });
  window.addEventListener('pointerdown', updateLight, { passive: true });
})();
};

// ---- truth-revelation.js
VBLegacyScripts["truth-revelation.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const storyText = document.querySelector("#truthRevelationText");
const hint = document.querySelector("#truthRevelationHint");

const narration = [
  "你，是肖青，也是肖云。",
  "在经历了那令人反胃的、对林媛的献祭以后，你失忆了。",
  "但现如今，记忆重新涌入了自己的脑海中。",
  "但是你还是记不清林媛是谁。",
  "你也不知道能做什么。",
  "在杂乱的思绪中，你的双眼望向了这漆黑的屏幕。",
  "你深呼了一口气。",
  "最起码，你知道，你找回了自我。",
  "你还活着，",
  "那么故事就还在继续。"
];

let lineIndex = 0;
let typingTimer = 0;
let typing = false;
let currentText = "";
let ending = false;
let cgDelayTimer = 0;

function finishTyping() {
  window.clearInterval(typingTimer);
  storyText.textContent = currentText;
  typing = false;
  if (lineIndex === narration.length && currentText === narration[narration.length - 1]) {
    cgDelayTimer = window.setTimeout(playEndingAnimation, 1200);
  }
}

function typeLine(text) {
  text = window.endingI18n?.translate(text) || text;
  window.clearInterval(typingTimer);
  currentText = text;
  storyText.textContent = "";
  typing = true;
  let characterIndex = 0;

  typingTimer = window.setInterval(() => {
    storyText.textContent = text.slice(0, ++characterIndex);
    if (characterIndex >= text.length) finishTyping();
  }, 52);
}

function playEndingAnimation() {
  if (ending) return;
  ending = true;
  window.clearTimeout(cgDelayTimer);
  hint.hidden = true;
  storyText.textContent = "";

  const endingAnimation = document.createElement("div");
  endingAnimation.className = "afterstory-ending-animation truth-revelation-cg";
  try {
    if (window.localStorage.getItem("zhetang6_reduced_stimulation_v1") === "true") {
      endingAnimation.classList.add("is-safe");
    }
  } catch {
    // 本地存储不可用时保持普通结尾动画。
  }
  endingAnimation.setAttribute("aria-label", window.endingI18n?.translate("本2兔出品") || "本2兔出品");
  endingAnimation.innerHTML = `<p class="afterstory-ending-producer">${window.endingI18n?.translate("本2兔出品") || "本2兔出品"}</p>`;
  document.body.appendChild(endingAnimation);
  document.body.classList.add("afterstory-ending-active");

  window.setTimeout(() => window.location.assign(window.endingI18n?.localHref("34-author-note.html") || "34-author-note.html"), 4800);
}

function advanceStory(event) {
  if (ending) return;
  if (event.type === "click" && event.button !== 0) return;
  if (typing) {
    finishTyping();
    return;
  }
  if (lineIndex < narration.length) {
    typeLine(narration[lineIndex++]);
    return;
  }
  playEndingAnimation();
}

document.addEventListener("click", advanceStory);
document.addEventListener("keydown", (event) => {
  if (!["Enter", " "].includes(event.key)) return;
  event.preventDefault();
  advanceStory(event);
});

window.gameI18n?.ready.then(() => typeLine(narration[lineIndex++]));
};

// ---- pancake-control.js
VBLegacyScripts["pancake-control.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const addressQuery = document.querySelector("#addressQuery");
const queryModal = document.querySelector("#pancakeQueryModal");
const confirmStep = document.querySelector("#queryConfirmStep");
const loadingStep = document.querySelector("#queryLoadingStep");
const resultStep = document.querySelector("#queryResultStep");
const loadingBar = document.querySelector("#surveillanceLoadingBar");
const loadingNumber = document.querySelector("#surveillanceLoadingNumber");
const closeQueryModal = document.querySelector("#closeQueryModal");
const officeSurveillanceVideo = document.querySelector("#officeSurveillanceVideo");
const confirmButtons = document.querySelectorAll("[data-query-confirm]");
const installationInvite = document.querySelector("#installationInvite");
const closeInstallationInvite = document.querySelector("#closeInstallationInvite");
const installationTimeButtons = document.querySelectorAll("[data-installation-time]");
let installationInviteTimer;

function pancakeText(key, fallback, replacements = {}) {
  let value = window.gameI18n?.t(key, fallback) || fallback;
  Object.entries(replacements).forEach(([name, replacement]) => {
    value = value.replace(`{${name}}`, String(replacement));
  });
  return value;
}

function normalizeAddressPart(value) {
  return value.trim().replace(/\s+/g, "").replace(/[７]/g, "7").replace(/[８]/g, "8");
}

function showQueryModal() {
  window.clearTimeout(installationInviteTimer);
  installationInvite.classList.remove("is-visible");
  installationInvite.setAttribute("aria-hidden", "true");
  confirmStep.hidden = false;
  loadingStep.hidden = true;
  resultStep.hidden = true;
  loadingBar.style.width = "0%";
  loadingNumber.textContent = "0%";
  queryModal.classList.add("is-open");
  queryModal.setAttribute("aria-hidden", "false");
  confirmButtons[0].focus();
}

function loadSurveillance() {
  confirmStep.hidden = true;
  loadingStep.hidden = false;
  let progress = 0;

  const timer = window.setInterval(() => {
    progress += Math.floor(Math.random() * 9) + 3;
    progress = Math.min(progress, 100);
    loadingBar.style.width = `${progress}%`;
    loadingNumber.textContent = `${progress}%`;

    if (progress === 100) {
      window.clearInterval(timer);
      window.setTimeout(() => {
        loadingStep.hidden = true;
        resultStep.hidden = false;
        officeSurveillanceVideo.currentTime = 0;
        officeSurveillanceVideo.play().catch(() => {});
        closeQueryModal.focus();
        installationInviteTimer = window.setTimeout(() => {
          installationInvite.classList.add("is-visible");
          installationInvite.setAttribute("aria-hidden", "false");
        }, 5000);
      }, 350);
    }
  }, 130);
}

addressQuery.addEventListener("submit", (event) => {
  event.preventDefault();
  const road = normalizeAddressPart(addressQuery.elements.road.value);
  const houseNumber = normalizeAddressPart(addressQuery.elements["house-number"].value);
  const latinRoad = road.toLowerCase().replace(/[^\p{L}\p{N}]/gu, "");
  const frenchRoadMatched = window.gameI18n?.locale === "fr"
    && ["ruecangsong7", "cangsong7"].includes(latinRoad);

  if ((road === "苍松7路" || frenchRoadMatched) && ["78", "78号"].includes(houseNumber)) {
    showQueryModal();
    return;
  }

  window.alert(pancakeText(
    "main19.notFoundAlert",
    "查询完成：该位置不存在本公司服务。什么也不会发生。"
  ));
});

confirmButtons.forEach((button) => button.addEventListener("click", loadSurveillance));

closeQueryModal.addEventListener("click", () => {
  officeSurveillanceVideo.pause();
  officeSurveillanceVideo.currentTime = 0;
  queryModal.classList.remove("is-open");
  queryModal.setAttribute("aria-hidden", "true");
});

closeInstallationInvite.addEventListener("click", () => {
  installationInvite.classList.remove("is-visible");
  installationInvite.setAttribute("aria-hidden", "true");
});

function getLocalInstallationDate(time) {
  const [hours, minutes] = time.split(":").map(Number);
  const now = new Date();
  const installationDate = new Date(
    now.getFullYear(),
    now.getMonth(),
    now.getDate(),
    hours,
    minutes
  );

  if (installationDate <= now) {
    installationDate.setDate(installationDate.getDate() + 1);
  }

  return new Intl.DateTimeFormat(window.gameI18n?.locale === "fr" ? "fr-FR" : "zh-CN", {
    year: "numeric",
    month: "long",
    day: "numeric",
    weekday: "long"
  }).format(installationDate);
}

installationTimeButtons.forEach((button) => {
  button.addEventListener("click", () => {
    const installationTime = button.dataset.installationTime;
    const installationDate = getLocalInstallationDate(installationTime);
    window.alert(pancakeText(
      "main19.bookingAlert",
      `已预约 ${installationDate} ${installationTime}。安装地点：你的卧室。`,
      { date: installationDate, time: installationTime }
    ));
    installationInvite.classList.remove("is-visible");
    installationInvite.setAttribute("aria-hidden", "true");
  });
});
};

// ---- ending-desire.js
VBLegacyScripts["ending-desire.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const requestedWish = new URLSearchParams(window.location.search).get("wish") || "";

// [[文字]] 会在页面上显示为红色粗体。每个数组元素对应小说中的一个自然段。
const stories = {
  "报仇": [
    "你重新睁开双眼时，窗外正下着雨。手机屏幕一次次亮起，那些曾经伤害过你的人，正以各自最恐惧的方式付出代价。你没有亲自动手，可你清楚地知道，[[这场接连不断的报应来自你的愿望]]。",
    "最初，你痛快得几乎想要放声大笑。可当名单上的最后一个名字也黯淡下去，房间里只剩雨声，你却仍能想起他们说过的每一句话。仇人已经消失，仇恨却还留在你的身体里。下一次，当这股火焰再次烧起来时，你又该把它投向谁呢……"
  ],
  "干掉所有知情者": [
    "清晨的新闻比往日拥挤。失踪、事故、无法解释的猝死接连占据版面，那些曾参与仪式、调查仪式或偶然窥见真相的人，一个接一个从世界上消失。你关掉屏幕，终于确认，[[再也没有人能够说出那一夜的秘密]]。",
    "可通讯录里大片空白的头像提醒着你：被抹去的不只是证人，还有曾与你说笑、争执、并肩寻找真相的人。如今你安全了，安全得无人能够证明你曾拥有过他们。当某一天你也开始怀疑自己的记忆，谁又能告诉你，这一切真的发生过呢……"
  ],
  "让所有知情者被献祭，包括自己": [
    "符咒燃烧的声音忽然变得遥远。你看见月光从每一个知情者脚下升起，像苍白的火焰，将名字、影子与呼吸一并吞没。最后，那道光也爬上了你的手臂。原来你的愿望没有遗漏任何人，[[你同样是这场献祭的一部分]]。",
    "身体消散前，你感到一种从未有过的轻松：秘密终于绝对安全，世上再没有人能够记住它。可在意识沉入黑暗的最后一刻，你仿佛听见某个并不属于你们的声音翻动书页。倘若还有别的见证者，你们的牺牲究竟守住了什么……"
  ],
  "让所有知情者被献祭，不包括自己": [
    "月光落下以后，房间突然安静了。方才还站在你身边的人只剩下一圈灰白的痕迹，连他们最后的惊呼也被符咒收走。你检查自己的双手、呼吸和心跳，终于明白，[[所有知情者都成了祭品，只有你被留了下来]]。",
    "你守住了秘密，却也成了秘密唯一的容器。此后每一个深夜，那些消失的面孔都会围坐在梦里，沉默地望着你。只要你活着，真相就还没有真正消失；那么下一场满月到来时，祭坛会不会再次向唯一的知情者索取代价……"
  ],
  "让世界迎来末日": [
    "你重新睁开双眼，天空中的月亮已经熄灭。城市的灯光一盏接一盏黯淡，大地深处传来漫长的轰鸣，海水越过堤岸，群鸟在没有方向的黑暗中坠落。你终于意识到，[[世界正在按照你的愿望走向终点]]。",
    "没有审判，没有英雄，也没有迟来的奇迹。你站在逐渐崩塌的街道中央，听见人类最后的声音被风带走。可奥摩耶他没有让你立刻死去，仿佛特意要你见证末日余下的每一秒。当天地间只剩下你时，这场末日才算结束，还是才刚刚开始……"
  ],
  "召唤旧日守护者": [
    "云层被某种庞大的轮廓撕开，无法用人类语言命名的存在从群星之外缓缓垂下。城市在祂们的阴影中弯曲，钟表倒转，陌生的低语钻进每个人的梦里。你跪在碎裂的窗前，清楚地知道，[[旧日的守护者已经回应了你的召唤]]。",
    "祂们带来毁灭，也带来超越常识的新秩序。有人疯狂，有人膜拜，还有人试图在废墟上重新理解世界。唯独你似乎得到了祂们短暂的注视。那不是奖赏，更像是一份邀请——当那扇通往群星的门彻底开启，你会选择跟随祂们，还是替人类把门重新关上……"
  ],
  "获得不老不死": [
    "你在晨光中醒来，皮肤上的伤口已经合拢，疲惫也从骨骼里消失。日历一页页翻过，你的容貌却再没有发生变化。直到身边的人开始衰老，你才终于确信，[[时间已经无法带走你的生命]]。",
    "数十年后，熟悉的街道变了名字；数百年后，关于林媛和折棠六中的记录只剩残缺的档案。你记得每一个人，却只能一次次目送他们离开。不老不死意味着拥有无限的明天，可当所有值得分享明天的人都已不在，你还会期待下一次日出吗……"
  ],
  "拥有数不尽的财富": [
    "你回到家中，桌上多了一张从未见过的黑色卡片。余额后的数字长得无法在屏幕上完整显示，无论你买下房屋、公司还是整片土地，那串数字都不会减少。你终于拥有了[[永远也花不完的财富]]。",
    "最初，每一次消费都让你兴奋；后来，最昂贵的东西也只需随手一点。朋友的热情、陌生人的笑容，甚至所谓的爱情，都渐渐带上了价格。某天，一个人拒绝了你开出的全部条件。你第一次重新感到渴望——可这一次，你会用钱买下答案，还是接受世上仍有你得不到的东西……"
  ],
  "拥有后宫佳丽": [
    "门铃从清晨响到深夜。一个又一个容貌出众的人来到你身边，他们熟悉你的喜好，包容你的缺点，眼中似乎永远只有你。你不必追求，也不必等待，因为[[所有你渴望的爱慕都已成为现实]]。",
    "可当相同的温柔重复了一百次，你开始分不清那是爱，还是愿望为他们写好的台词。你故意发怒、冷落甚至驱赶他们，他们却仍带着恰到好处的笑容回来。若有一天，其中某个人第一次对你说“不”，你会因此愤怒，还是终于相信那颗心真正属于对方自己……"
  ],
  "创造一个新的世界": [
    "你睁开眼，脚下不再是仪式的房间，而是一片尚未被命名的大地。山脉随你的念头隆起，河流沿你指尖划过的方向奔涌，第一缕阳光正等待你决定颜色。[[一个崭新的世界在你的意识中诞生了]]。",
    "这里没有旧世界的疾病、战争与遗憾，也没有任何既定的规则。可当第一群拥有自由意志的生命抬头望向你，他们很快便开始争论善恶、边界和神是否应当干涉凡人。你能够抹去所有错误，但那样的乐园还算真正活着吗？新的世界将从你的第一次沉默，还是第一次惩罚开始……"
  ],
  "拥有吃不完的美食": [
    "你重新睁开双眼，面前已经摆满热气腾腾的菜肴。无论是记忆中的家常味道，还是只在传说里出现过的珍馐，只要念头闪过，空盘便会立刻盛满。[[饥饿从此失去了接近你的权利]]。",
    "你吃过了所有能够想象的味道，又把无法想象的也尝了一遍。可渐渐地，香气不再诱人，甜与咸变得没有区别，盛宴只剩机械的吞咽。直到某天，你闻见邻居厨房里一碗普通面汤的气味，竟再次感到心动。真正令你怀念的究竟是食物，还是那个曾会期待一顿晚饭的自己……"
  ],
  "获得更多的愿望": [
    "仪式结束后，你的掌心出现了一串细小的红色刻痕。每消失一道，你就可以让一个愿望成为现实；而当最后一道淡去，新的刻痕又会从皮肤下浮现。你笑了起来，因为[[你已经拥有了无穷无尽的愿望]]。",
    "财富、力量、爱与永生接连到来，世界变得像一张可以随意涂改的纸。可每次愿望实现，你都能听见奥摩耶他在远处翻动账簿的声音。祂从未立刻索取报酬，只是耐心记录。等到你终于说出一个连神也难以实现的愿望时，过去积攒的代价会由谁一次付清……"
  ],
  "获得超能力": [
    "你抬起手，桌上的杯子便挣脱重力，安静地悬在半空。下一秒，窗外所有雨滴都停住了，像无数颗凝固的玻璃珠。某种陌生而强大的东西正在血管里奔涌，[[世界熟悉的规则已经无法再约束你]]。",
    "你可以救下坠楼的人，也可以在无人知晓时摧毁一条街；你可以成为英雄，也可以让所有人畏惧你的名字。最先找上门的不是掌声，而是一群声称知道仪式真相的人。他们请你拯救更多生命，却不肯告诉你代价。第一次真正使用这份力量时，你准备相信谁……"
  ],
  "成为全知全能的存在": [
    "愿望实现的一瞬间，宇宙的全部声音同时涌进你的意识。每一颗星辰的诞生，每一个人的秘密，过去曾发生的和未来可能发生的，都在你面前毫无遮掩。只需一个念头，你便能改写其中任何一条。[[你已经成为全知全能的存在]]。",
    "可答案出现得太快，疑问便失去了意义；一切都能够做到，选择也不再拥有重量。你知道自己下一刻会想什么，也知道这份厌倦将在何时结束——除非你亲手创造一个连自己都无法预知的变量。可当全能者主动放弃全能，那个决定究竟来自自由意志，还是仍在你早已知晓的命运之中……"
  ],
  "让自己的身体重新变得健康": [
    "你重新睁开了双眼，发现自己已经回到了家中。深吸一口气，你感到[[身体变得无比轻快]]。看向镜子，你发现镜子里的自己比记忆中还要耐看。一想到终于摆脱了疾病的困扰，你不禁在镜子前笑了起来，铿锵有力的笑声在房屋里回响，又重新回到自己的耳中。",
    "你很清楚，自己的愿望被实现了。从今往后，你将不再被疼痛和虚弱折磨，至少……现在如此。你久违地感受到呼吸、奔跑与醒来的轻松，平凡的一天或许也将充满快乐。即便如此，那些已经逝去的人，包括林媛，却永远成了[[你记忆中的负担]]。这份负罪感是否会再一次拖垮你健康的身体，那便是另一天需要思考的问题了……"
  ],
  "戒掉所有令自己成瘾的东西": [
    "你回到家中，习惯性地伸手寻找那些曾令你依赖的东西，手却在半空停住。没有焦躁，没有渴求，身体里那只日夜抓挠的手仿佛突然松开。你试着靠近过去无法拒绝的诱惑，却只感到平静。[[所有成瘾的锁链都已经断裂]]。",
    "久违的自由让时间一下子多了出来，你可以重新吃饭、睡觉，也可以认真看完一场日落。可那些已经逝去的人，包括林媛，仍是你记忆中的负担。更何况，空出来的位置总会等待新的东西填补。当某种看似无害的快乐再次占据你的全部生活，你能否认出那副换了模样的锁链……"
  ],
  "让所爱之人永远幸福健康": [
    "你冲出仪式的房间，逐一拨通那些熟悉的号码。病床上的人坐了起来，长久紧锁的眉头舒展开来，就连他们自己也说不清为何忽然如此轻松。此后的日子里，灾祸总会与他们擦肩而过，悲伤也会在抵达前悄然转向。[[你所爱的人获得了永远的幸福与健康]]。",
    "你站在他们的笑声之外，第一次觉得自己的选择没有错。可岁月流逝，你仍会衰老、受伤，终有一天先他们而去；而林媛与其他逝者也依旧留在你的愧疚里。当所爱的人发现自己的幸福建立在你无法说出的代价之上，他们还会允许你独自承担吗……"
  ],
  "让所爱之人与自己永远幸福健康": [
    "清晨醒来时，你和所爱之人身上的旧伤都已消失。检查报告变得干净，噩梦不再造访，就连寻常的争执也总能在真正刺痛彼此前停下。你们终于确认，[[幸福与健康将永远陪伴在彼此身边]]。",
    "你们旅行、相爱，在漫长岁月里一次次庆祝平凡的日子。然而林媛和那些未能回来的人仍藏在记忆深处，提醒你这份圆满并不属于所有人。永远幸福是否意味着不能悲伤？若有一天你想为逝者真正痛哭一次，愿望会温柔地安慰你，还是连悲伤的权利也一并夺走……"
  ],
  "让所有人永远幸福健康": [
    "愿望实现后，医院里的警报声一台接一台停止。人们从病床上起身，战争中的士兵同时放下武器，绝望者在最后一刻重新看见了明天。新闻用颤抖的声音宣布，[[疾病、痛苦与绝望正从全人类身上消失]]。",
    "世界像童话一样迎来漫长的晴天，却没有人知道这一切与你有关。只有你记得林媛和那些为仪式付出生命的人。更久以后，新生的人类开始把痛苦当作古老传说，也不再理解勇气、牺牲与宽恕。一个从未受伤的世界会成为真正的乐园，还是会发明出全新的痛苦……"
  ],
  "保留记忆回到古代": [
    "你在泥土与柴火的气味中醒来，远处没有高楼，只有尚未被道路切开的群山。你仍记得现代的语言、知识和那场月圆之夜，也记得历史将在这里如何前进。[[你带着完整的记忆回到了古代]]。",
    "净水、农具、药物，每一项知识都可能救下无数人，也可能让战争提前拥有更锋利的武器。村民把你的常识当作神迹，权贵则开始追问你还知道多少。历史的第一条分岔已经出现在脚下；你会谨慎地推开未来，还是亲手建立一个以自己为中心的时代……"
  ],
  "保留记忆回到近代": [
    "汽笛声将你从陌生的床上唤醒，街上马车与电灯并行，报纸上的日期早已成为历史。你记得尚未发生的战争、发明与灾难，也记得每一个后来改变世界的名字。[[你带着未来的记忆来到了近代]]。",
    "一封警告或许能拯救一座城市，一张图纸也可能让灾难更早降临。很快，有人注意到你过分准确的预言，并礼貌地请你去一间没有窗户的办公室。历史正等待你开口，可当你说出第一个未来，原本的记忆还会继续可靠下去吗……"
  ],
  "保留记忆回到自己小时候": [
    "你从熟悉的小床上坐起，墙上的贴纸、窗外的蝉鸣，甚至门缝里飘来的饭香都与记忆一模一样。镜子里是年幼的脸，意识却仍属于经历过一切的你。[[你带着全部记忆回到了自己的童年]]。",
    "你可以避开曾犯的错误，拥抱来不及告别的人，甚至在林媛走近危险前改变她的人生。可每一次修正都会让熟悉的未来远去，连珍贵的相遇也可能不再发生。当童年的某一天再次把你带到折棠六中门前，你还会推开那扇门吗……"
  ],
  "抛弃记忆回到古代": [
    "你在坚硬的草席上醒来，身边的人说着勉强能够听懂的话。你不知道电灯、网络和仪式，也不记得自己曾生活在另一个时代。对现在的你而言，[[这片贫穷而辽阔的古代就是唯一的世界]]。",
    "你学会耕种、躲避战乱，也在漫长的冬夜里偶尔梦见一轮不属于这里的月亮。某天，你在旧庙墙上发现一枚与奥摩耶他符咒完全相同的图案，心脏无端地剧烈跳动。被你主动抛弃的记忆，真的愿意永远留在未来吗……"
  ],
  "抛弃记忆回到近代": [
    "你在工厂的汽笛声中睁开双眼，理所当然地穿上属于这个时代的衣服。你不知道自己来自未来，也忘记了林媛、仪式和那份曾被实现的愿望。[[近代的一切成了你唯一能够记住的人生]]。",
    "你在变革的浪潮中长大，亲眼见证新机器点亮城市，也见证旧秩序在枪声里倒下。多年后，一个陌生人交给你一张泛黄照片，照片上的人竟有与你完全相同的面孔，背后只写着一个未来的日期。你会把它当作骗局，还是循着它寻找自己遗失的来处……"
  ],
  "抛弃记忆回到自己小时候": [
    "午后的阳光照在课桌上，你抬起头，发现自己又变成了年幼的模样。你不记得未来，不记得仪式，也不明白为何眼角挂着泪水。[[过去的全部负担已经随着记忆一起消失]]。",
    "往后的快乐与遗憾都将第一次发生，你仍会认识那些人，也可能再次走进折棠六中。命运似乎耐心地把相同的道路铺回脚下。多年以后，当林媛第一次向你伸出手时，一无所知的你会做出不同的选择，还是再次抵达同一个月圆之夜……"
  ],
  "穿越到异世界": [
    "月光在你面前裂成一道门。跨过去以后，身后的城市与仪式一同消失，天空悬着两轮太阳，长着透明翅膀的生物从森林上方掠过。你的掌心浮现陌生的纹章，[[整个异世界正在欢迎一位不属于这里的来客]]。",
    "你可以学习魔法、加入冒险，也可以把旧世界的知识带到这里。可酒馆里流传着一个传说：每个异乡人的到来，都会唤醒一场足以毁灭世界的灾难。今晚，远方沉睡千年的山峰第一次睁开了眼睛。你究竟是这个世界的英雄，还是它一直等待的灾星……"
  ],
  "穿越到二次元": [
    "你睁开眼时，天空拥有了过分鲜艳的颜色，轮廓线勾勒着每一片云。那些曾隔着屏幕熟悉的人物正站在街角，他们会呼吸、会迟疑，也会因你的出现而改变表情。[[你终于进入了曾经向往的二次元世界]]。",
    "起初，一切都像早已背熟的剧情，你知道谁会相遇，也知道灾难会在哪一集到来。可当你救下本应退场的人，天空忽然闪过一帧黑屏，故事从此脱离了原作。没有编剧告诉你下一幕会发生什么，而某个角色却悄悄问你：屏幕之外的世界，真的存在吗……"
  ],
  "成为吸血鬼": [
    "夜色落下时，你在棺木般安静的房间里醒来。心跳已经停止，皮肤冰冷得没有温度，可墙外每一条血管里的流动都清晰得如同潮汐。镜中的位置空无一物，只有你自己知道，[[你已经成为永不衰老的吸血鬼]]。",
    "力量与饥渴同时苏醒，最亲近之人的气息反而最难抗拒。你可以在黑夜中活过数百年，却必须决定靠什么维持这份生命。门外响起熟悉的敲门声，对方毫无防备地叫着你的名字。你准备以怎样的身份打开门……"
  ],
  "成为真菌": [
    "意识重新苏醒时，你已经没有眼睛与四肢。细密的菌丝从潮湿土壤中向四方伸展，触碰树根、尸骨和地下缓慢流动的水。每一次分枝都像新的思绪，[[你的身体正在整片森林下方生长]]。",
    "你听见树木交换养分，也听见埋藏多年的秘密在腐烂中释放。个体的边界越来越模糊，或许整座森林终有一天都会成为你。可当一部分菌丝萌生出与主体不同的念头，那究竟是你的新意识，还是另一个生命正在从你体内醒来……"
  ],
  "成为细菌": [
    "你在一滴水中醒来。曾经微不足道的尘埃如今像巨石，一具温暖的身体则如同没有尽头的星球。你随着水流分裂、生长，很快出现了无数个拥有相同记忆的自己。[[你已经成为肉眼无法看见的细菌]]。",
    "药物像天灾般席卷而来，幸存者却在每一次毁灭后变得更加强韧。你们能够治愈宿主，也能够令一座城市病倒。可当无数个“你”开始走向不同的进化方向，哪一个还算真正的肖青？也许答案会在下一次分裂中彻底消失……"
  ],
  "成为病毒": [
    "黑暗中，你感觉不到呼吸，也感觉不到时间。你只剩下一段被精确折叠的信息，沉睡在某个细胞之外，等待进入、复制与扩散的机会。[[你失去了人的身体，成为了介于生命与非生命之间的病毒]]。",
    "第一个宿主靠近时，你本能地知道该如何打开他的细胞。每一次复制都会留下更多自己，也可能带走一个无辜者的未来。若拒绝传播，你将永远沉睡；若选择生存，你又会变成怎样的灾难？在那层细胞膜打开以前，你仍有一瞬间可以决定……"
  ]
};

const transformationStories = {
  "狗": ["你在熟悉的客厅地板上醒来，鼻尖率先接住了成千上万种气味。", "门外传来主人的脚步，你的尾巴先于思考摇动起来，可那个人并不知道眼前的狗仍记得自己曾经是谁。", "当他拿出项圈并叫出一个陌生名字时，你会走过去吗……"],
  "猫": ["你从窗台的阳光里醒来，身体轻盈，胡须能够丈量每一道狭窄的缝隙。", "你轻易跃上过去无法触及的屋顶，也第一次听见深夜里整座城市隐秘的脚步。", "可当你在巷口遇见一只似乎能叫出“肖青”的黑猫，它究竟在等待谁……"],
  "牛": ["你在清晨的草场上醒来，粗壮的四肢踩着潮湿泥土，胃里传来缓慢而陌生的蠕动。", "人类的声音变得模糊，只有青草的气味和远处机器的轰鸣格外清晰。", "栅栏尽头的卡车正在靠近，你会顺从地走上去，还是第一次用这副身体撞开围栏……"],
  "羊": ["你睁开眼，洁白的羊毛裹住身体，山坡上的风像手掌一样从背上掠过。", "羊群接纳了你，牧犬却始终警惕地盯着你过于像人的眼睛。", "暴风雪来临前，牧人指向安全的羊圈，而山谷另一侧似乎有人在呼唤你的旧名字，你会跟随哪一种声音……"],
  "猪": ["你在温热的稻草间醒来，新的鼻子轻易嗅出泥土下每一粒食物。", "你比人类想象得更敏锐，也很快看懂围栏、饲料与日历之间的关系。", "当饲养员在某一天给你的耳牌画上红色记号，你准备继续扮演一头普通的猪，还是让他们见识仍属于人的智慧……"],
  "马": ["你在马厩里醒来，强健的肌肉随着第一次站立绷紧，奔跑的冲动像雷声穿过胸膛。", "冲出围栏后，风将世界拉成辽阔的线条，你第一次感到身体可以如此自由。", "可远处的人举起缰绳，而更远的荒野没有道路；你会接受一个骑手，还是从此只听从自己的方向……"],
  "鸡": ["第一束晨光照进来时，你已经站在鸡舍的横木上，喉咙里滚动着不属于人的啼鸣。", "你能看见细碎得不可思议的颜色，却也看见厨师每天都从鸡群中带走一个同伴。", "今晚，鸡舍的门忘了上锁；逃出去以后，一只不会飞远的鸡又能把自由带到哪里……"],
  "鸭": ["你从冰凉的池水中抬起头，羽毛让水珠滚落，蹼掌本能地拨开层层涟漪。", "湖面比陆地安全，天空却不断传来迁徙队伍的呼唤。", "当秋天到来，你身体里的本能指向遥远南方，而人的记忆仍留恋这座城市，你会把哪一个方向称作故乡……"],
  "兔": ["你在草丛深处醒来，长耳朵接住了数十米外枝叶折断的轻响，心脏快得像永不停歇的鼓点。", "世界充满柔软青草，也充满随时可能扑来的影子。", "月光下，一只白兔领你来到刻着符咒的洞口；钻进去，你或许能找到变身的真相，也可能再也回不到地面……"],
  "老鼠": ["你在墙壁夹层中醒来，黑暗不再可怕，细小的爪子熟练地找到每一道裂缝。", "人类遗落的碎屑足以成为盛宴，整座城市地下则像一座从未被记录的王国。", "某天，你在下水道里发现一群围着微型祭坛的老鼠，而祭坛中央正刻着林媛的名字，你敢靠近吗……"],
  "水稻": ["你在水田里醒来，根须浸在温暖泥水中，成片稻叶正随风发出海浪般的声音。", "阳光和雨水代替了钟表，你在漫长夏季里缓慢抽穗。", "秋天的镰刀终会落下，可被收割的种子会去往无数人的饭碗；那时的你算已经死去，还是以另一种方式继续活着……"],
  "小麦": ["你从广阔田野中苏醒，金色麦芒彼此摩擦，风一吹，整片大地都朝同一个方向低头。", "你学会用根须感知雨水，也听懂农人对收成的期盼。", "磨坊正在远处转动，成为面包或许是生命的终点，也可能是抵达他人的开始，你会如何理解这场收割……"],
  "玉米": ["你在盛夏的田垄间醒来，高大的茎秆将视线托向天空，层层叶片守护着逐渐饱满的果穗。", "孩子每天从田边经过，把最高的那一株叫作将军，而那正是你。", "暴雨将至，农人只能抢救一半庄稼；如果能够倾倒身体替其他植株挡风，你会牺牲这一次新生吗……"],
  "土豆": ["你醒在完全黑暗的泥土里，看不见天空，却能感觉根系周围一颗颗块茎正在长大。", "地面上的季节只能通过温度猜测，寂静让人的记忆显得像一场遥远的梦。", "某只手终于挖开土层，光落下来的瞬间，你会期待被带走，还是怀念这片从未见过天空的家……"],
  "番茄": ["你在温室的晨雾中醒来，细藤攀着支架向上，青涩果实在阳光里一点点变红。", "园丁每天与你说话，仿佛早已发现这株番茄能够听懂。", "成熟那天，她没有摘下你，只问了一句“你想留下吗”；一株植物该怎样回答人类给出的选择……"],
  "苹果树": ["你在旧院中央醒来，根须深入多年沉积的土壤，枝头第一次开满白色花朵。", "季节来去，你看着同一个家庭出生、长大、离开，又带着孩子回来摘果。", "许多年后，院子即将拆除，曾在树下玩耍的老人带着斧头站到你面前；他会认出年轮里保存的那些记忆吗……"],
  "松树": ["你在山崖上醒来，针叶承接寒风，根系紧紧抓住石缝，暴雪也无法令你弯腰。", "人的一生在你的时间里变得短暂，只有远处寺院的钟声年复一年。", "百年后，一道雷火从天空落下，你能够继续活成焦黑的古木，也可能借松果在山下重生；哪一个才是原来的你……"],
  "竹子": ["春雨落下时，你从土中迅速拔高，每一个夜晚都能听见骨节生长的轻响。", "地下纵横的竹鞭让你与整片竹林共享水分，孤独第一次失去意义。", "可当新的竹笋拥有与你相同的记忆，你们究竟是一株植物，还是无数个正在分开的肖青……"],
  "玫瑰": ["你在花园里醒来，晨露停在红色花瓣上，荆棘则沿枝条悄然长硬。", "来访者赞美你的美丽，却没有人知道每一次采摘都像从身体上折断一段记忆。", "一个酷似林媛的女孩向你伸出手，她会被刺痛，也可能把你带离花园；你希望她摘下这朵花吗……"],
  "向日葵": ["你在辽阔花田中醒来，金色花盘随着太阳缓慢转动，光成为身体最本能的方向。", "阴天到来时，整片花田转而彼此相望，仿佛黑暗中仍能互相寻找太阳。", "可某个夜晚，月亮上浮现出仪式的符号，你的茎秆竟不由自主地转向它；从此以后，你该追随太阳，还是那轮知道你秘密的月亮……"],
  "龙": ["你在崩裂的山腹中醒来，鳞片擦过岩石，第一次呼吸便喷出照亮洞窟的火焰。", "天空成为触手可及的道路，山下的人们却把你的苏醒写成灾难。", "讨伐者已经来到巢穴外，其中领头的少女竟佩戴着林媛的校徽；你会张开利爪，还是先听她说出那个不可能存在的名字……"],
  "凤凰": ["烈火吞没身体时，你没有感到疼痛，反而在灰烬中长出金红色的羽翼。", "你可以一次次燃烧、一次次重生，却会在每次新生后遗失一小部分人的记忆。", "下一场涅槃已经临近，而林媛的面容也开始模糊；永恒的生命，值得用最后记得的人去交换吗……"],
  "独角兽": ["你在清澈森林中醒来，雪白鬃毛掠过肩颈，额前的角能让枯萎植物重新生长。", "受伤的人循着传说而来，他们相信触碰你便能得到治愈。", "可每一次治愈都会让你的角出现一道裂纹，当一个垂死的孩子成为最后的求助者，你会保全自己，还是用完仅剩的神迹……"],
  "精灵": ["你在古树枝头醒来，尖耳听见叶片间流动的低语，漫长寿命像一条看不见尽头的河。", "森林承认了你的身份，却要求你守护它不受人类侵入。", "开路的队伍中出现了你曾经的家人，他们并不认识现在的你；当森林与旧日亲人只能留下一个，你会站在哪一边……"],
  "人鱼": ["你在海浪下睁开眼，双腿已化作覆满鳞片的鱼尾，歌声能够穿过数公里海水。", "深海城市向你敞开，岸上的世界却随着每一次下潜变得更遥远。", "某艘船传来熟悉的求救声，而人鱼一旦踏上陆地便会失去声音；你会游向那艘船，并接受无人能听懂你的结局吗……"],
  "天使": ["洁白羽翼在身后展开时，房间被柔和光芒照亮，你能听见无数祈祷从城市上空升起。", "你拥有回应它们的力量，却不可能同时拯救所有人。", "第一夜，两份祈祷要求彼此矛盾的奇迹，而其中一个声音属于你最爱的人；天使的公正，会从偏爱还是牺牲开始……"],
  "恶魔": ["火焰熄灭后，你头顶长出弯角，影子拥有了自己的笑容。每一个欲望在你耳中都清晰可闻。", "你可以实现它们，只需让许愿者签下一份看似微不足道的代价。", "第一个召唤你的人竟是过去的自己，他想救回林媛；面对这份你比任何人都理解的愿望，你会怎样写下契约最后一行……"],
  "史莱姆": ["你在地面上缓缓聚拢，透明柔软的身体能够穿过门缝，也能把触碰到的东西包进体内。", "你没有骨骼，却意外保留了人的记忆，并能通过吞噬获得新的形状。", "当你发现只要吞下一个人就能暂时变回人类，那份熟悉的轮廓是否值得另一个生命成为代价……"],
  "巨人": ["屋顶在你站起时被肩膀掀开，城市像模型一样缩在脚边，每一步都让地面震动。", "你拥有足以改变山河的力量，却连转身都可能伤害曾经想保护的人。", "军队已经包围街区，而远方洪水正扑向另一座城市；你迈出的下一步，会被人类记作拯救还是战争的开始……"],
  "妖狐": ["九条狐尾在月光下舒展开来，你能轻易改变容貌，也能看见人心最隐秘的欲望。", "你以不同身份回到熟人身边，听见他们谈论那个已经失踪的肖青。", "其中一人却在你转身时准确叫出真名，并说已经等了你很多年；你会解除伪装，还是先弄清他为何不受幻术欺骗……"]
};

Object.entries(transformationStories).forEach(([name, [opening, middle, ending]]) => {
  stories[`成为${name}`] = [
    `${opening}人的语言仍留在记忆里，出口却只剩属于${name}的声音。你终于明白，[[自己已经真正成为了${name}]]。`,
    `${middle}${ending}`
  ];
});

const wish = Object.prototype.hasOwnProperty.call(stories, requestedWish)
  ? requestedWish
  : "实现自己的愿望";
const originalStory = stories[wish] || [
  "你重新睁开双眼，周围的一切似乎都没有变化，只有灵魂深处那阵空缺告诉你，[[愿望已经被实现了]]。",
  "从今天开始，故事会通向哪里，没有神明替你写下答案。也许真正的选择，直到现在才刚刚开始……"
];

const copy = document.querySelector("#desireEndingCopy");

function appendHighlightedText(paragraph, text) {
  const highlightPattern = /\[\[(.+?)\]\]/g;
  let lastIndex = 0;
  let match;

  while ((match = highlightPattern.exec(text)) !== null) {
    paragraph.append(text.slice(lastIndex, match.index));
    const highlight = document.createElement("strong");
    highlight.textContent = match[1];
    paragraph.append(highlight);
    lastIndex = match.index + match[0].length;
  }

  paragraph.append(text.slice(lastIndex));
}

function renderEnding() {
  const localizedWish = window.endingI18n?.translate(wish) || wish;
  const localizedStories = window.gameI18n?.get("endingFlow.desireStories", {}) || {};
  let story = originalStory;
  if (window.gameI18n?.locale === "fr") {
    const specificStory = localizedStories[wish];
    if (Array.isArray(specificStory)) {
      story = specificStory;
    } else if (typeof specificStory === "string") {
      story = [specificStory];
    } else if (wish.startsWith("成为")) {
      story = [
        `Votre souhait s'accomplit : vous devenez ${localizedWish.replace(/^Devenir\s+/i, "")}. `
          + "Le langage humain s'éloigne peu à peu, tandis que vos nouveaux sens composent un monde entièrement différent.",
        "Votre ancienne mémoire demeure pourtant intacte. Il vous appartient désormais de décider ce que cette nouvelle existence fera de vous."
      ];
    } else {
      story = [
        `Votre souhait — « ${localizedWish} » — s'est réalisé. Le monde autour de vous commence déjà à en porter les conséquences.`,
        "Aucun dieu n'écrira la suite à votre place : le véritable choix ne fait peut-être que commencer."
      ];
    }
  }

  story.forEach((paragraphText) => {
    const paragraph = document.createElement("p");
    appendHighlightedText(paragraph, paragraphText);
    copy.append(paragraph);
  });
  document.title = window.gameI18n?.locale === "fr"
    ? `Fin 3 · ${localizedWish}`
    : `结局3 · ${wish}`;
}

window.gameI18n?.ready.then(renderEnding);
};

// ---- special-thanks.js
VBLegacyScripts["special-thanks.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
(() => {
  const restartLink = document.querySelector("#specialThanksRestart");
  const summaryLink = document.querySelector("#specialThanksSummary");
  if (!restartLink) return;

  let hasReachedTrueEnding = false;
  try {
    hasReachedTrueEnding = window.localStorage.getItem("zhetang6_true_ending_reached_v1") === "true";
  } catch {
    // 无法读取存档时回到监控主页，避免提前进入逆转仪式。
  }

  if (hasReachedTrueEnding) {
    restartLink.href = "23-true-ending.html";
    restartLink.textContent = "重新做出一次选择";
    if (summaryLink) summaryLink.hidden = false;
    return;
  }

  restartLink.href = "admin-surveillance-console.html";
  restartLink.textContent = "尝试发掘更多";
  if (summaryLink) summaryLink.hidden = true;
})();
};

// ---- linyuan-afterstory.js
VBLegacyScripts["linyuan-afterstory.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const storyText = document.querySelector("#afterstoryText");
const options = document.querySelector("#afterstoryOptions");
const hint = document.querySelector("#afterstoryHint");

const intro = [
  "你找回了自己的记忆，\n但还是有一些东西想不明白，\n你决定去问一下林媛。",
  "你凭借备忘录，找到了林媛家的地址。",
  "她打开了房门。",
  "熟悉的面孔出现了。",
  "空气变得温暖了起来。",
  "她似乎没有什么变化，还是和记忆里一样年轻，\n一样温柔，\n一样……甜蜜。",
  "林媛：谢谢你，肖青，还是应该叫你肖云？",
  "林媛：不管怎么说，你有什么问题要问我么，还是说，你只是想我了？"
];

const memoryAnswer = [
  "林媛：哈哈，我也不知道呢。",
  "林媛：我记得当年我被献祭的时候，冥冥之中感觉自己能够许下一个愿望。",
  "林媛: 我便希望我爱的人能够永远记住我存在的痕迹。",
  "林媛：话说回来，我明天约好了和许知夏一起出去玩，你要跟我们两个一起么？"
];

const sacrificeAnswer = [
  "林媛：当我被献祭之后，我感受到自己的灵魂被什么东西所感染。\n一种安详的躁动。",
  "林媛：我记不大清自己的状态，但是自己当时仿佛被一种粘膜所包裹。倘若自己让心灵与粘膜融为一体，便能够感受到世间万物的状态和变化。",
  "林媛：大概就是这个样子。",
  "林媛: 一种飘渺的幽灵状态吧。",
  "林媛：或许班长他们现在是这个样子？",
  "林媛：我希望他们在那里找到属于自己的位置。"
];

const rescueAnswer = [
  "林媛：嗯，我知道。",
  "林媛：我能感受得到，当我被囚禁在那一片虚无之中时，我能感受到一抹微弱的光。",
  "思考。",
  "犹豫。",
  "闪烁。",
  "充满希望。",
  "林媛：谢谢你。"
];

const youthAnswer = [
  "林媛：嗯，我也不知道为什么，在我被他们献祭了之后，灵魂便被囚禁，而灵魂的栖身之所则消失在了无穷之中。",
  "林媛：你的愿望是把我带回来。",
  "林媛：我便回来了，和离开时一样。"
];

const futureAnswer = [
  "林媛：现在啊。",
  "林媛：我现在继续过好我的生活。",
  "林媛：许知夏那天找我，说要把班长他们的钱财和资产全部给我，我拒绝了。",
  "林媛：毕竟，我知道那些东西不属于我。",
  "林媛：如果真的属于我，总有一天，它们会回到我的手里。"
];

const apologyAnswer = [
  "林媛：这不是你的错。",
  "林媛：你在当时做出了，你自己所能做到的，最好的选择。",
  "林媛：去除掉记忆，回到过去，你还是会做出同样的选择。",
  "林媛：我不怪你。",
  "林媛：我希望你能够好好的活下去。"
];

let typingTimer = 0;
let autoAdvanceTimer = 0;
let typing = false;
let fullText = "";
let nextAction = null;
let autoAdvanceDelay = null;

function finishTyping() {
  window.clearInterval(typingTimer);
  storyText.textContent = fullText;
  typing = false;
  if (autoAdvanceDelay !== null && nextAction) {
    const action = nextAction;
    const delay = autoAdvanceDelay;
    nextAction = null;
    autoAdvanceDelay = null;
    window.clearTimeout(autoAdvanceTimer);
    autoAdvanceTimer = window.setTimeout(action, delay);
  }
}

function typeLine(text, after, automaticDelay = null) {
  text = window.endingI18n?.translate(text) || text;
  window.clearInterval(typingTimer);
  window.clearTimeout(autoAdvanceTimer);
  fullText = text;
  nextAction = after;
  autoAdvanceDelay = automaticDelay;
  storyText.textContent = "";
  options.hidden = true;
  hint.hidden = false;
  typing = true;
  let index = 0;
  typingTimer = window.setInterval(() => {
    storyText.textContent = text.slice(0, ++index);
    if (index >= text.length) finishTyping();
  }, 45);
}

function playSequence(lines, after) {
  let index = 0;
  const advance = () => index < lines.length ? typeLine(lines[index++], advance) : after();
  advance();
}

function showChoices(prompt, choices) {
  typeLine(prompt, null);
  finishTyping();
  hint.hidden = true;
  options.innerHTML = "";
  choices.forEach(({ label, action, className = "" }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = window.endingI18n?.translate(label) || label;
    button.className = className;
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      action();
    });
    options.appendChild(button);
  });
  options.hidden = false;
}

function showQuestionMenu() {
  showChoices("你想问林媛什么？", [
    { label: "你看起来，好年轻，和10年前一摸一样", action: () => playSequence(youthAnswer, showQuestionMenu) },
    { label: "你现在想要做什么", action: askAboutFuture },
    { label: "信息委员，许知夏，为什么她还记得你", action: askAboutMemory },
    { label: "班长他们，真的被永远的献祭了么", action: () => playSequence(sacrificeAnswer, showQuestionMenu) },
    { label: "嗯，我想你了", action: askForDate },
    { label: "是我把你救出来的", action: () => playSequence(rescueAnswer, showQuestionMenu) },
    { label: "对不起，这一切都是我的错", action: apologizeToLinyuan },
    { label: "我没有别的问题了", action: finishAfterstory, className: "choice-back" }
  ]);
}

function askAboutFuture() {
  playSequence(futureAnswer, () => showChoices("", [
    {
      label: "可以给我么",
      action: () => playSequence([
        "林媛：额。。。。。。",
        "林媛：去问问许知夏吧，既然你帮助了我，我相信她也会相信你。"
      ], showQuestionMenu)
    },
    {
      label: "我尊重你的选择",
      action: () => playSequence(["林媛：谢谢，我就知道你能理解我。"], showQuestionMenu)
    }
  ]));
}

function apologizeToLinyuan() {
  playSequence(apologyAnswer, () => showChoices("", [
    { label: "。。。", action: showQuestionMenu },
    { label: "。。。", action: showQuestionMenu }
  ]));
}

function askAboutMemory() {
  playSequence(memoryAnswer, () => showChoices("你要怎么回答？", [
    { label: "好呀好呀，我最喜欢当电灯泡了", action: () => playSequence(["林媛：好呀，那就说定了。"], showQuestionMenu) },
    { label: "算了，我有点事儿，先让你们叙叙旧吧", action: () => playSequence(["林媛：好吧，那下次再一起出去。"], showQuestionMenu) }
  ]));
}

function askForDate() {
  playSequence(["林媛：奥？"], () => showChoices("你想对她说什么？", [
    { label: "可以和我约会么", action: friendshipPromise },
    { label: "我们要做一辈子的好朋友", action: friendshipPromise }
  ]));
}

function friendshipPromise() {
  playSequence([
    "林媛：嘿嘿，你是我最好的朋友，我们要做一辈子好朋友。",
    "林媛：如果40岁我还没有结婚，我们就结婚吧。"
  ], showQuestionMenu);
}

function finishAfterstory() {
  playSequence(["林媛：好。"], () => {
    typeLine("林媛：以后想起什么，随时都可以来找我。", playEndingAnimation, 1200);
  });
}

function playEndingAnimation() {
  window.clearInterval(typingTimer);
  window.clearTimeout(autoAdvanceTimer);
  typing = false;
  nextAction = null;
  autoAdvanceDelay = null;
  options.hidden = true;
  hint.hidden = true;
  storyText.textContent = "";

  const ending = document.createElement("div");
  ending.className = "afterstory-ending-animation";
  try {
    if (localStorage.getItem("zhetang6_reduced_stimulation_v1") === "true") {
      ending.classList.add("is-safe");
    }
  } catch {
    // 本地存储不可用时保持普通结尾动画。
  }
  ending.setAttribute("aria-label", window.endingI18n?.translate("日后谈结束动画") || "日后谈结束动画");
  ending.innerHTML = `
    <p class="afterstory-ending-producer">${window.endingI18n?.translate("本2兔出品") || "本2兔出品"}</p>
    <p class="afterstory-ending-thanks">${window.endingI18n?.translate("感谢游玩") || "感谢游玩"}</p>
  `;
  document.body.appendChild(ending);
  document.body.classList.add("afterstory-ending-active");

  window.setTimeout(() => {
    window.location.assign(window.endingI18n?.localHref("41-special-thanks.html") || "41-special-thanks.html");
  }, 8400);
}

function advanceStory() {
  if (!options.hidden) return;
  if (typing) {
    finishTyping();
    return;
  }
  if (nextAction) {
    const action = nextAction;
    nextAction = null;
    action();
  }
}

document.addEventListener("click", advanceStory);
document.addEventListener("keydown", (event) => {
  if (["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
  event.preventDefault();
  advanceStory();
});

window.gameI18n?.ready.then(() => playSequence(intro, showQuestionMenu));
};

// ---- choice-summary.js
VBLegacyScripts["choice-summary.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const storyText = document.querySelector("#summaryText");
const options = document.querySelector("#summaryOptions");
const hint = document.querySelector("#summaryHint");
const jumpscare = document.querySelector("#summaryJumpscare");
const redScreen = document.querySelector("#summaryRedScreen");
const reducedStimulation = (() => {
  try { return localStorage.getItem("zhetang6_reduced_stimulation_v1") === "true"; }
  catch { return false; }
})();

const storageKeys = {
  guestbook: "zhetang6_guestbook_guest2094_v1",
  secondGuestbookAttempt: "zhetang6_guestbook_second_attempt_v1",
  searchedZhangYaqi: "zhetang6_searched_zhang_yaqi_v1",
  committee: "zhetang6_visited_heysir_committee_v1",
  rebellious: "zhetang6_choice_rebellious_v1",
  quickReaction: "zhetang6_choice_quick_reaction_v1"
};

function hasStoredValue(key) {
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function readStoredJson(key) {
  try {
    return JSON.parse(window.localStorage.getItem(key));
  } catch {
    return null;
  }
}

const guestbookEntry = readStoredJson(storageKeys.guestbook) || {};

const playerHistory = {
  leftMessage: hasStoredValue(storageKeys.guestbook),
  triedSecondMessage: hasStoredValue(storageKeys.secondGuestbookAttempt),
  searchedZhangYaqi: hasStoredValue(storageKeys.searchedZhangYaqi),
  foundCommittee: hasStoredValue(storageKeys.committee),
  rebellious: hasStoredValue(storageKeys.rebellious),
  quickReaction: hasStoredValue(storageKeys.quickReaction)
};

let typingTimer = 0;
let automaticTimer = 0;
let typing = false;
let fullText = "";
let nextAction = null;
let automaticDelay = null;
let summaryIndex = 0;
let pHoldTimer = 0;
let pHoldTriggered = false;
let forceNoAchievementMode = false;

function finishTyping() {
  window.clearInterval(typingTimer);
  storyText.textContent = fullText;
  typing = false;
  if (automaticDelay !== null && nextAction) {
    const action = nextAction;
    const delay = automaticDelay;
    nextAction = null;
    automaticDelay = null;
    window.clearTimeout(automaticTimer);
    automaticTimer = window.setTimeout(action, delay);
  }
}

function typeLine(text, after, autoDelay = null) {
  text = window.endingI18n?.translate(text) || text;
  window.clearInterval(typingTimer);
  window.clearTimeout(automaticTimer);
  storyText.classList.remove("summary-text-fade");
  fullText = text;
  nextAction = after;
  automaticDelay = autoDelay;
  storyText.textContent = "";
  options.hidden = true;
  hint.hidden = false;
  typing = true;
  let index = 0;
  typingTimer = window.setInterval(() => {
    storyText.textContent = text.slice(0, ++index);
    if (index >= text.length) finishTyping();
  }, 45);
}

function playSequence(lines, after) {
  let index = 0;
  const advance = () => index < lines.length ? typeLine(lines[index++], advance) : after();
  advance();
}

function showChoices(prompt, choices) {
  typeLine(prompt, null);
  finishTyping();
  hint.hidden = true;
  options.replaceChildren();
  choices.forEach(({ label, action, className = "" }) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = window.endingI18n?.translate(label) || label;
    button.className = className;
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      action();
    });
    options.appendChild(button);
  });
  options.hidden = false;
}

const summaries = [];
if (playerHistory.leftMessage) summaries.push(showGuestbookSummary);
if (playerHistory.searchedZhangYaqi) summaries.push(showZhangYaqiSummary);
if (playerHistory.foundCommittee) summaries.push(showCommitteeSummary);
if (playerHistory.rebellious) summaries.push(showRebelliousSummary);

function nextSummary() {
  if (summaryIndex < summaries.length) {
    summaries[summaryIndex++]();
    return;
  }
  showFinalWords();
}

function startSummary() {
  playSequence([
    "游戏结束了，但是你还没有满足",
    "没有关系",
    "这里，",
    "记录了你的几个奇奇怪怪的行为"
  ], () => {
    if (forceNoAchievementMode || summaries.length === 0) {
      showNoAchievementSummary();
      return;
    }
    nextSummary();
  });
}

function showNoAchievementSummary() {
  playSequence([
    "遗憾的是，你似乎并没有在游戏里做出任何出格的举动",
    "但这并不代表你没有优点",
    "正相反",
    "你是一个追求效率的人",
    "一个简单的人",
    "一个直接的人",
    "一个纯粹的人",
    "这很好",
    "希望你能够保持自己的优势，快速的解决从今往后的难题和困境",
    "又或者，你的浏览器清空了自己的缓存，导致我检测不到你的行为历史了",
    "如果是这种情况下的话，属实是很可惜",
    "毕竟，是记忆造就了我们",
    "但是要接受遗忘",
    "接受自然"
  ], showFinalWords);
}

function showGuestbookSummary() {
  const nickname = String(guestbookEntry.nickname || "匿名").trim() || "匿名";
  const message = String(guestbookEntry.message || "（留言内容已无法读取）").trim() || "（空白留言）";
  playSequence([
    "你在留言面板留下了你的痕迹。",
    `你写道：\n“${message}”`,
    "为什么要这么做",
    "你难道觉得自己很有创意么，"
  ], () => {
    if (playerHistory.triedSecondMessage) {
      showSecondGuestbookAttempt(nickname);
      return;
    }
    showChoices("", [
    {
      label: "我喜欢留下痕迹",
      action: () => playSequence([
        "希望你能继续努力，通过自己的方式在这个世界留下自己的痕迹。"
      ], nextSummary)
    },
    {
      label: "我随便填的",
      action: () => playSequence([
        "好吧，最起码，你的好奇心很重。"
      ], nextSummary)
    }
    ]);
  });
}

function showSecondGuestbookAttempt(nickname) {
  playSequence([
    "不仅如此",
    "你在污染了游戏的留言板以后，竟然还想发送第二次留言？",
    "那么",
    "恭喜你",
    "自大狂",
    "你成功的让我意识到了人性的贪婪",
    "不如我把游戏的作者位子也让给你？"
  ], () => showChoices("", [
    { label: "求之不得", action: () => acceptGameAuthorship(nickname) },
    { label: "不好意思，我不是故意的", action: apologizeForSecondMessage }
  ]));
}

function acceptGameAuthorship(nickname) {
  playSequence([
    `好的，这里是${nickname}创作的游戏，游戏的名称叫做`
  ], () => typeLine(
    "论一个自大狂的自我修养",
    () => playSequence([
      "自信并不是什么坏事，",
      "但是过度的自信一定会引火上身"
    ], finishSecondGuestbookAttempt),
    2000
  ));
}

function apologizeForSecondMessage() {
  playSequence([
    "知错就好",
    "你自信，且自知，这是一件好事"
  ], finishSecondGuestbookAttempt);
}

function finishSecondGuestbookAttempt() {
  playSequence([
    "希望你能保持住自己的信念感，舍弃掉那份毫无意义的虚荣"
  ], () => showChoices("", [
    { label: "好的", action: nextSummary }
  ]));
}

function showZhangYaqiSummary() {
  playSequence([
    "你在学生名册里面，搜索了，资助了网站5毛钱的张雅琪",
    "讲真的，你为什么要搜索她的名字？",
    "她捐的那么少，你为什么要搜索她？",
    "你是在歧视穷人么，还是说你把这个学生名册所有带有备注的人都搜索了一遍？",
    "总之",
    "你的脑洞很大",
    "又或者你没有脑子"
  ], () => showChoices("", [
    { label: "啊吧啊吧？", action: answerZhangYaqiNonsense },
    { label: "这不是作者有病？你反过来说我？", action: answerZhangYaqiAuthor }
  ]));
}

function answerZhangYaqiNonsense() {
  playSequence([
    "你开始胡言乱语",
    "自己的嘴角不争气的流出了口水",
    "哎，你是幸运的",
    "希望你能够自知，保持住自己的幸运"
  ], nextSummary);
}

function answerZhangYaqiAuthor() {
  playSequence([
    "作者固然有病",
    "但你和作者依然达成了和谐的共鸣",
    "恭喜你，成功的解锁了本2兔的私人联系方式"
  ], () => showChoices("", [
    { label: "我不要", action: denyPrivateContact },
    { label: "欣然接受", action: denyPrivateContact }
  ]));
}

function denyPrivateContact() {
  playSequence([
    "开玩笑的\n你根本没有和我达成共鸣"
  ], nextSummary);
}

function showCommitteeSummary() {
  playSequence([
    "你找到了赫伊希尔委员会的主页，这不仅仅是结束，而是开始。。。"
  ], () => showChoices("", [
    { label: "什么意思", action: explainCommitteeDiscovery },
    { label: "现在我应该干什么", action: explainCommitteeDiscovery }
  ]));
}

function explainCommitteeDiscovery() {
  playSequence([
    "你应该保持自己的耐心，保持自己敏锐的观察力。",
    "黑箱的世界仍在继续拓展，如果感兴趣，不妨关注本2兔的B站频道，获得更多的可能性。"
  ], () => showChoices("", [
    { label: "前往本2兔的B站主页", action: visitAuthorChannel }
  ]));
}

function visitAuthorChannel() {
  window.open("https://space.bilibili.com/224155770", "_blank", "noopener,noreferrer");
  playSequence([
    "真是个好孩子",
    "你的前途一片光明"
  ], nextSummary);
}

function showRebelliousSummary() {
  const lines = ["你在游戏尚未开始之前，就已经自寻死路。"];
  if (playerHistory.quickReaction) lines.push("竟然还尿裤子了。");
  lines.push(
    "希望你能够遵纪守法，将叛逆的种子埋藏在心底，",
    "让它开花结果，",
    "让它找到异类的价值",
    "或者远离人世，不要祸害他人的心情"
  );

  playSequence(lines, () => showChoices("", [
    { label: "朝着漆黑的背景吐口水", action: punishRebellion },
    { label: "好的老师，我会尽力的", action: nextSummary }
  ]));
}

function punishRebellion() {
  playSequence([
    "真是愚蠢啊",
    "有着叛逆的精神，却如此的愚昧，",
    "你胆敢在我的世界里面叫嚣"
  ], () => typeLine(
    "[只见那令人心安的声音逐渐离去，步伐中带着一丝的心碎]",
    fadeDirectionBeforeScare,
    1100
  ));
}

function fadeDirectionBeforeScare() {
  hint.hidden = true;
  storyText.classList.add("summary-text-fade");
  window.setTimeout(() => {
    storyText.textContent = "";
    window.setTimeout(() => triggerJumpscare(false, afterRebellionScare), 3000);
  }, 900);
}

function triggerJumpscare(keepRed, after) {
  options.hidden = true;
  hint.hidden = true;
  storyText.textContent = "";
  jumpscare.hidden = false;
  jumpscare.classList.remove("is-rushing");
  redScreen.classList.remove("is-visible", "to-black", "is-final");

  if (reducedStimulation) {
    jumpscare.classList.add("is-safe");
    window.setTimeout(() => {
      jumpscare.hidden = true;
      jumpscare.classList.remove("is-safe");
      if (!keepRed) after?.();
    }, 2000);
    return;
  }

  void jumpscare.offsetWidth;
  jumpscare.classList.add("is-rushing");

  window.setTimeout(() => redScreen.classList.add("is-visible"), 720);
  window.setTimeout(() => {
    jumpscare.hidden = true;
    jumpscare.classList.remove("is-rushing");
  }, 1050);

  if (keepRed) {
    window.setTimeout(() => redScreen.classList.add("is-final"), 1150);
    return;
  }

  window.setTimeout(() => redScreen.classList.add("to-black"), 1450);
  window.setTimeout(() => {
    redScreen.classList.remove("is-visible", "to-black");
    after();
  }, 2700);
}

function afterRebellionScare() {
  playSequence([
    "傻福",
    "你可真是个大傻福",
    "现在知道我的厉害了么",
    "顺带一提，刚刚的中括号也是我"
  ], () => showChoices("", [
    { label: "好的，我听懂了，还有别的事情要跟我说么", action: nextSummary }
  ]));
}

function showFinalWords() {
  playSequence([
    "这",
    "便是结尾",
    "即使已经表达过我的感激之情，但是",
    "在这万千世界中，能够陪伴我，陪伴其他人，走到这个游戏真正意义上的最后一刻",
    "希望你保持这颗，乐于探索的心",
    "谢谢你"
  ], () => showChoices("", [
    { label: "朝着自己的屏幕亲吻", action: () => triggerJumpscare(true) },
    { label: "退出游戏，思考人生", action: closeGame }
  ]));
}

function closeGame() {
  window.close();
  window.setTimeout(() => window.location.replace("about:blank"), 180);
}

function advanceStory() {
  if (!options.hidden) return;
  if (typing) {
    finishTyping();
    return;
  }
  if (nextAction) {
    const action = nextAction;
    nextAction = null;
    action();
  }
}

function activateNoAchievementTestMode() {
  if (pHoldTriggered) return;
  pHoldTriggered = true;
  forceNoAchievementMode = true;
  summaryIndex = 0;
  window.clearInterval(typingTimer);
  window.clearTimeout(automaticTimer);
  typing = false;
  nextAction = null;
  automaticDelay = null;
  options.hidden = true;
  hint.hidden = true;
  storyText.textContent = "";
  storyText.classList.remove("summary-text-fade");
  jumpscare.hidden = true;
  jumpscare.classList.remove("is-rushing");
  redScreen.classList.remove("is-visible", "to-black", "is-final");
  startSummary();
}

document.addEventListener("click", advanceStory);
document.addEventListener("keydown", (event) => {
  if (["Shift", "Control", "Alt", "Meta"].includes(event.key)) return;
  if (event.key.toLowerCase() === "p") {
    event.preventDefault();
    if (!pHoldTimer && !pHoldTriggered) {
      pHoldTimer = window.setTimeout(() => {
        pHoldTimer = 0;
        activateNoAchievementTestMode();
      }, 3000);
    }
    return;
  }
  event.preventDefault();
  advanceStory();
});
document.addEventListener("keyup", (event) => {
  if (event.key.toLowerCase() !== "p") return;
  window.clearTimeout(pHoldTimer);
  pHoldTimer = 0;
  pHoldTriggered = false;
});

window.gameI18n?.ready.then(startSummary);
};

// ---- admin-dashboard.js
VBLegacyScripts["admin-dashboard.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const fileLinks = document.querySelectorAll(".role-file-list a");
const exitLinks = document.querySelectorAll(".role-admin-exit");
const loadingOverlay = document.createElement("div");
const logoutOverlay = document.createElement("div");
const unlockStorageKeys = {
  hash: "hash-tool-unlocked",
  "soul-return": "soul-return-unlocked",
  "sports-familiar-self": "sports-familiar-self-unlocked",
  "art-soul-return-ritual": "art-soul-return-ritual-unlocked"
};
const storyLockRequirements = {
  "sports-familiar-self": "需要首先阅读“病例”，才能解锁“熟悉的字迹”。",
  "art-soul-return-ritual": "需要首先阅读“美术委员日记”，才能解锁“奥摩耶他返魂仪式详解”。"
};

function dashboardText(key, fallback) {
  return window.gameI18n?.t(key, fallback) || fallback;
}

function isPermanentlyUnlocked(storageKey) {
  try {
    return window.localStorage.getItem(storageKey) === "true";
  } catch (error) {
    return false;
  }
}

function updateFileLockStatuses() {
  document.querySelectorAll("[data-lock-status]").forEach((status) => {
    const storageKey = unlockStorageKeys[status.dataset.lockStatus];
    const unlocked = storageKey && isPermanentlyUnlocked(storageKey);
    status.textContent = unlocked
      ? dashboardText("main1420.unlocked", "已解锁")
      : dashboardText("main1420.locked", "已上锁");
    status.classList.toggle("is-unlocked", Boolean(unlocked));
  });
}

updateFileLockStatuses();

loadingOverlay.className = "role-file-loading-overlay";
loadingOverlay.hidden = true;
loadingOverlay.innerHTML = `
  <div class="role-file-loading-box" role="status" aria-live="polite">
    <div class="role-file-loading-ring" id="roleFileLoadingRing"></div>
    <p id="roleFileLoadingText">正在读取文件...</p>
  </div>
  <form class="role-file-interrupt-dialog" id="roleFileInterruptDialog" autocomplete="off" hidden>
    <div class="role-file-interrupt-header">
      <strong>读取故障</strong>
      <button class="role-file-interrupt-close" id="roleFileInterruptClose" type="button" aria-label="退出读取故障" data-i18n-aria-label="main1420.exitFailureLabel">退出</button>
    </div>
    <p>该网站已经被<span class="encrypted-redaction" aria-label="加密内容" data-i18n-aria-label="main1420.encryptedLabel">██████</span>加密，请输入密匙进入。</p>
    <label for="roleFileSecret">密匙</label>
    <input id="roleFileSecret" type="password" autocomplete="off" required>
    <button type="submit">继续读取</button>
    <output id="roleFileSecretMessage" aria-live="polite"></output>
  </form>
  <div class="role-file-interrupt-dialog role-story-lock-dialog" id="roleStoryLockDialog" role="dialog" aria-modal="true" aria-labelledby="roleStoryLockTitle" hidden>
    <div class="role-file-interrupt-header">
      <strong id="roleStoryLockTitle">访问受限</strong>
      <button class="role-file-interrupt-close" id="roleStoryLockClose" type="button" aria-label="关闭访问受限提示" data-i18n-aria-label="main1420.closeRestrictedLabel">退出</button>
    </div>
    <p id="roleStoryLockMessage"></p>
    <button id="roleStoryLockReturn" type="button">返回文件列表</button>
  </div>
`;

logoutOverlay.className = "role-logout-loading-overlay";
logoutOverlay.hidden = true;
logoutOverlay.innerHTML = `
  <div class="role-logout-loading-box" role="status" aria-live="polite">
    <p>正在退出登录...</p>
    <div class="role-logout-loading-track">
      <span id="roleLogoutLoadingBar"></span>
    </div>
  </div>
`;

document.body.appendChild(loadingOverlay);
document.body.appendChild(logoutOverlay);

const loadingRing = document.querySelector("#roleFileLoadingRing");
const loadingText = document.querySelector("#roleFileLoadingText");
const interruptDialog = document.querySelector("#roleFileInterruptDialog");
const interruptClose = document.querySelector("#roleFileInterruptClose");
const secretInput = document.querySelector("#roleFileSecret");
const secretMessage = document.querySelector("#roleFileSecretMessage");
const storyLockDialog = document.querySelector("#roleStoryLockDialog");
const storyLockClose = document.querySelector("#roleStoryLockClose");
const storyLockReturn = document.querySelector("#roleStoryLockReturn");
const storyLockMessage = document.querySelector("#roleStoryLockMessage");
const logoutLoadingBar = document.querySelector("#roleLogoutLoadingBar");
let loadingStarted = false;
let logoutStarted = false;

function closeFileOverlay() {
  interruptDialog.hidden = true;
  storyLockDialog.hidden = true;
  loadingOverlay.hidden = true;
  loadingStarted = false;
  secretInput.value = "";
  secretMessage.textContent = "";
  loadingText.textContent = dashboardText("main1420.reading", "正在读取文件...");
  loadingRing.style.setProperty("--file-progress", "0deg");
}

interruptClose.addEventListener("click", closeFileOverlay);
storyLockClose.addEventListener("click", closeFileOverlay);
storyLockReturn.addEventListener("click", closeFileOverlay);

fileLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    const storyLockId = link.dataset.storyLock;
    const storyStorageKey = unlockStorageKeys[storyLockId];
    const storyFileLocked = Boolean(storyLockId && !isPermanentlyUnlocked(storyStorageKey));

    if ((event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) && !storyFileLocked) {
      return;
    }

    event.preventDefault();

    if (loadingStarted) {
      return;
    }

    loadingStarted = true;
    loadingOverlay.hidden = false;

    if (storyFileLocked) {
      loadingRing.style.setProperty("--file-progress", "180deg");
      loadingText.textContent = dashboardText("main1420.insufficient", "文件读取权限不足");
      const requirementKey = storyLockId === "sports-familiar-self"
        ? "main1420.sportsRequirement"
        : "main1420.artRequirement";
      storyLockMessage.textContent = dashboardText(requirementKey, storyLockRequirements[storyLockId]);
      storyLockDialog.hidden = false;
      storyLockClose.focus();
      return;
    }

    const href = link.href;
    const isSoulReturnLog = new URL(href).pathname.endsWith("/password_is_shxao.html");
    const soulReturnUnlocked = isPermanentlyUnlocked(unlockStorageKeys["soul-return"]);
    const duration = 1500;
    const startedAt = performance.now();

    function updateProgress(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      loadingRing.style.setProperty("--file-progress", `${progress * 360}deg`);

      if (isSoulReturnLog && !soulReturnUnlocked && progress >= 0.5) {
        loadingRing.style.setProperty("--file-progress", "180deg");
        loadingText.textContent = dashboardText("main1420.halfFailure", "读取在 50% 处发生故障");
        interruptDialog.hidden = false;
        secretInput.focus();

        interruptDialog.onsubmit = (submitEvent) => {
          submitEvent.preventDefault();
          if (!["pieux", "pleux"].includes(secretInput.value)) {
            secretMessage.textContent = dashboardText("main1420.badKey", "密匙错误");
            secretInput.value = "";
            secretInput.focus();
            return;
          }

          window.localStorage.setItem(unlockStorageKeys["soul-return"], "true");
          updateFileLockStatuses();
          interruptDialog.hidden = true;
          loadingText.textContent = dashboardText("main1420.goodKey", "密匙正确，继续读取文件...");
          const resumedAt = performance.now();

          function resumeProgress(resumeNow) {
            const resumed = Math.min((resumeNow - resumedAt) / (duration / 2), 1);
            const resumedProgress = 0.5 + resumed * 0.5;
            loadingRing.style.setProperty("--file-progress", `${resumedProgress * 360}deg`);
            if (resumed < 1) {
              window.requestAnimationFrame(resumeProgress);
              return;
            }
            window.location.assign(href);
          }

          window.requestAnimationFrame(resumeProgress);
        };
        return;
      }

      if (progress < 1) {
        window.requestAnimationFrame(updateProgress);
        return;
      }

      window.location.assign(href);
    }

    window.requestAnimationFrame(updateProgress);
  });
});

window.addEventListener("pageshow", updateFileLockStatuses);
window.addEventListener("storage", updateFileLockStatuses);

exitLinks.forEach((link) => {
  link.addEventListener("click", (event) => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) {
      return;
    }

    event.preventDefault();

    if (logoutStarted) {
      return;
    }

    logoutStarted = true;
    logoutOverlay.hidden = false;
    logoutLoadingBar.style.width = "0%";

    const href = link.href;
    const duration = 520;
    const startedAt = performance.now();

    function updateProgress(now) {
      const progress = Math.min((now - startedAt) / duration, 1);
      logoutLoadingBar.style.width = `${Math.max(8, progress * 100)}%`;

      if (progress < 1) {
        window.requestAnimationFrame(updateProgress);
        return;
      }

      sessionStorage.removeItem("zt6AdminAccount");
      sessionStorage.removeItem("zt6AdminDisplayName");
      window.location.assign(href);
    }

    window.requestAnimationFrame(updateProgress);
  });
});
};

// ---- admin-file-view.js
VBLegacyScripts["admin-file-view.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const dashboardRoles = {
  monitor: {
    title: "班长后台",
    theme: "dark",
    dashboard: "admin-monitor-dashboard.html",
    files: ["monitor-diary", "monitor-chat", "absence-correction", "monitor-memo"]
  },
  art: {
    title: "美术委员后台",
    theme: "dark",
    dashboard: "admin-art-dashboard.html",
    files: ["art-diary", "shadow-exchange-ritual", "soul-return-ritual"]
  },
  sports: {
    title: "体育委员后台",
    theme: "dark",
    dashboard: "admin-sports-dashboard.html",
    files: ["hospital-report", "sports-info-removal", "sports-familiar-self"]
  },
  info: {
    title: "信息委员后台",
    theme: "dark",
    dashboard: "admin-info-dashboard.html",
    files: ["info-diary-02"]
  }
};

const fileRecords = {
  "monitor-diary": {
    title: "班长日记",
    html: `
      <article class="role-diary-paper">
        <p><strong>仪式是真的</strong>。</p>
        <p>林媛消失了，真他妈邪门，好消息是，我能感觉到我的<strong>愿望</strong>被实现了，其他人也有同样的感觉，即便我们都没有说出口，但是似乎愿望本身并不需要已语言的形式表达</p>
        <p>许知夏还在那里装的跟真事儿似的，要是把她一块儿献祭了就好了。她的那点小心思我还不知道，她那个哈希加密程序从创建账号的时候就已经留在我的后台里了。只要她有小动作，我就让方砚把她宰喽。<strong>已经死了1个人了，再死一个也无所谓了。</strong></p>
        <p>我给这个哈希加密器上了锁，这样我就能确保只有我能够偷偷访问信息委员的后台了。密码我老是忘记，还是应该写在这里才好。</p>
        <p class="diary-red-fragment">但是林媛是谁</p>
        <div class="diary-copy-cipher">
          <p class="diary-red-fragment diary-cipher-noise">林媛是谁林媛是谁林媛是谁<span class="cipher-scrap scrap-flower">窗下的花朵</span>林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁</p>
          <p class="diary-red-fragment diary-cipher-noise">林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁<span class="cipher-scrap scrap-star">教室里的星星</span>林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁</p>
          <p class="diary-red-fragment diary-cipher-noise">林媛是谁<span class="cipher-scrap scrap-life">逝去的生命</span>林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁<span class="cipher-scrap scrap-tyrant">冷血的暴君</span>林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁林媛是谁</p>
          <span class="cipher-count-clue" aria-label="有几个" data-i18n-aria-label="main0616.countLabel"><span class="cipher-count-have">有</span><span class="cipher-count-how">几</span><span class="cipher-count-many">个</span></span>
        </div>
      </article>
    `
  },
  "monitor-memo": {
    title: "便签",
    html: `
      <article class="role-diary-paper">
        <figure class="memo-note-photo">
          <img src="assets/monitor-memo-note.webp" alt="一张写着‘密匙在梁致远的卧室墙上’的手写便签">
        </figure>
      </article>
    `
  },
  "monitor-chat": {
    title: "信息委员聊天记录",
    html: `
      <figure class="chat-screenshot" aria-label="班长与信息委员的聊天记录" data-i18n-aria-label="main0616.chatLabel">
        <figcaption>恢复文件：monitor_info_chat_20201026.log</figcaption>
        <div class="chat-window">
          <div class="chat-titlebar">
            <span>后台私信 / 已恢复片段</span>
          </div>
          <div class="chat-message chat-right">
            <strong>许知夏<span class="chat-user-id">quietarchive</span></strong>
            <p>班长，为什么我没有关于林媛的记忆了</p>
          </div>
          <div class="chat-message chat-left">
            <strong>梁致远<span class="chat-user-id">admin-07</span></strong>
            <p>林媛是谁？</p>
          </div>
          <div class="chat-message chat-right">
            <strong>许知夏<span class="chat-user-id">quietarchive</span></strong>
            <p>我知道是你搞的鬼</p>
          </div>
          <div class="chat-message chat-right">
            <strong>许知夏<span class="chat-user-id">quietarchive</span></strong>
            <p>我说话啊</p>
          </div>
          <div class="chat-message chat-right">
            <strong>许知夏<span class="chat-user-id">quietarchive</span></strong>
            <p>别逼我去找你</p>
          </div>
        </div>
      </figure>
    `
  },
  "absence-correction": {
    title: "缺席名单修正",
    html: `
      <dl class="role-file-change-list">
        <dt>修改日期</dt>
        <dd>2016-07-09 23:06</dd>
        <dt>修改账号</dt>
        <dd>admin-07</dd>
        <dt>修改内容</dt>
        <dd>已成功从学生名单中移除：林媛</dd>
      </dl>
    `
  },
  "soul-return-ritual": {
    title: "奥摩耶他返魂仪式详解",
    html: `
      <article class="role-ritual-document" data-ritual-completion>
        <h2>奥摩耶他返魂仪式</h2>
        <div class="ritual-committee-watermark" aria-hidden="true">
          <svg viewBox="0 0 300 300" role="img">
            <defs><path id="returnWatermarkPath" d="M 34,150 A 116,116 0 1,1 266,150 A 116,116 0 1,1 34,150"></path></defs>
            <circle class="watermark-ring-outer" cx="150" cy="150" r="132"></circle>
            <circle class="watermark-ring-inner" cx="150" cy="150" r="103"></circle>
            <text class="watermark-ring-text"><textPath href="#returnWatermarkPath" startOffset="8%">由赫伊希尔委员会修正　·　由赫伊希尔委员会修正　·　</textPath></text>
            <path class="watermark-eye" d="M65 151 Q150 78 235 151 Q150 224 65 151Z"></path>
            <circle class="watermark-iris" cx="150" cy="151" r="42"></circle>
            <circle class="watermark-pupil" cx="150" cy="151" r="18"></circle>
            <circle class="watermark-glint" cx="137" cy="137" r="7"></circle>
          </svg>
        </div>
        <p class="ritual-document-preface">本仪式为奥摩耶他降魂仪式之反转仪式，用于取回先前被献祭者的灵魂。返魂并非撤销代价，而是以新的祭品完成等价交换。执行者必须完整知晓原仪式的参与名单，并在开始前阅读全部条目。</p>
        <section>
          <h3>时间</h3>
          <p><strong>原仪式完成之日的周年夜，子时至丑时之间。</strong></p>
          <p>太阳必须完全缺席，月光不得直接照入仪式场所。返魂须在第一声钟响后开始，并在最后一支蜡烛燃尽前完成；错过时限者应等待下一次周年夜。</p>
        </section>
        <section>
          <h3>地点</h3>
          <p>返魂必须在<strong>最初献祭发生之处</strong>进行。符咒中心应与原被献祭者最后停留的位置重合，门窗全部关闭，现场不得有未参与原仪式者旁观。</p>
          <p>若原地点已经损毁、改建或无法辨认，不得以相似地点代替。错误的地点只会唤回不属于被献祭者的东西。</p>
        </section>
        <section>
          <h3>准备与代价</h3>
          <p><strong>一、原仪式全部参与者的灵魂。</strong></p>
          <p><strong>二、原被献祭者遗留之物一件。</strong></p>
          <p><strong>三、倒置的奥摩耶他符咒一份。</strong></p>
          <p>全部参与者的灵魂将被同时献出，以此换回被献祭者完整的灵魂。无论参与者在原仪式中获得了什么、是否仍记得仪式、是否自愿返还，均不影响代价的收取。</p>
        </section>
        <section>
          <h3>特例：被神明抛弃者</h3>
          <p>原仪式中<strong>未被神明接受、愿望未被实现之人，不属于仪式参与者</strong>。此人已被神明遗忘，其灵魂不在返魂所需的祭品之列。</p>
          <p>执行返魂时，无须也不得献出被抛弃者的灵魂。将其强行写入名单可能使返还的灵魂出现缺损。</p>
        </section>
        <section>
          <h3>仪式步骤</h3>
          <p>将遗留之物置于倒置符咒正中，依原仪式站位写下全部有效参与者的姓名。施法者最后进入符咒，在钟声停止前依次抹去姓名，使其灵魂归入中心祭品。</p>
          <p>当全部姓名消失后，施法者应呼唤被献祭者的姓名三次。不得回答符咒外传来的声音，也不得在被献祭者睁眼前离开原位。</p>
        </section>
        <section>
          <h3>结果与施法者的愿望</h3>
          <p>交换完成后，被献祭者的灵魂将被带回，并重新归于其原本的身体。若身体已不复存在，灵魂会选择与其联系最深的可容之物。</p>
          <p>作为完成返魂的见证者，<strong>施法者可在被献祭者复活的同时实现一个愿望</strong>。愿望不需要说出口；奥摩耶他读取的仍是施法者灵魂最深处的欲望。</p>
          <p>愿望一经读取，不可撤回。返魂完成后，所有作为代价献出的灵魂亦不可再次取回。</p>
        </section>
        <a class="ritual-reversal-button" href="23-true-ending.html">做好准备，进行逆转仪式</a>
      </article>
    `
  },
  "shadow-exchange-ritual": {
    title: "奥摩耶他降魂仪式详解",
    html: `
      <article class="role-ritual-document">
        <h2>奥摩耶他降魂仪式</h2>
        <div class="ritual-committee-watermark" aria-hidden="true">
          <svg viewBox="0 0 300 300" role="img">
            <defs>
              <path id="committeeWatermarkPath" d="M 34,150 A 116,116 0 1,1 266,150 A 116,116 0 1,1 34,150"></path>
            </defs>
            <circle class="watermark-ring-outer" cx="150" cy="150" r="132"></circle>
            <circle class="watermark-ring-inner" cx="150" cy="150" r="103"></circle>
            <text class="watermark-ring-text">
              <textPath href="#committeeWatermarkPath" startOffset="8%">由赫伊希尔委员会修正　·　由赫伊希尔委员会修正　·　</textPath>
            </text>
            <path class="watermark-eye" d="M65 151 Q150 78 235 151 Q150 224 65 151Z"></path>
            <circle class="watermark-iris" cx="150" cy="151" r="42"></circle>
            <circle class="watermark-pupil" cx="150" cy="151" r="18"></circle>
            <circle class="watermark-glint" cx="137" cy="137" r="7"></circle>
          </svg>
        </div>
        <p class="ritual-document-preface">本仪式用于向奥摩耶他呈交灵魂，并使全部仪式参与者取得陈述欲望的权利。仪式一经开始，不得任意中止、转移或更换被献祭者。执行前请完整阅读下列条目。</p>
        <section>
          <h3>时间</h3>
          <p><strong>太阳缺席之时。</strong></p>
          <p>仪式不得在太阳仍可被目视、或其余晖尚未完全消退时进行。满月必须自仪式开始直至结束持续见证全部过程。</p>
        </section>
        <section>
          <h3>地点</h3>
          <p>仪式地点必须处于<strong>海平面以上七百五十米</strong>的高度，并能够接受满月的完整照射。仪式场所应有飞蛾停留，以其作为边界与灵魂之间的守护者。</p>
          <p>若仪式高度低于海平面以上七百五十米，可能引发海的愤怒。为了消解浪潮的不安情绪，请参考<strong>《托尔法典》第七十五页</strong>所载安抚与补救条目。</p>
        </section>
        <section>
          <h3>准备工作</h3>
          <p><strong>一、被献祭者的灵魂，一份。</strong></p>
          <p><strong>二、奥摩耶他符咒，一份。</strong></p>
          <p>符咒必须在仪式开始前完整铺设，不得存在缺口、重描或被外物遮挡的部分。被献祭者及其灵魂应被视为同一份祭品，不得拆分计数。</p>
        </section>
        <section>
          <h3>仪式步骤与限制</h3>
          <p>被献祭者必须处于奥摩耶他符咒的正中间。施法期间，被献祭者的身体与灵魂均不得离开符咒边界；任何形式的拖拽、移动、替换或自行离开，均视为仪式异常。</p>
          <p>确认满月仍在见证、飞蛾仍在守护且符咒边界完整后，方可开始施法。施法者应维持仪式，直至全部参与者的欲望被确认接纳。</p>
          <p>若仪式期间出现符咒破损、飞蛾离去、月光中断、祭品越界或其他无法解释的情况，请立即参考<strong>《托尔法典》第七十五页</strong>，不得依照个人判断擅自修正。</p>
        </section>
        <section>
          <h3>结果</h3>
          <p>参与仪式的所有人，包括被献祭者，均有权提出自己的欲望。此处所称欲望并非口头之语，也不以书写、手势或任何外在表达为必要条件；仪式所读取的，是隐藏在灵魂栖息之所的、最为深沉的愿望。</p>
          <p>仪式完成后，愿望将被自动实现，不论其内容为何，亦不因提出者的身份、立场或是否理解其后果而改变。</p>
          <p>若愿望未被实现，则说明提出者已经被众神遗忘。发生此情形时，请求助于图书管理员或所信任之人，并尽快进行净化仪式。净化仪式的准备与执行方法，请参考<strong>《托尔法典》第九十九页</strong>。</p>
        </section>
      </article>
    `
  },
  "art-profile": {
    title: "个人简介",
    html: `
      <figure class="role-file-photo">
        <img src="assets/lin-ruoxuan.webp" alt="林若萱公开资料照片">
        <figcaption>林若萱第六次举办个人画展</figcaption>
      </figure>
      <p>林若萱，出生于折棠市，中国青年艺术家。公开资料显示，她早年在折棠市第六中学就读，并曾担任班级美术委员，后以个人绘画创作进入公众视野。</p>
      <p>其作品常被评论为具有强烈的层次感与象征性，题材多与记忆、空间和人物关系有关。2019年7月9日发生工作室事故后，林若萱再无公开活动记录。</p>
      <p>公开访谈中，林若萱曾提到中学阶段对色彩和图案的兴趣较早形成。相关同学录资料也显示，她在班级活动中经常负责海报、装饰和活动素材。</p>
    `
  },
  "art-news": {
    title: "入院新闻",
    html: `
      <figure class="role-file-photo">
        <img src="assets/lin-ruoxuan-ambulance-cn-final.webp" alt="医护人员将林若萱送上救护车的现场照片">
        <figcaption>现场流出的照片显示，医护人员正将林若萱送上救护车。</figcaption>
      </figure>
      <p>青年画家林若萱在工作室突发意外，疑似因长期接触污染颜料导致中毒昏迷。目前林若萱仍在医院接受治疗。</p>
      <p>院方暂时没有给出准确答复。知情人士称，林若萱入院时情况已经非常严重，意识恢复可能性极低。相关颜料来源正在进一步调查中。</p>
    `
  },
  "ritual-note": {
    title: "仪式转存记录",
    html: `
      <p>这份内容来自黑箱同城的旧帖子，标题被管理员改成了<strong>奥窟耶他仪式</strong>。帖子说明声称，毕业前夜在空教室完成仪式，可以让在场者实现愿望。</p>
      <p>仪式要求提前准备咒语和符咒。转存文本里写得很清楚：<strong>仪式详解，解释需要提前准备好血染的符咒和咒语</strong>。美术委员林若萱后来提供了符咒，她说只是照着论坛图片临摹。</p>
      <p>帖子最危险的地方在“献祭”一词。梁致远以为献祭意味着把某个人从大家的生活里抹掉，却没人知道真正的意思是附身。</p>
      <p>页面末尾有一行损坏代码：<strong>符咒代码</strong>。它指向一个被删掉的画作页面，只有信息委员的备份里还留着副本。</p>
    `
  },
  "art-diary": {
    title: "美术委员日记",
    html: `
      <article class="role-diary-paper art-villain-diary">
        <p>最开始，我只是在黑箱论坛里找能让事业顺利一点的办法。没想到那篇帖子写的东西竟然是真的。</p>
        <p>我把内容给了梁致远，又告诉他该怎么准备符咒。他果然上钩了。只需要让他觉得自己才是组织者，他就会替我召集所有人、准备地点，还会心甘情愿地承担风险。</p>
        <p>我对结果很满意。大家都拿到了自己想要的东西：我得到了事业上的成功，梁致远的两个朋友得到了钱财。至于梁致远那个傻瓜，到最后竟然还在装善良，许下的愿望居然是<strong>让所有人忘记这件事发生过</strong>。</p>
        <p>最大的变数一直是林媛。被献祭者同样能够实现愿望，如果她想要的是报复，那我们就全完了。所以我才特地选了她——班里出了名的老好人。像她那样的人，即使到了最后，也只会希望别人过得好。</p>
        <p>倒是肖青让我有点在意。我不知道他许了什么愿望，问他，他也不肯说。还是得好好观察他。</p>
        <p>如果他真的会坏事，那就再献祭一次，把他除掉。</p>
        <p class="role-file-signature">2016年7月10日　林若萱</p>
      </article>
    `
  },
  "class-album": {
    title: "班级相册",
    html: `
      <div class="role-file-gallery">
        <figure><img src="assets/sport.webp" alt="秋季运动会合照"><figcaption>2014 秋季运动会</figcaption></figure>
        <figure><img src="assets/spring.webp" alt="春游合照"><figcaption>2015 春游合照</figcaption></figure>
        <figure><img src="assets/dimpome.webp" alt="毕业前的教室合照"><figcaption>2016 毕业前的教室</figcaption></figure>
        <figure><img src="assets/credit.webp" alt="窗边街景"><figcaption>熟悉的街景</figcaption></figure>
        <figure><img src="assets/art.webp" alt="美术相关照片"><figcaption>林若萱是我们的骄傲</figcaption></figure>
        <figure><img src="assets/computer.webp" alt="机房照片"><figcaption>大家最喜欢的地方</figcaption></figure>
      </div>
    `
  },
  "hospital-report": {
    title: "病例",
    html: `
      <p>患者姓名：肖青。该病例于<strong>2016年8月9日</strong>建立，由旧系统扫描件转存为只读文本。</p>
      <p>初诊记录写着：事故发生一个月后，患者持续失眠、惊醒，开始回避毕业前夜的记忆。家属称其高考后情绪急剧波动。</p>
      <p>医生初步判断为<strong>怀疑因为高考出现心理问题</strong>；至<strong>2016年10月9日</strong>复诊时，相关记忆已经完全缺失，并出现身份妄想等精神问题。患者会对“班长”“六个人”“小青”等词产生明显回避。</p>
      <p>检查意见：<strong>出现失忆症状</strong>，建议心理咨询配合药物治疗。治疗方案栏写着：<strong>建议治疗方案：药物治疗</strong>。但报告最后另有手写字迹：“他不是忘了，是不敢想起来。”</p>
    `
  },
  "sports-info-removal": {
    title: "信息修改记录",
    html: `
      <dl class="role-file-change-list">
        <dt>修改日期</dt>
        <dd>2016-07-09 23:18</dd>
        <dt>修改账号</dt>
        <dd>qx17（肖青）</dd>
        <dt>修改范围</dt>
        <dd>网站全部公开信息</dd>
        <dt>修改内容</dt>
        <dd>已成功从网站的所有信息中移除：肖青</dd>
      </dl>
    `
  },
  "sports-familiar-self": {
    title: "熟悉的字迹",
    html: `
      <article class="role-diary-paper">
        <p>我和林媛是被班长邀请去参加那场仪式的。班长威胁我，说除非我把林媛带过来，否则就要献祭我。我没有想到仪式竟然是真的，更没有想到林媛真的会消失。</p>
        <p>据说参加仪式的每个人都可以实现愿望，包括林媛。可是，只有我的愿望没有实现。难道这就是神明对我的惩罚？</p>
        <p>我感觉最近自己的记忆力和判断力越来越糟糕。希望这不是某个人许下的愿望吧……</p>
        <p>如果可以的话，我会请信息委员黑掉美术委员的账号。据说仪式的具体信息都在她的账号里。但是我现在真的好累。等明天如果感觉好一点，我就这么做吧。</p>
        <p class="role-file-signature">2016-07-20　肖青</p>
        <p class="truth-revealed"><a href="33-truth-revelation.html">恭喜你，查明了事情的真相，肖青。</a></p>
      </article>
    `
  },
  "recovery-login": {
    title: "恢复登录",
    html: `
      <p>恢复登录需要输入一个词：<strong>真相</strong>。页面没有再询问用户名，因为它已经知道访问者是谁。</p>
      <p>系统提示：你尚有一次未使用的愿望。仪式没有失败，只是你在崩溃前没有说出口。</p>
      <p>可选项一：<strong>使用自己的愿望</strong>，让女孩回来，恢复原样。页面警告：信息委员将从网站中失踪，所有被神恩改写过的记录会重新结算。</p>
      <p>可选项二：<strong>满足自己的愿望，享受荣华富贵，女孩失踪</strong>。页面没有解释代价，只在按钮下面写了一句：“奥窟耶他从不白给任何人。”</p>
      <p>这里不是普通登录。它是在问肖云，是否愿意承认自己就是肖青，是否愿意把最后一份没有使用的愿望交出去。</p>
    `
  },
  "info-diary-02": {
    title: "扭曲的文字",
    html: `
      <article class="role-diary-paper">
        <p>媛媛失踪前一天来找过我。她说班长约了几个人去学校，说毕业前再做一次“只有自己人知道”的活动。</p>
        <p>她不太想去，但又怕扫大家的兴。她还说体育委员也会去，而美术委员准备了纸和图案，班长的两个朋友负责看门。</p>
        <p>我问她是不是恶作剧，她说不知道，只听见他们提到一个从论坛上看到的都市传说。<strong>从那天以后，她就失踪了</strong>。</p>
        <p>但，最可怕的是，没有人记得媛媛了，他们都说我们班根本没有这个人。但是媛媛是我唯一的朋友啊，就连媛媛的家长也在说我玩笑说得太过了……</p>
        <p>我不相信，我一定会把媛媛带回来的，我会从班长开始逼问的。</p>
      </article>
    `
  },
  "soul-return-log": {
    title: "返魂记录",
    html: `
      <p>记录状态：<strong>招魂已经成功，不可逆转</strong>。页面说明里写，除非让现场所有见证者承认并归还所得，否则被请来的东西不会离开。</p>
      <p>原始记录显示现场共六人。返魂名单列出五名施术者：<strong>梁致远已经死亡</strong>；林若萱现实状态为<strong>植物人</strong>；魏兆、方砚均为<strong>失踪</strong>；肖青因愿望未实现而被标记为“神明未接纳”，现实状态为<strong>完全失忆并伴精神问题</strong>。</p>
      <p>名单最底部缺了一行。系统提示：<strong>缺了一个同学的名字</strong>。备注栏只有两个字：自己。</p>
      <p>返魂录的解释非常简单：返魂不是让死人回来，而是让活人的一部分交出去。<strong>归魂也就是让自己的灵魂分给林媛同学</strong>。谁在当年得到了愿望，谁就该还。</p>
    `
  }
};

const params = new URLSearchParams(window.location.search);
const roleId = params.get("role");
const fileId = params.get("file");
const role = dashboardRoles[roleId];
const record = fileRecords[fileId];
const backLink = document.querySelector("#backToDashboard");
const kicker = document.querySelector("#detailKicker");
const title = document.querySelector("#detailTitle");
const content = document.querySelector("#detailContent");

if (!role || !record || !role.files.includes(fileId)) {
  document.body.classList.add("theme-light");
  title.textContent = "无法读取文件";
  content.innerHTML = "<p>文件不存在，或当前账号没有访问权限。</p>";
} else {
  document.body.classList.add(`theme-${role.theme}`, `theme-${roleId}`);
  document.title = `${record.title} - ${role.title}`;
  backLink.href = role.dashboard;
  kicker.textContent = `${role.title} / READ ONLY`;
  title.textContent = record.title;
  content.innerHTML = record.html;

  if (roleId === "art" && fileId === "art-diary") {
    try {
      window.localStorage.setItem("art-soul-return-ritual-unlocked", "true");
    } catch (error) {
      // 无法访问本地存储时仍允许正常阅读文件。
    }
  }
}

window.gameI18n?.ready.then(() => {
  if (!role || !record || !role.files.includes(fileId)) {
    title.textContent = window.gameI18n.t("main0616.unreadable", "无法读取文件");
    content.innerHTML = `<p>${window.gameI18n.t(
      "main0616.notFound",
      "文件不存在，或当前账号没有访问权限。"
    )}</p>`;
    return;
  }

  const roleTitles = window.gameI18n.get("main0616.roles", {});
  const recordTitles = window.gameI18n.get("main0616.records", {});
  const localizedRoleTitle = roleTitles[role.title] || role.title;
  const localizedRecordTitle = recordTitles[record.title] || record.title;
  document.title = `${localizedRecordTitle} - ${localizedRoleTitle}`;
  kicker.textContent = `${localizedRoleTitle} / READ ONLY`;
  title.textContent = localizedRecordTitle;
  window.gameI18n.translateDocument(content);
  window.gameI18n.preserveLocaleInLinks(content);
});
};

// ---- admin-hash-cracker.js
VBLegacyScripts["admin-hash-cracker.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const unlockCode = "6415";
const pinForm = document.querySelector("#pinForm");
const pinInputs = Array.from(document.querySelectorAll(".pin-box"));
const pinError = document.querySelector("#pinError");
const unlockPanel = document.querySelector("#hashUnlockPanel");
const loadingPanel = document.querySelector("#hashLoadingPanel");
const toolPanel = document.querySelector("#hashToolPanel");
const lockoutPanel = document.querySelector("#hashLockoutPanel");
const lockoutHint = document.querySelector("#hashLockoutHint");
const recoveryInput = document.querySelector("#hashRecoveryInput");
const recoverySuccess = document.querySelector("#hashRecoverySuccess");
const jumpscare = document.querySelector("#hashJumpscare");
const dateForm = document.querySelector("#hashDateForm");
const dateInput = document.querySelector("#hashDateInput");
const hashOutput = document.querySelector("#hashOutput");
const digits = ["", "", "", ""];
const diaryDatePassword = "20160304";
const fixedPassword = "6D3F8A91";
const lockProgramStorageKey = "hash-lock-program-disabled";
const hashToolUnlockStorageKey = "hash-tool-unlocked";
let failedAttempts = 0;
let consoleLocked = false;
let jumpscareTriggered = false;
const isTouchDevice = window.matchMedia("(pointer: coarse)").matches || navigator.maxTouchPoints > 0;
let lockProgramDisabled = loadLockProgramState();
let hashToolUnlocked = loadHashToolUnlockState();
const reducedStimulation = (() => {
  try { return localStorage.getItem("zhetang6_reduced_stimulation_v1") === "true"; }
  catch { return false; }
})();

function hashText(key, fallback, replacements = {}) {
  let value = window.gameI18n?.t(key, fallback) || fallback;
  Object.entries(replacements).forEach(([name, replacement]) => {
    value = value.replace(`{${name}}`, String(replacement));
  });
  return value;
}

function loadLockProgramState() {
  try {
    return window.localStorage.getItem(lockProgramStorageKey) === "true";
  } catch (error) {
    return false;
  }
}

function saveLockProgramState() {
  try {
    window.localStorage.setItem(lockProgramStorageKey, "true");
  } catch (error) {
    // 浏览器禁用本地存储时，本次页面内仍然保持解锁状态。
  }
}

function loadHashToolUnlockState() {
  try {
    return window.localStorage.getItem(hashToolUnlockStorageKey) === "true";
  } catch (error) {
    return false;
  }
}

function saveHashToolUnlockState() {
  try {
    window.localStorage.setItem(hashToolUnlockStorageKey, "true");
  } catch (error) {
    // 浏览器禁用本地存储时，本次页面内仍然保持解锁状态。
  }
}

function clearPin() {
  digits.fill("");
  pinInputs.forEach((input) => {
    input.value = "";
  });
  pinInputs[0].focus();
}

function countIncorrectPinDigits(attempt) {
  return Array.from(unlockCode).reduce((count, digit, index) => {
    return count + (attempt[index] === digit ? 0 : 1);
  }, 0);
}

function getPinErrorMessage(incorrectCount) {
  return hashText(
    "main18.incorrect",
    `当前还有 ${incorrectCount} 位数字不正确`,
    { count: incorrectCount }
  );
}

function showPinError(incorrectCount) {
  pinError.textContent = getPinErrorMessage(incorrectCount);
  pinError.hidden = false;
  window.setTimeout(() => {
    pinError.hidden = true;
  }, 1400);
  clearPin();
}

function lockPasswordConsole(incorrectCount) {
  consoleLocked = true;
  lockoutHint.textContent = hashText(
    "main18.lockoutIncorrect",
    `本次密码还有 ${incorrectCount} 位数字不正确。`,
    { count: incorrectCount }
  );
  unlockPanel.hidden = true;
  loadingPanel.hidden = true;
  toolPanel.hidden = true;
  lockoutPanel.hidden = false;
  window.setTimeout(() => recoveryInput.focus(), 80);
}

function syncJumpscareWithVisibleViewport() {
  if (jumpscare.hidden || !isTouchDevice || !window.visualViewport) {
    return;
  }

  const viewport = window.visualViewport;
  jumpscare.classList.add("uses-visual-viewport");
  jumpscare.style.setProperty("--hash-jumpscare-top", `${viewport.offsetTop}px`);
  jumpscare.style.setProperty("--hash-jumpscare-left", `${viewport.offsetLeft}px`);
  jumpscare.style.setProperty("--hash-jumpscare-width", `${viewport.width}px`);
  jumpscare.style.setProperty("--hash-jumpscare-height", `${viewport.height}px`);
}

function dismissMobileKeyboard() {
  if (!isTouchDevice) {
    return;
  }

  if (document.activeElement instanceof HTMLElement) {
    document.activeElement.blur();
  }

  try {
    navigator.virtualKeyboard?.hide();
  } catch (error) {
    // visualViewport 会在浏览器不允许主动收起键盘时把跳杀限制在键盘上方。
  }

  syncJumpscareWithVisibleViewport();
}

function triggerJumpscare() {
  if (jumpscareTriggered) {
    return;
  }

  jumpscareTriggered = true;
  jumpscare.hidden = false;
  dismissMobileKeyboard();
  jumpscare.setAttribute("aria-hidden", "false");
  document.body.classList.add("hash-jumpscare-active");

  if (reducedStimulation) {
    jumpscare.classList.add("is-safe");
    window.setTimeout(() => finishJumpscare(), 1400);
    return;
  }

  window.setTimeout(() => {
    jumpscare.classList.add("is-ending");

    window.setTimeout(finishJumpscare, 360);
  }, 2000);
}

function finishJumpscare() {
  jumpscare.hidden = true;
  jumpscare.setAttribute("aria-hidden", "true");
  jumpscare.classList.remove("is-ending", "is-safe");
  jumpscare.classList.remove("uses-visual-viewport");
  jumpscare.style.removeProperty("--hash-jumpscare-top");
  jumpscare.style.removeProperty("--hash-jumpscare-left");
  jumpscare.style.removeProperty("--hash-jumpscare-width");
  jumpscare.style.removeProperty("--hash-jumpscare-height");
  document.body.classList.remove("hash-jumpscare-active");

  consoleLocked = false;
  lockProgramDisabled = true;
  saveLockProgramState();
  failedAttempts = 0;
  recoveryInput.value = "";
  lockoutPanel.hidden = true;
  unlockPanel.hidden = false;
  recoverySuccess.hidden = false;
  clearPin();
}

function openHashTool() {
  unlockPanel.hidden = true;
  loadingPanel.hidden = false;

  window.setTimeout(() => {
    loadingPanel.hidden = true;
    toolPanel.hidden = false;
    dateInput.focus();
  }, 2300);
}

function validatePin() {
  if (consoleLocked) {
    return;
  }

  if (digits.some((digit) => !digit)) {
    return;
  }

  const attempt = digits.join("");
  const incorrectCount = countIncorrectPinDigits(attempt);

  if (incorrectCount === 0) {
    hashToolUnlocked = true;
    saveHashToolUnlockState();
    openHashTool();
    return;
  }

  if (lockProgramDisabled) {
    showPinError(incorrectCount);
    return;
  }

  failedAttempts += 1;

  if (failedAttempts >= 3) {
    lockPasswordConsole(incorrectCount);
    return;
  }

  showPinError(incorrectCount);
}

pinInputs.forEach((input, index) => {
  input.addEventListener("input", () => {
    const nextDigit = input.value.replace(/\D/g, "").slice(-1);

    if (!nextDigit) {
      input.value = "";
      digits[index] = "";
      return;
    }

    digits[index] = nextDigit;
    input.value = "*";

    if (index < pinInputs.length - 1) {
      pinInputs[index + 1].focus();
    }

    window.setTimeout(validatePin, 120);
  });

  input.addEventListener("keydown", (event) => {
    if (event.key !== "Backspace") {
      return;
    }

    event.preventDefault();
    digits[index] = "";
    input.value = "";

    if (index > 0) {
      pinInputs[index - 1].focus();
    }
  });
});

pinForm.addEventListener("submit", (event) => {
  event.preventDefault();
  validatePin();
});

function checkRecoveryCommand() {
  const command = recoveryInput.value.trim().toLowerCase();

  if (command.includes("unlo")) {
    triggerJumpscare();
  }
}

recoveryInput.addEventListener("input", checkRecoveryCommand);
recoveryInput.addEventListener("compositionend", checkRecoveryCommand);
recoveryInput.addEventListener("paste", () => window.setTimeout(checkRecoveryCommand));

if (window.visualViewport) {
  window.visualViewport.addEventListener("resize", syncJumpscareWithVisibleViewport);
  window.visualViewport.addEventListener("scroll", syncJumpscareWithVisibleViewport);
}

dateForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const inputValue = dateInput.value;

  if (!/^\d{8}$/.test(inputValue)) {
    hashOutput.textContent = hashText("main18.enterEightDigits", "请输入八位数字");
    return;
  }

  if (inputValue === diaryDatePassword) {
    hashOutput.textContent = hashText(
      "main18.passwordResult",
      `用户名 qui**** 的密码为: ${fixedPassword}`,
      { password: fixedPassword }
    );
    return;
  }

  hashOutput.textContent = hashText(
    "main18.dateMissing",
    "这个日期并没有被记录在库，请重新尝试\n格式 年月日"
  );
});

if (lockProgramDisabled) {
  recoverySuccess.hidden = false;
}

if (hashToolUnlocked) {
  unlockPanel.hidden = true;
  loadingPanel.hidden = true;
  lockoutPanel.hidden = true;
  toolPanel.hidden = false;
  dateInput.focus();
} else {
  pinInputs[0].focus();
}
};

// ---- input-history.js
VBLegacyScripts["input-history.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
(() => {
  const inputs = Array.from(document.querySelectorAll("[data-history-key]"));
  const maxItems = 5;
  const storagePrefix = "zt6InputHistory:";
  let activeInput = null;

  if (!inputs.length || !window.localStorage) {
    return;
  }

  const menu = document.createElement("div");
  menu.className = "input-history-menu";
  menu.hidden = true;
  document.body.appendChild(menu);

  function storageKey(input) {
    return `${storagePrefix}${input.dataset.historyKey}`;
  }

  function readHistory(input) {
    try {
      const value = window.localStorage.getItem(storageKey(input));
      const items = value ? JSON.parse(value) : [];
      return Array.isArray(items) ? items.filter((item) => typeof item === "string") : [];
    } catch {
      return [];
    }
  }

  function writeHistory(input, items) {
    window.localStorage.setItem(storageKey(input), JSON.stringify(items.slice(0, maxItems)));
  }

  function remember(input) {
    const value = input.value.trim();

    if (!value) {
      return;
    }

    const nextItems = [
      value,
      ...readHistory(input).filter((item) => item !== value)
    ].slice(0, maxItems);

    writeHistory(input, nextItems);
  }

  function escapeHtml(value) {
    return value
      .replaceAll("&", "&amp;")
      .replaceAll("<", "&lt;")
      .replaceAll(">", "&gt;")
      .replaceAll('"', "&quot;")
      .replaceAll("'", "&#39;");
  }

  function hideMenu() {
    menu.hidden = true;
    activeInput = null;
  }

  function positionMenu(input) {
    const rect = input.getBoundingClientRect();

    menu.style.left = `${window.scrollX + rect.left}px`;
    menu.style.top = `${window.scrollY + rect.bottom + 2}px`;
    menu.style.width = `${rect.width}px`;
  }

  function renderMenu(input) {
    const history = readHistory(input);

    if (!history.length) {
      hideMenu();
      return;
    }

    activeInput = input;
    menu.innerHTML = history.map((item) => (
      `<button type="button" class="input-history-item">${escapeHtml(item)}</button>`
    )).join("");
    positionMenu(input);
    menu.hidden = false;
  }

  inputs.forEach((input) => {
    input.setAttribute("autocomplete", "off");

    input.addEventListener("pointerdown", () => {
      window.setTimeout(() => renderMenu(input));
    });
    input.addEventListener("focus", () => renderMenu(input));
    input.addEventListener("click", () => renderMenu(input));
    input.addEventListener("input", () => renderMenu(input));
    input.addEventListener("blur", () => {
      remember(input);
      window.setTimeout(() => {
        if (activeInput === input && document.activeElement !== input && !menu.matches(":hover")) {
          hideMenu();
        }
      }, 120);
    });
  });

  document.addEventListener("submit", (event) => {
    event.target.querySelectorAll?.("[data-history-key]").forEach(remember);
  }, true);

  document.addEventListener("click", (event) => {
    if (event.target.closest(".input-history-menu")) {
      return;
    }

    const formButton = event.target.closest("button");
    if (formButton?.form) {
      formButton.form.querySelectorAll("[data-history-key]").forEach(remember);
      return;
    }

    const historyInput = event.target.closest("[data-history-key]");
    if (historyInput) {
      renderMenu(historyInput);
      return;
    }

    hideMenu();
  });

  menu.addEventListener("mousedown", (event) => {
    event.preventDefault();

    const button = event.target.closest(".input-history-item");
    if (!button || !activeInput) {
      return;
    }

    activeInput.value = button.textContent;
    activeInput.dispatchEvent(new Event("input", { bubbles: true }));
    activeInput.focus();
    hideMenu();
  });

  window.addEventListener("resize", () => {
    if (activeInput && !menu.hidden) {
      positionMenu(activeInput);
    }
  });

  window.addEventListener("scroll", () => {
    if (activeInput && !menu.hidden) {
      positionMenu(activeInput);
    }
  }, true);

  if (document.activeElement?.matches("[data-history-key]")) {
    renderMenu(document.activeElement);
  }
})();
};

// ---- surveillance.js
VBLegacyScripts["surveillance.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const clock = document.querySelector('#surveillanceClock');

function updateClock() {
  clock.textContent = new Date().toLocaleTimeString('zh-CN', { hour12: false });
}
updateClock();
setInterval(updateClock, 1000);
};

// ---- soul-game.js
VBLegacyScripts["soul-game.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
function isSoulReturnUnlocked() {
  try {
    return localStorage.getItem('soul-return-unlocked') === 'true';
  } catch (error) {
    return false;
  }
}

if (!isSoulReturnUnlocked()) {
  const dashboardUrl = new URL('admin-monitor-dashboard.html', window.location.href);
  if (window.gameI18n?.locale === 'fr') dashboardUrl.searchParams.set('lang', 'fr');
  window.location.replace(dashboardUrl.href);
}

const canvas = document.querySelector('#soulDungeonCanvas');
const context = canvas.getContext('2d', { alpha: false });
const stage = document.querySelector('#soul3dStage');
const nearbyRecord = document.querySelector('#soulNearbyRecord');
const nearbyName = document.querySelector('#soulNearbyName');
const nearbyRole = document.querySelector('#soulNearbyRole');
const nearbyStatus = document.querySelector('#soulNearbyStatus');
const mouseGuide = document.querySelector('#soulMouseGuide');
const touchControls = document.querySelector('#soulTouchControls');
const touchInteract = document.querySelector('#soulTouchInteract');
const enterLandscapeButton = document.querySelector('#soulEnterLandscape');
const mirrorNote = document.querySelector('#soulMirrorNote');
const floorNote = document.querySelector('#soulFloorNote');
const jumpscare = document.querySelector('#soulJumpscare');
const jumpscareWhiteout = document.querySelector('#soulJumpscareWhiteout');
const reducedStimulation = (() => {
  try { return localStorage.getItem('zhetang6_reduced_stimulation_v1') === 'true'; }
  catch { return false; }
})();
const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const FOV = Math.PI / 3;
const keys = new Set();
const soulUsesFrench = window.gameI18n?.locale === 'fr';

const map = [
  '11111111111111',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '10000000000001',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222200222221',
  '12222000022221',
  '12222000022221',
  '11111111111111'
];

const camera = { x: 6.7, y: 25.5, angle: -Math.PI / 2 };
const portraits = [
  { x:2.1, y:1.16, width:.86, letter:'O', name:soulUsesFrench ? 'Xiao Qing' : '肖青', role:soulUsesFrench ? 'Délégué aux sports' : '体育委员', status:soulUsesFrench ? 'Âme intacte' : '灵魂完好', image:'assets/broken-mirror-portrait.svg' },
  { x:4.55, y:1.16, width:.86, letter:'H', name:soulUsesFrench ? 'Wei Zhao' : '魏兆', role:soulUsesFrench ? 'Premier ami du délégué' : '班长的朋友之一', status:soulUsesFrench ? 'Âme perdue' : '失去灵魂', image:'assets/friend1.webp' },
  { x:7, y:1.16, width:.86, letter:'X', name:soulUsesFrench ? 'Fang Yan' : '方砚', role:soulUsesFrench ? 'Deuxième ami du délégué' : '班长的朋友之二', status:soulUsesFrench ? 'Âme perdue' : '失去灵魂', image:'assets/friend2.webp' },
  { x:9.45, y:1.16, width:.86, letter:'A', name:soulUsesFrench ? 'Lin Ruoxuan' : '林若萱', role:soulUsesFrench ? 'Déléguée aux arts plastiques' : '美术委员', status:soulUsesFrench ? 'Âme perdue' : '失去灵魂', image:'assets/lin-ruoxuan.webp' },
  { x:11.9, y:1.16, width:.86, letter:'S', name:soulUsesFrench ? 'Liang Zhiyuan' : '梁致远', role:soulUsesFrench ? 'Délégué de classe' : '班长', status:soulUsesFrench ? 'Âme perdue' : '失去灵魂', image:'assets/admin.webp' }
];

const correctPortraitSequence = 'SHXAO';
const floorNotePosition = { x:7, y:12.15, width:1.35, height:.9 };
let sequenceIndex = 0;
let nearbyPortrait = null;
let puzzleLocked = false;
let solvedAt = 0;
let viewActivated = false;
let mirrorVisibleSince = 0;
let jumpscareStarted = false;
let jumpscareActive = false;
const usesTouchControls = window.matchMedia('(pointer: coarse)').matches;

function dismissControlGuide() {
  const touchHint = document.querySelector('#soulTouchHint');
  if (touchHint && !touchHint.classList.contains('dismissed')) {
    touchHint.classList.add('dismissed');
    window.setTimeout(() => touchHint.remove(), 320);
  }
  if (!mouseGuide || mouseGuide.classList.contains('dismissed')) return;
  mouseGuide.classList.add('dismissed');
  window.setTimeout(() => mouseGuide?.remove(), 320);
}

portraits.forEach((portrait) => {
  portrait.asset = new Image();
  portrait.asset.src = portrait.image;
});

/* 五段文字从加载开始就是北墙纹理的一部分，画框只负责在其前方遮挡。 */
const wallMessageSegments = soulUsesFrench
  ? ['RE', 'GAR', 'DE', 'DERRIÈRE', 'TOI']
  : ['看', '看', '你', '身', '后'];

wallMessageSegments.forEach((character, index) => {
  const mark = document.createElement('canvas');
  mark.width = 256; mark.height = 256;
  const markContext = mark.getContext('2d');
  let markFontSize = soulUsesFrench ? 180 : 202;
  const markFontFamily = soulUsesFrench
    ? '"Pixelify Sans", "Lucida Console", monospace'
    : 'SimSun, "Microsoft YaHei", serif';
  markContext.font = `900 ${markFontSize}px ${markFontFamily}`;
  while (markContext.measureText(character).width > 218 && markFontSize > 40) {
    markFontSize -= 4;
    markContext.font = `900 ${markFontSize}px ${markFontFamily}`;
  }
  markContext.textAlign = 'center';
  markContext.textBaseline = 'middle';
  markContext.lineWidth = 10;
  markContext.strokeStyle = '#360303';
  markContext.fillStyle = '#b71919';
  markContext.strokeText(character, 128, 136);
  markContext.fillText(character, 128, 136);
  portraits[index].wallMark = mark;
});

function buildMarkedPortrait(portrait) {
  if (!portrait.asset.naturalWidth) return;
  const marked = document.createElement('canvas');
  marked.width = portrait.asset.naturalWidth;
  marked.height = portrait.asset.naturalHeight;
  const markedContext = marked.getContext('2d');
  markedContext.drawImage(portrait.asset, 0, 0);
  const size = Math.max(34, Math.floor(marked.height * .34));
  markedContext.fillStyle = 'rgba(5, 3, 2, .62)';
  markedContext.fillRect(0, marked.height * .31, marked.width, marked.height * .38);
  markedContext.font = `900 ${size}px Georgia, serif`;
  markedContext.textAlign = 'center';
  markedContext.textBaseline = 'middle';
  markedContext.lineWidth = Math.max(2, Math.floor(size * .08));
  markedContext.strokeStyle = '#2a0807';
  markedContext.fillStyle = '#f0d17b';
  markedContext.strokeText(portrait.letter, marked.width / 2, marked.height / 2);
  markedContext.fillText(portrait.letter, marked.width / 2, marked.height / 2);
  portrait.markedAsset = marked;
}

function interactWithPortrait() {
  if (!nearbyPortrait || puzzleLocked) return;
  const portrait = nearbyPortrait;
  if (portrait.lit) return;
  portrait.revealed = true;
  portrait.lit = true;

  if (portrait.letter === correctPortraitSequence[sequenceIndex]) {
    sequenceIndex += 1;
    if (sequenceIndex === correctPortraitSequence.length) {
      portraits.forEach((item) => { item.lit = true; item.solved = true; });
      puzzleLocked = true;
      solvedAt = performance.now();
    }
    return;
  }

  portrait.error = true;
  puzzleLocked = true;
  window.setTimeout(() => {
    portraits.forEach((item) => { item.lit = false; item.error = false; });
    sequenceIndex = 0;
    puzzleLocked = false;
  }, 520);
}

function isWall(x, y) {
  const gridX = Math.floor(x);
  const gridY = Math.floor(y);
  return !map[gridY] || map[gridY][gridX] === '1';
}

function mapCell(x, y) {
  const row = map[Math.floor(y)];
  return row?.[Math.floor(x)] || '1';
}

function isBlocked(x, y) {
  return mapCell(x, y) !== '0';
}

function normalizeAngle(angle) {
  while (angle > Math.PI) angle -= Math.PI * 2;
  while (angle < -Math.PI) angle += Math.PI * 2;
  return angle;
}

function castRay(angle) {
  const step = 0.025;
  let distance = 0;
  while (distance < 40) {
    distance += step;
    const x = camera.x + Math.cos(angle) * distance;
    const y = camera.y + Math.sin(angle) * distance;
    if (isWall(x, y)) return { distance, x, y };
  }
  return { distance:40, x:camera.x, y:camera.y };
}

function portraitAtWallX(worldX) {
  return portraits.find((portrait) => Math.abs(worldX - portrait.x) <= portrait.width / 2);
}

function floorNoteColor(worldX, worldY) {
  const localX = (worldX - floorNotePosition.x) / floorNotePosition.width + .5;
  const localY = (worldY - floorNotePosition.y) / floorNotePosition.height + .5;
  if (localX < 0 || localX > 1 || localY < 0 || localY > 1) return null;
  if (localX < .035 || localX > .965 || localY < .045 || localY > .955) return '#8d805d';
  const inkLine = localY > .28 && localY < .76 && Math.floor(localY * 18) % 3 === 0;
  if (inkLine && localX > .14 && localX < .86) return '#5a3d2d';
  return (Math.floor(localX * 13) + Math.floor(localY * 11)) % 2 ? '#d8cca4' : '#cfc297';
}

/* 镜面、桌子和纸张在首帧前一次性画入缓存纹理。 */
const mirrorTexture = document.createElement('canvas');
mirrorTexture.width = 360; mirrorTexture.height = 300;
const mirrorContext = mirrorTexture.getContext('2d');
mirrorContext.fillStyle = '#4e432e'; mirrorContext.fillRect(65, 5, 230, 205);
mirrorContext.fillStyle = '#1a1e1f'; mirrorContext.fillRect(74, 14, 212, 187);
mirrorContext.fillStyle = '#020202';
mirrorContext.beginPath(); mirrorContext.arc(180, 70, 25, 0, Math.PI*2); mirrorContext.fill();
mirrorContext.fillRect(143, 94, 74, 112);
mirrorContext.beginPath(); mirrorContext.moveTo(146,101); mirrorContext.lineTo(103,180); mirrorContext.lineTo(126,188); mirrorContext.lineTo(165,124); mirrorContext.fill();
mirrorContext.beginPath(); mirrorContext.moveTo(214,101); mirrorContext.lineTo(257,180); mirrorContext.lineTo(234,188); mirrorContext.lineTo(195,124); mirrorContext.fill();
mirrorContext.fillStyle = 'rgba(190,200,193,.09)';
for (let x=82;x<282;x+=24) mirrorContext.fillRect(x,16,2,182);
mirrorContext.fillStyle = '#29170e'; mirrorContext.fillRect(30,215,300,32); mirrorContext.fillRect(48,247,22,53); mirrorContext.fillRect(290,247,22,53);
mirrorContext.fillStyle = '#d2c59b'; mirrorContext.fillRect(129,205,102,39);
mirrorContext.strokeStyle = '#8d805d'; mirrorContext.strokeRect(129.5,205.5,101,38);

function drawSouthWallFeature(column, rayAngle, wallDepth) {
  if (!solvedAt || Math.sin(rayAngle) <= .001) return;
  const distance = (10.85 - camera.y) / Math.sin(rayAngle);
  if (distance <= 0) return;
  const worldX = camera.x + Math.cos(rayAngle) * distance;
  if (worldX < 5.2 || worldX > 8.8) return;
  const corrected = distance * Math.cos(rayAngle - camera.angle);
  if (corrected >= wallDepth) return;
  const unitHeight = HEIGHT / Math.max(corrected, .01);
  const featureHeight = Math.min(HEIGHT * 3.4, unitHeight * 3);
  const featureBottom = HEIGHT / 2 + unitHeight * .5;
  const featureTop = featureBottom - featureHeight;
  const sourceX = Math.min(mirrorTexture.width-1, Math.floor(((worldX-5.2)/3.6)*mirrorTexture.width));
  context.drawImage(mirrorTexture, sourceX, 0, 1, mirrorTexture.height, column, featureTop, 1, featureHeight);
}

function renderRoom() {
  const visible = portraits.map((portrait) => {
    const dx = portrait.x - camera.x;
    const dy = portrait.y - camera.y;
    return { portrait, distance:Math.hypot(dx,dy), relative:normalizeAngle(Math.atan2(dy,dx)-camera.angle) };
  }).sort((a,b) => b.distance-a.distance);
  updateNearby(visible);

  const ceiling = context.createLinearGradient(0, 0, 0, HEIGHT / 2);
  ceiling.addColorStop(0, '#050505'); ceiling.addColorStop(1, '#18140f');
  context.fillStyle = ceiling; context.fillRect(0, 0, WIDTH, HEIGHT / 2);
  context.fillStyle = '#020202'; context.fillRect(0, HEIGHT / 2, WIDTH, HEIGHT / 2);
  for (let row = HEIGHT / 2 + 1; row < HEIGHT; row += 2) {
    const rowDistance = (HEIGHT * .53) / (row - HEIGHT / 2);
    for (let column = 0; column < WIDTH; column += 2) {
      const rayAngle = camera.angle - FOV / 2 + (column / WIDTH) * FOV;
      const distance = rowDistance / Math.max(.25, Math.cos(rayAngle - camera.angle));
      const worldX = camera.x + Math.cos(rayAngle) * distance;
      const worldY = camera.y + Math.sin(rayAngle) * distance;
      const cell = mapCell(worldX, worldY);
      const checker = (Math.floor(worldX * 2) + Math.floor(worldY * 2)) % 2;
      const noteColor = floorNoteColor(worldX, worldY);
      if (noteColor) {
        context.fillStyle = noteColor;
      } else if (cell === '2') {
        const abyssGlow = Math.max(0, 20 - distance);
        context.fillStyle = `rgb(${7 + abyssGlow},1,2)`;
      } else if (cell === '0' && worldY > 10.8) {
        const edge = Math.min(Math.abs(worldX - 6), Math.abs(worldX - 8));
        if (edge < .1) context.fillStyle = '#a32a20';
        else context.fillStyle = checker ? '#5e1814' : '#42100f';
      } else if (cell === '0') {
        context.fillStyle = checker ? '#31271b' : '#251e16';
      } else {
        context.fillStyle = '#090807';
      }
      context.fillRect(column, row, 2, 2);
    }
  }

  const depths = new Float32Array(WIDTH);
  for (let column = 0; column < WIDTH; column += 1) {
    const rayAngle = camera.angle - FOV / 2 + (column / WIDTH) * FOV;
    const hit = castRay(rayAngle);
    const corrected = hit.distance * Math.cos(rayAngle - camera.angle);
    depths[column] = corrected;
    const wallHeight = Math.min(HEIGHT * 1.8, HEIGHT / Math.max(corrected, 0.01));
    const top = (HEIGHT - wallHeight) / 2;
    const edge = Math.min(hit.x % 1, hit.y % 1);
    const mortar = edge < 0.035 || edge > 0.965;
    const light = Math.max(22, 104 - corrected * 9 + Math.sin(column * .35) * 4);
    context.fillStyle = mortar ? '#17130f' : `rgb(${light},${Math.floor(light*.78)},${Math.floor(light*.52)})`;
    context.fillRect(column, top, 1, wallHeight);
    if (column % 16 === 0) {
      context.fillStyle = 'rgba(0,0,0,.16)';
      context.fillRect(column, top, 1, wallHeight);
    }

    /* 画像不是精灵，而是北墙本身的固定纹理。距离再远也至少参与一列墙面渲染。 */
    if (hit.y < 1.01) {
      const portrait = portraitAtWallX(hit.x);
      if (portrait) {
        const ratio = Math.max(0, Math.min(1, (hit.x - (portrait.x - portrait.width / 2)) / portrait.width));
        const markSourceX = Math.min(portrait.wallMark.width-1, Math.floor(ratio*portrait.wallMark.width));
        const markTop = top + wallHeight * .28;
        const markHeight = wallHeight * .9;
        context.drawImage(
          portrait.wallMark,
          markSourceX, 0, 1, portrait.wallMark.height,
          column, markTop, 1, markHeight
        );
        const riseProgress = portrait.solved ? Math.min(1, Math.max(0, (performance.now() - solvedAt) / 1300)) : 0;
        const frameTop = top + wallHeight * (-.34 - riseProgress * 1.45);
        const frameHeight = wallHeight * 1.62;
        const frameEdge = ratio < .045 || ratio > .955;
        const frameColor = portrait.error ? '#d02b25' : portrait.lit ? '#f0c85d' : '#8b7540';
        context.fillStyle = frameEdge ? frameColor : '#100d09';
        context.fillRect(column, frameTop, 1, frameHeight);
        const portraitTexture = portrait.revealed && portrait.markedAsset ? portrait.markedAsset : portrait.asset;
        if (!frameEdge && portraitTexture.complete !== false && portraitTexture.width) {
          const sourceWidth = portraitTexture.naturalWidth || portraitTexture.width;
          const sourceHeight = portraitTexture.naturalHeight || portraitTexture.height;
          const sourceX = Math.min(sourceWidth - 1, Math.floor(ratio * sourceWidth));
          context.save();
          context.filter = portrait.lit
            ? 'grayscale(.75) sepia(.2) contrast(1.3) brightness(1.22)'
            : nearbyPortrait === portrait
              ? 'grayscale(1) sepia(.25) contrast(1.35) brightness(.76)'
              : 'grayscale(1) sepia(.25) contrast(1.35) brightness(.62)';
          context.drawImage(
            portraitTexture,
            sourceX, 0, 1, sourceHeight,
            column, frameTop + wallHeight * .035, 1, frameHeight - wallHeight * .1
          );
          context.restore();
        }
        context.fillStyle = frameColor;
        context.fillRect(column, frameTop, 1, Math.max(1, wallHeight * .025));
        context.fillRect(column, frameTop + frameHeight, 1, Math.max(1, wallHeight * .025));
      }
    }
    drawSouthWallFeature(column, rayAngle, corrected);
  }

  context.fillStyle = 'rgba(93,17,13,.08)';
  for (let i=0;i<90;i+=1) context.fillRect((i*47)%WIDTH,(i*83)%HEIGHT,1,1);
  updatePuzzleOverlays();
}

function updatePuzzleOverlays() {
  const floorNoteDx = floorNotePosition.x - camera.x;
  const floorNoteDy = floorNotePosition.y - camera.y;
  const floorNoteDistance = Math.hypot(floorNoteDx, floorNoteDy);
  const floorNoteAngle = normalizeAngle(Math.atan2(floorNoteDy, floorNoteDx) - camera.angle);
  const floorNoteIsVisible = !jumpscareActive && floorNoteDistance < 2.75 && Math.abs(floorNoteAngle) < .48;
  floorNote.hidden = !floorNoteIsVisible;

  if (!solvedAt) {
    mirrorNote.hidden = true;
    mirrorVisibleSince = 0;
    return;
  }
  if (jumpscareActive) {
    mirrorNote.hidden = true;
    floorNote.hidden = true;
    return;
  }
  const facingMirror = Math.abs(normalizeAngle(camera.angle - Math.PI / 2)) < .48;
  const insideHall = camera.y < 11;
  const closeToNote = camera.y > 8.8 && camera.y < 10.75 && Math.abs(camera.x-7) < 1.7;
  const mirrorIsVisible = facingMirror && insideHall && closeToNote;
  mirrorNote.hidden = !mirrorIsVisible;

  if (!mirrorIsVisible) {
    mirrorVisibleSince = 0;
    return;
  }

  if (!mirrorVisibleSince) mirrorVisibleSince = performance.now();
  if (performance.now() - mirrorVisibleSince >= 220) startMirrorJumpscare();
}

function startMirrorJumpscare() {
  if (jumpscareStarted) return;
  jumpscareStarted = true;
  jumpscareActive = true;
  keys.clear();
  mirrorNote.hidden = true;
  floorNote.hidden = true;
  nearbyRecord.hidden = true;
  jumpscare.hidden = false;

  if (reducedStimulation) {
    jumpscare.classList.add('is-safe');
    window.setTimeout(() => {
      jumpscare.hidden = true;
      jumpscare.classList.remove('is-safe');
      jumpscareActive = false;
    }, 2000);
    return;
  }

  jumpscare.classList.add('is-rushing');

  window.setTimeout(() => jumpscareWhiteout.classList.add('is-visible'), 720);
  window.setTimeout(() => {
    jumpscare.hidden = true;
    jumpscare.classList.remove('is-rushing');
    jumpscareActive = false;
  }, 970);
  window.setTimeout(() => jumpscareWhiteout.classList.remove('is-visible'), 1320);
}

function updateNearby(visible) {
  const target = visible
    .filter((item) => Math.abs(item.relative) < .24 && item.distance < 9)
    .sort((a,b) => (Math.abs(a.relative) * 7 + a.distance * .035) - (Math.abs(b.relative) * 7 + b.distance * .035))[0];
  nearbyPortrait = target?.portrait || null;
  nearbyRecord.hidden = !target;
  if (target) {
    nearbyName.textContent = target.portrait.name;
    nearbyRole.textContent = target.portrait.role;
    nearbyStatus.textContent = target.portrait.status;
  }
}

function tryMove(dx, dy) {
  const radius = .22;
  if (!isBlocked(camera.x + dx + Math.sign(dx) * radius, camera.y)) camera.x += dx;
  if (!isBlocked(camera.x, camera.y + dy + Math.sign(dy) * radius)) camera.y += dy;
}

let previousTime = performance.now();
function frame(now) {
  const delta = Math.min((now - previousTime) / 1000, .05); previousTime = now;
  const speed = 2.2 * delta;
  let forward = 0, strafe = 0;
  if (keys.has('KeyW') || keys.has('ArrowUp')) forward += speed;
  if (keys.has('KeyS') || keys.has('ArrowDown')) forward -= speed;
  if (keys.has('KeyA')) strafe -= speed;
  if (keys.has('KeyD')) strafe += speed;
  if (keys.has('ArrowLeft')) camera.angle -= 1.6 * delta;
  if (keys.has('ArrowRight')) camera.angle += 1.6 * delta;
  tryMove(Math.cos(camera.angle)*forward + Math.cos(camera.angle+Math.PI/2)*strafe, Math.sin(camera.angle)*forward + Math.sin(camera.angle+Math.PI/2)*strafe);
  renderRoom(); requestAnimationFrame(frame);
}

window.addEventListener('keydown', (event) => {
  if (['ArrowUp','ArrowDown','ArrowLeft','ArrowRight','Space'].includes(event.code)) event.preventDefault();
  keys.add(event.code);
  if (['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(event.code)) dismissControlGuide();
});
window.addEventListener('keyup', (event) => keys.delete(event.code));
canvas.addEventListener('click', () => {
  if (usesTouchControls) return;
  if (!viewActivated) {
    viewActivated = true;
    dismissControlGuide();
    canvas.requestPointerLock?.();
    return;
  }
  if (document.pointerLockElement !== canvas) canvas.requestPointerLock?.();
  interactWithPortrait();
});
document.addEventListener('mousemove', (event) => {
  if (document.pointerLockElement === canvas) camera.angle += event.movementX * .0025;
});

touchControls?.querySelectorAll('[data-hold-code]').forEach((button) => {
  const code = button.dataset.holdCode;
  const release = (event) => {
    event.preventDefault();
    keys.delete(code);
    button.classList.remove('is-pressed');
  };
  button.addEventListener('pointerdown', (event) => {
    event.preventDefault();
    if (jumpscareActive) return;
    dismissControlGuide();
    button.setPointerCapture?.(event.pointerId);
    keys.add(code);
    button.classList.add('is-pressed');
  });
  button.addEventListener('pointerup', release);
  button.addEventListener('pointercancel', release);
  button.addEventListener('lostpointercapture', release);
});

touchInteract?.addEventListener('pointerdown', (event) => {
  event.preventDefault();
  if (jumpscareActive) return;
  dismissControlGuide();
  interactWithPortrait();
  touchInteract.classList.add('is-pressed');
});
touchInteract?.addEventListener('pointerup', () => touchInteract.classList.remove('is-pressed'));
touchInteract?.addEventListener('pointercancel', () => touchInteract.classList.remove('is-pressed'));

// 触屏：拖动屏幕转视角，轻点屏幕调查（我的世界式操作，Toy 版新增）
let lookPointer = null;
stage.addEventListener('pointerdown', (event) => {
  if (event.pointerType === 'mouse' || jumpscareActive) return;
  if (event.target.closest('button, .soul-touch-controls, .soul-mirror-note')) return;
  lookPointer = { id: event.pointerId, x: event.clientX, startX: event.clientX, startY: event.clientY, time: performance.now() };
  try { stage.setPointerCapture?.(event.pointerId); } catch { /* 指针已结束时忽略 */ }
  dismissControlGuide();
});
stage.addEventListener('pointermove', (event) => {
  if (!lookPointer || event.pointerId !== lookPointer.id) return;
  const width = Math.max(stage.clientWidth, 1);
  camera.angle += (event.clientX - lookPointer.x) / width * Math.PI * 1.2;
  lookPointer.x = event.clientX;
});
const endLook = (event) => {
  if (!lookPointer || event.pointerId !== lookPointer.id) return;
  const moved = Math.hypot(event.clientX - lookPointer.startX, event.clientY - lookPointer.startY);
  const isTap = event.type === 'pointerup' && moved < 10 && performance.now() - lookPointer.time < 350;
  lookPointer = null;
  if (isTap && !jumpscareActive) interactWithPortrait();
};
stage.addEventListener('pointerup', endLook);
stage.addEventListener('pointercancel', endLook);

enterLandscapeButton?.addEventListener('click', async () => {
  keys.clear();
  try {
    if (!document.fullscreenElement && stage.requestFullscreen) await stage.requestFullscreen();
    await screen.orientation?.lock?.('landscape');
  } catch {
    /* iOS 等不支持方向锁定的浏览器会继续显示横屏遮罩，用户旋转手机即可。 */
  }
});

const portraitOrientation = window.matchMedia('(orientation: portrait)');
portraitOrientation.addEventListener?.('change', () => keys.clear());

window.addEventListener('blur', () => keys.clear());
document.addEventListener('visibilitychange', () => {
  if (document.hidden) keys.clear();
});

context.imageSmoothingEnabled = false;
Promise.all(portraits.map((portrait) => {
  if (portrait.asset.complete && portrait.asset.naturalWidth) return Promise.resolve();
  return new Promise((resolve) => {
    portrait.asset.addEventListener('load', resolve, { once:true });
    portrait.asset.addEventListener('error', resolve, { once:true });
  });
})).then(() => {
  portraits.forEach(buildMarkedPortrait);
  requestAnimationFrame(frame);
});
};

// ---- admin.js
VBLegacyScripts["admin.js"] = function (window, document, localStorage, sessionStorage, location, setTimeout, clearTimeout, setInterval, clearInterval, requestAnimationFrame, cancelAnimationFrame) {
const accounts = [
  {
    id: "monitor",
    displayName: "班长",
    aliases: ["admin-07"],
    passwords: ["damao"],
    href: "pages/admin-monitor-dashboard.html"
  },
  {
    id: "art",
    displayName: "美术委员",
    aliases: ["qoisadjk"],
    passwords: ["inks"],
    href: "pages/admin-art-dashboard.html"
  },
  {
    id: "sports",
    displayName: "肖青",
    aliases: ["qx17"],
    passwords: ["m04"],
    href: "pages/admin-sports-dashboard.html"
  },
  {
    id: "info",
    displayName: "信息委员",
    aliases: ["quietarchive"],
    passwords: ["6D3F8A91"],
    href: "pages/admin-info-dashboard.html"
  }
];

const loginForm = document.querySelector("#adminLoginForm");
const usernameInput = document.querySelector("#adminUsername");
const passwordInput = document.querySelector("#adminPassword");
const message = document.querySelector("#adminMessage");
const adminState = document.querySelector("#adminState");
const loginPanel = document.querySelector("#loginPanel");
const loadingPanel = document.querySelector("#loadingPanel");
const loadingLine = document.querySelector("#loadingLine");
const loadingBar = document.querySelector("#loadingBar");

function adminText(key, fallback) {
  return window.gameI18n?.t(key, fallback) || fallback;
}

function localizedAdminHref(href) {
  if (window.gameI18n?.locale !== "fr") return href;
  const url = new URL(href, window.location.href);
  url.searchParams.set("lang", "fr");
  return url.href;
}

const loadingSteps = [
  { key: "main13.loading.verify", text: "正在验证账号权限...", width: "26%" },
  { key: "main13.loading.files", text: "正在读取后台文件列表...", width: "54%" },
  { key: "main13.loading.archive", text: "正在恢复只读镜像...", width: "78%" },
  { key: "main13.loading.open", text: "验证通过，正在打开后台...", width: "100%" }
];

function normalize(value) {
  return value.trim().toLowerCase();
}

function findAccount(username, password) {
  const normalizedUsername = normalize(username);
  const normalizedPassword = normalize(password);

  return accounts.find((account) => {
    const aliasMatched = account.aliases.some((alias) => normalize(alias) === normalizedUsername);
    const passwordMatched = account.passwords.some((item) => normalize(item) === normalizedPassword);

    return aliasMatched && passwordMatched;
  });
}

loginForm.addEventListener("submit", (event) => {
  event.preventDefault();

  const account = findAccount(usernameInput.value, passwordInput.value);

  if (!account) {
    adminState.textContent = adminText("main13.loginFailedState", "验证失败");
    message.textContent = adminText("main13.loginFailedMessage", "用户名或密码不正确。");
    passwordInput.value = "";
    passwordInput.focus();
    return;
  }

  sessionStorage.setItem("zt6AdminAccount", account.id);
  sessionStorage.setItem("zt6AdminDisplayName", account.displayName);
  adminState.textContent = adminText("main13.loginSuccessState", "验证通过");
  message.textContent = "";
  loginPanel.hidden = true;
  loadingPanel.hidden = false;

  loadingSteps.forEach((step, index) => {
    window.setTimeout(() => {
      loadingLine.textContent = adminText(step.key, step.text);
      loadingBar.style.width = step.width;
    }, index * 420);
  });

  window.setTimeout(() => {
    window.location.assign(localizedAdminHref(account.href));
  }, loadingSteps.length * 420 + 260);
});

usernameInput.focus();
};

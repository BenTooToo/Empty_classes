const windowCharacterScreenshot = "data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAACIAAAAiBAMAAADIaRbxAAAAMFBMVEUrPV3h0afv5b7j0bMuOEbVzrofM1A+Sli9wLJQXWSjpqjW1M5oc4U7SW+Cjp+zvcS7dbWBAAAACXBIWXMAAAsTAAALEwEAmpwYAAAB9klEQVR42jXSz2sTQRQH8HdYJhR2CusieF7/gu0QKHrJYSAUBNGwEAzoHMKKkMgeloTCQqkSWE/dQ0hILYiHQhuLnoLaOTSHRIzFsAfpLa2HSAil60motmSdyY8HszN8ePv2uzBAiKlpxLfEU9dN7YYBhGRM7VGvm9H0JCFSkpZlJV/RDYuIU8YUcpfzHP+cus+tHOcWEdKUdR0WpnvzpWEAlYXs2U6/rhjg5GkKAJBcjHWFMFwGSLhpZxBiGByLOfjsaBKeV1oXrB//VaSws4MT5L3wHax4Y6UrBDBFiuu9O3CpU8S/hJQgX94eozf8cZXB84di8hDWfx91nl1x/q+NXt8WPR+dfvO968l4UXj+QPQcArgyjKgwUZH/9SSwKQBDyGYwk2wNNxoO7jUaOyX8xxRvrQbq3iRQP1z6cRtXtKkU+LXN+lEUfUlsSrkVFA7bDNl5qrYXou47iKESOu3gqdx0oJoKT6OaezxczMHVNVAnsJYdpqeSranj5ncEbNvqCJF5guV46wLo0pU1TMx6gmKvjiC/tLsQv7Y8ooNQgQ3+c95TK4xKxW8juNdsz6UOIeAQ2I/6yVyqtsvEp5Biw0JovTwoy4Kn08x3XC+O40vf97c66U2ZZ7W+kxPXg2SS1v76W9mj51oteal0QrKfDG3F+A9ti9nNcqANQAAAAABJRU5ErkJggg==";
const classroomBlackboardStarScreenshot = "data:image/webp;base64,UklGRiYCAABXRUJQVlA4IBoCAAAwCwCdASpGAEYAPlUqkEajoqGhIUtQcAqJaQDRDlU6EfDXzMPKc+A9CUces4gwipsXSy2rri0XObqyh8qPSeUd4ypoyF3RJPSGCGqwjtAzL0zlzUCHL/gCzvzsYF8HybVv0AD+/mE0P5IDJhstIa4Qn//L0LF/9CptcaBSiLc99aRB+cGGF0RQw3fxOIsy7i7h/ghtjqEBVDWQhX+r/uNeMIh+/0comPTwI/j3t8XFQiqnI6AqlfxqkEtwZtNCVcoXQB78ICmmrM5IRrPds7Qswd06PR4LfoZgsjBU2L8CA/Rd3iw8VnkRjTxRT2N0Ob2P9l/dhe17shVqFIRusqQRtBL55kz575co7gztTkZvNIJfjxzqabqV0Wh15DoNvZ0cNZUlMuJz/ZAde3/vJV3fdJzrcUG0ATFafwYheMp9o+OPIFz7cTtOWmH7D5/bfXXyfonqOwTvxYryBoLhTMpVJYpJ4786hkObf5Rn9u+5L/qUNZ1qQqjAq+8E1n0mBbiytM2PuWSYiwD6WtbLizLUd+586KnddrOlA31urpjEuIGEHUvdAVfl/8qu+V6F/jxdCnJZJiA/99tHXEJhz0hkOxI4h1diUCXbuHrON9k5bbApu71vUhI11eVetogC425uwBhWJ/5iNIBVYuHle0xcneyadBEs2vW4TAlzIqKs9gjiqLibH76oRBg+qpTOfgV9lnMUitt/AAAA";

const searchRecords = [
  {
    title: "黑箱同城论坛",
    type: "黑箱百科",
    href: "pages/38-heixiang-forum-intro.html",
    keys: ["黑箱", "黑箱同城", "黑箱同城论坛","论坛"],
    text: "全球最知名的论坛网站，以都市传说、奇闻轶事闻名，不少故事至今仍有网友讨论。"
  },
  {
    title: "赫伊希尔委员会",
    type: "Extra",
    href: "pages/32-heysir-committee.html",
    keys: ["赫伊希尔委员会", "赫伊希尔", "托尔法典"]
  },
  {
    title: "请同学赶紧发送照片以便网站保存",
    type: "公告",
    href: "pages/03-photo-submit-notice.html",
    keys: ["公告", "本站公告"]
  },
  {
    title: "请勿散播谣言",
    type: "公告",
    href: "pages/04-stop-maintenance-notice.html",
    keys: ["公告", "本站公告"]
  },
  {
    title: "福安饭心理咨询服务推荐",
    type: "公告",
    href: "pages/26-fuanfan-counseling-notice.html",
    keys: ["福安饭", "福安家常饭馆","福安"]
  },
  {
    title: "班级相册",
    type: "相册",
    href: "pages/05-class-album.html",
    keys: ["班级相册", "相册","2015春游_湖边合照","照片","合照"]
  },
  {
    title: "折棠市",
    type: "黑箱百科",
    href: "pages/06-zhetang-six-intro.html",
    keys: ["折棠","折棠市","折棠6中","折棠市第六中学","梦想之乡"],
    text: "折棠市位于河南省，是一座生活节奏较慢的内陆小城。"
  },
  {
    title: "管理员登录",
    type: "站点入口",
    href: "admin.html",
    keys: ["管理员"]
  },
  {
    title: "错误",
    type: "权限错误",
    href: "pages/08-absence-correction.html",
    keys: ["林媛","缺席", "缺席名单"]
  },
  {
    title: "学生名单",
    type: "名单",
    href: "pages/09-student-roster.html",
    keys: ["体育委员","学生","名单","学生名单", "信息委员", "美术委员","班长"]
  },
  {
    title: "震惊，折棠6中优秀学生跳楼自杀",
    type: "娱乐新闻",
    href: "pages/39-liang-zhiyuan-news.html",
    keys: ["梁致远"],
    text: "原折棠市第六中学高三（7）班班长梁致远坠楼身亡，事件引发广泛讨论。"
  },
  {
    title: "折棠市再出300万大奖，两名中奖者竟是同班好友",
    type: "娱乐新闻",
    href: "pages/44-zhetang-lottery-friends-news.html",
    keys: ["魏兆", "方砚"],
    text: "继魏兆中得300万元后，折棠市第二位本地高额彩票中奖者方砚再次赢得300万元。"
  },
  {
    title: "截图",
    type: "照片",
    href: "pages/28-zhang-yuhang-call-record.html",
    keys: ["张宇航","admin","admin07","admin-07"]
  },
  {
    title: "林若萱",
    type: "黑箱百科",
    href: "pages/24-lin-ruoxuan-profile.html",
    keys: ["林若萱","青年艺术家联合展会","艺术家","河南省十大优秀青年","优秀青年"]
  },
  {
    title: "本2兔",
    type: "黑箱百科",
    href: "pages/27-ben2tu-profile.html",
    keys: ["本2兔", "本二兔", "ben2tu", "bilibili"]
  },
  {
    title: "大毛",
    type: "黑箱百科",
    href: "pages/46-damao-profile.html",
    keys: ["大毛", "狗", "狗名"]
  },
  {
    title: "哈希函数",
    type: "黑箱百科",
    href: "pages/30-hash-function-intro.html",
    keys: ["哈希", "哈希函数", "hash","哈希加密","哈希值"]
  },
  {
    title: "煎饼控制系统有限公司官方网站",
    type: "官网",
    href: "pages/35-pancake-control.html",
    keys: ["煎饼", "煎饼控制系统", "煎饼控制有限公司", "煎饼控制系统有限公司"]
  },
  {
    title: "突发",
    type: "娱乐新闻",
    href: "pages/25-lin-ruoxuan-news.html",
    keys: ["林若萱"]
  },
  {
    title: "班长和我的密码",
    type: "日记",
    href: "pages/10-info-diary-01.html",
    keys: ["许知夏"]
  },
  {
    title: "悬案：学校网站惊现幽灵少女",
    type: "娱乐新闻",
    href: "pages/29-ghost-girl-news.html",
    keys: ["幽灵","幽灵女孩", "悬案","幽灵少女"]
  },
 
  {
    title: "奥摩耶他降魂仪式，真的可以实现愿望",
    type: "黑箱论坛",
    href: "pages/31-omoyeta-ritual-thread.html",
    keys: ["奥摩耶他降魂仪式", "奥摩耶他", "降魂仪式","降魂"]
  },
  
  {
    title: "绐楀瓧_鍥惧儚缂撳瓨_0x07",
    type: "鏂囦欢绫诲瀷锛歠mg/x-绉佹湁",
    keys: ["窗下的花朵"],
    text: "鈿犳棫缂撳瓨涓嶅彲璇伙紝绱㈠紩鐗囨宸叉崯鍧忋€?",
    image: windowCharacterScreenshot,
    imageAlt: "主页截图中裁出的“窗”字"
  },
  {
    title: "鏁欏_star-map_04.dat",
    type: "application/x-鏈煡",
    href: null,
    keys: ["教室里的星星"],
    text: "鏄熷浘绱㈠紩宸叉崯鍧忥紝浠呭墿涓€鏉℃暀瀹よ褰曘€?",
    image: classroomBlackboardStarScreenshot,
    imageAlt: "教室合照中黑板上的粉笔星星"
  },
  {
    title: "life_record_deleted_11.bak",
    type: "鏂囦欢绫诲瀷锛氬凡鍒犻櫎",
    href: "pages/29-ghost-girl-news.html",
    keys: ["逝去的生命"],
    text: "璁板綍鐘舵€侊細00000000 / 鐢熷懡淇″彿涓㈠け銆?"
  },
  {
    title: "admin_override_tyrant.sys",
    type: "鏂囦欢绫诲瀷锛氭潈闄愭湭鐭?",
    href: "pages/09-student-roster.html",
    keys: ["冷血的暴君"],
    text: "鎷掔粷璁块棶銆傛帶鍒跺眰淇℃伅宸茶瑕嗙洊銆?"
  },
];

const form = document.querySelector("#siteSearch");
const input = document.querySelector("#searchInput");
const resultBox = document.querySelector("#searchResults");
const modal = document.querySelector("#searchModal");
const closeButton = document.querySelector("#closeSearchModal");
const searchI18nReady = window.gameI18n?.ready || Promise.resolve();
const usesForeignSearch = window.gameI18n?.locale === "fr";

const searchText = (key, fallback) => window.gameI18n?.t(key, fallback) ?? fallback;

function getActiveSearchRecords() {
  if (!usesForeignSearch) return searchRecords;
  const overrides = window.gameI18n?.get("search.recordOverrides", {}) || {};
  return searchRecords.map((record) => {
    const override = overrides[record.title];
    if (!override) return record;
    return {
      ...record,
      ...override,
      keys: [...record.keys, ...(Array.isArray(override.keys) ? override.keys : [])]
    };
  });
}

function normalize(value) {
  if (!usesForeignSearch) {
    return value.trim().toLowerCase();
  }
  return value
    .trim()
    .toLocaleLowerCase("fr")
    .replace(/œ/g, "oe")
    .replace(/æ/g, "ae")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/\s+/g, " ");
}

function tokenize(value) {
  return normalize(value)
    .split(/[^\p{L}\p{N}]+/u)
    .filter(Boolean);
}

function makeAcronym(value) {
  const ignoredWords = new Set([
    "a", "au", "aux", "d", "de", "des", "du", "en", "et",
    "l", "la", "le", "les", "un", "une"
  ]);

  return tokenize(value)
    .filter((word) => !ignoredWords.has(word))
    .map((word) => word[0])
    .join("");
}

function editDistance(left, right) {
  const distances = Array.from(
    { length: left.length + 1 },
    () => Array(right.length + 1).fill(0)
  );

  for (let leftIndex = 0; leftIndex <= left.length; leftIndex += 1) {
    distances[leftIndex][0] = leftIndex;
  }
  for (let rightIndex = 0; rightIndex <= right.length; rightIndex += 1) {
    distances[0][rightIndex] = rightIndex;
  }

  for (let leftIndex = 1; leftIndex <= left.length; leftIndex += 1) {
    for (let rightIndex = 1; rightIndex <= right.length; rightIndex += 1) {
      const substitutionCost = left[leftIndex - 1] === right[rightIndex - 1] ? 0 : 1;
      distances[leftIndex][rightIndex] = Math.min(
        distances[leftIndex][rightIndex - 1] + 1,
        distances[leftIndex - 1][rightIndex] + 1,
        distances[leftIndex - 1][rightIndex - 1] + substitutionCost
      );

      const isTransposition = leftIndex > 1
        && rightIndex > 1
        && left[leftIndex - 1] === right[rightIndex - 2]
        && left[leftIndex - 2] === right[rightIndex - 1];
      if (isTransposition) {
        distances[leftIndex][rightIndex] = Math.min(
          distances[leftIndex][rightIndex],
          distances[leftIndex - 2][rightIndex - 2] + 1
        );
      }
    }
  }

  return distances[left.length][right.length];
}

function matchesWord(word, queryWord) {
  if (word.includes(queryWord)) return true;
  if (queryWord.length < 4) return false;
  const allowedDistance = queryWord.length >= 8 ? 2 : 1;
  return editDistance(word, queryWord) <= allowedDistance;
}

function matchesForeignQuery(key, query) {
  const normalizedKey = normalize(key);
  if (normalizedKey === query || normalizedKey.includes(query)) return true;

  const keyWords = tokenize(normalizedKey);
  const queryWords = tokenize(query);
  if (!queryWords.length) return false;
  if (queryWords.length === 1 && makeAcronym(normalizedKey).startsWith(queryWords[0])) {
    return true;
  }
  return queryWords.every((queryWord) => {
    return keyWords.some((word) => matchesWord(word, queryWord));
  });
}

function matchesSearchKey(key, query) {
  return usesForeignSearch
    ? matchesForeignQuery(key, query)
    : normalize(key) === query;
}

function localizedSearchHref(href) {
  if (!href || !usesForeignSearch) return href;
  const url = new URL(href, window.location.href);
  url.searchParams.set("lang", "fr");
  return url.href;
}

function renderEmpty(message) {
  resultBox.innerHTML = `
    <p class="empty-result">${message}</p>
  `;
}

function renderResults(query, matches) {
  const items = matches.map((item) => `
    <li>
      ${item.href
        ? `<a href="${localizedSearchHref(item.href)}" target="_blank" rel="noopener">${item.title}</a>`
        : `<strong class="search-result-title">${item.title}</strong>`}
      <span>${item.type}</span>
      ${item.image ? `<img class="search-result-clue-image${item.image === windowCharacterScreenshot ? " is-rotated" : ""}" src="${item.image}" alt="${item.imageAlt || ""}">` : ""}
      ${item.text ? `<p>${item.text}</p>` : ""}
    </li>
  `).join("");

  resultBox.innerHTML = `
    <p class="result-summary">${usesForeignSearch
      ? `${searchText("search.summary.keyword", "Mot-clé :")} ${query} · ${matches.length} ${matches.length > 1
        ? searchText("search.summary.resultsPlural", "résultats")
        : searchText("search.summary.resultSingular", "résultat")}.`
      : `关键词：${query}，找到 ${matches.length} 条旧记录。`}</p>
    <ul class="result-list">${items}</ul>
  `;
}

function openModal() {
  modal.classList.add("is-open");
  modal.setAttribute("aria-hidden", "false");
  closeButton.focus();
}

function closeModal() {
  modal.classList.remove("is-open");
  modal.setAttribute("aria-hidden", "true");
  input.focus();
}

form.addEventListener("submit", async (event) => {
  event.preventDefault();

  await searchI18nReady;

  const query = normalize(input.value);
  if (!query) {
    renderEmpty(usesForeignSearch
      ? searchText(
        "search.emptyPrompt",
        "Veuillez saisir un mot-clé : nom, album ou ancien numéro d’enregistrement."
      )
      : "请输入关键词。支持姓名、相册名、旧记录编号。");
    openModal();
    return;
  }

  if (query === normalize("张雅琪")
    || (usesForeignSearch && matchesForeignQuery("Zhang Yaqi", query))) {
    try {
      window.localStorage.setItem("zhetang6_searched_zhang_yaqi_v1", "true");
    } catch {
      // 本地存储不可用时不影响搜索结果。
    }
  }

  const matches = getActiveSearchRecords().filter((record) => {
    return record.keys.some((key) => matchesSearchKey(key, query));
  });

  if (!matches.length) {
    renderEmpty(usesForeignSearch
      ? `${searchText("search.noResultsBefore", "Aucun enregistrement public trouvé pour «")}${query}${searchText(
        "search.noResultsAfter",
        " ». Essayez un ancien nom, numéro ou mot-clé de maintenance."
      )}`
      : `没有找到“${query}”的公开记录。请尝试更早的姓名、编号或维护记录关键词。`);
    openModal();
    return;
  }

  renderResults(query, matches);
  openModal();
});

closeButton.addEventListener("click", closeModal);

modal.addEventListener("click", (event) => {
  if (event.target === modal) {
    closeModal();
  }
});

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && modal.classList.contains("is-open")) {
    closeModal();
  }
});

const guestbookSubmit = document.querySelector("#guestbookSubmit");
const guestbookForm = document.querySelector("#guestbookCompose");
const guestbookToast = document.querySelector("#guestbookToast");
const guestbookToastMessage = guestbookToast?.querySelector("p");
const guestbookName = document.querySelector("#guestbookName");
const guestbookMessage = document.querySelector("#guestbookMessage");
const guestbookMessageList = document.querySelector("#guestbook .message-list");
const guestbookStorageKey = "zhetang6_guestbook_guest2094_v1";
let guestbookToastTimer;
let cachedGuestbookEntry = readCachedGuestbookEntry();

function showGuestbookToast(message) {
  if (!guestbookToast || !guestbookToastMessage) {
    return;
  }

  window.clearTimeout(guestbookToastTimer);
  guestbookToastMessage.textContent = message;
  guestbookToast.classList.add("is-visible");

  guestbookToastTimer = window.setTimeout(() => {
    guestbookToast.classList.remove("is-visible");
  }, 2800);
}

function readCachedGuestbookEntry() {
  try {
    const entry = JSON.parse(window.localStorage.getItem(guestbookStorageKey));
    if (!entry || typeof entry.message !== "string" || !entry.message.trim()) {
      return null;
    }
    return entry;
  } catch {
    return null;
  }
}

function formatGuestbookTime(timestamp) {
  const date = new Date(timestamp);
  const safeDate = Number.isNaN(date.getTime()) ? new Date() : date;
  const pad = (value) => String(value).padStart(2, "0");
  return `${safeDate.getFullYear()}-${pad(safeDate.getMonth() + 1)}-${pad(safeDate.getDate())} ${pad(safeDate.getHours())}:${pad(safeDate.getMinutes())}`;
}

function renderGuestbookEntry(entry) {
  if (!guestbookMessageList || guestbookMessageList.querySelector("[data-player-guestbook-entry]")) {
    return;
  }

  const article = document.createElement("article");
  const head = document.createElement("div");
  const author = document.createElement("strong");
  const guestId = document.createElement("span");
  const time = document.createElement("time");
  const message = document.createElement("p");

  article.className = "message";
  article.dataset.playerGuestbookEntry = "true";
  head.className = "message-head";
  author.className = "message-author";
  guestId.className = "message-id";

  const anonymousName = searchText("school.guestbook.anonymous", "匿名");
  author.textContent = String(entry.nickname || anonymousName).trim() || anonymousName;
  guestId.textContent = "guest2094";
  time.textContent = formatGuestbookTime(entry.createdAt);
  time.dateTime = entry.createdAt;
  message.textContent = entry.message;

  head.append(author, guestId, time);
  article.append(head, message);
  guestbookMessageList.appendChild(article);
}

function publishGuestbookEntry() {
  if (cachedGuestbookEntry) {
    try {
      window.localStorage.setItem("zhetang6_guestbook_second_attempt_v1", "true");
    } catch {
      // 本地存储不可用时不影响留言次数限制。
    }
    showGuestbookToast(searchText(
      "school.guestbook.alreadyPublished",
      "你已经发表一次观点了，请给其他同学留点位置奥"
    ));
    return;
  }

  const message = guestbookMessage?.value.trim() || "";
  if (!message) {
    showGuestbookToast(searchText("school.guestbook.emptyMessage", "请输入留言内容。"));
    guestbookMessage?.focus();
    return;
  }

  cachedGuestbookEntry = {
    nickname: guestbookName?.value.trim() || searchText("school.guestbook.anonymous", "匿名"),
    message,
    createdAt: new Date().toISOString()
  };

  try {
    window.localStorage.setItem(guestbookStorageKey, JSON.stringify(cachedGuestbookEntry));
  } catch {
    // 即使浏览器禁用了本地存储，本次会话仍保持只能发表一次。
  }

  renderGuestbookEntry(cachedGuestbookEntry);
  if (guestbookMessage) guestbookMessage.value = "";
  showGuestbookToast(searchText("school.guestbook.success", "留言发表成功。"));
}

if (cachedGuestbookEntry) {
  renderGuestbookEntry(cachedGuestbookEntry);
}

if (guestbookSubmit) {
  guestbookSubmit.addEventListener("click", publishGuestbookEntry);
}

if (guestbookForm) {
  guestbookForm.addEventListener("submit", (event) => {
    event.preventDefault();
    publishGuestbookEntry();
  });
}

const photoPreviewTriggers = document.querySelectorAll(".photo-preview-trigger");
const photoLightbox = document.querySelector("#photoLightbox");
const photoLightboxImage = document.querySelector("#photoLightboxImage");
let activePhotoPreviewTrigger;

function openPhotoLightbox(photo) {
  if (!photoLightbox || !photoLightboxImage) {
    return;
  }

  activePhotoPreviewTrigger = photo;
  photoLightboxImage.src = photo.currentSrc || photo.src;
  photoLightboxImage.alt = photo.alt;
  photoLightbox.classList.add("is-open");
  photoLightbox.setAttribute("aria-hidden", "false");
  document.body.classList.add("photo-lightbox-open");
  photoLightbox.focus();
}

function closePhotoLightbox() {
  if (!photoLightbox || !photoLightboxImage) {
    return;
  }

  photoLightbox.classList.remove("is-open");
  photoLightbox.setAttribute("aria-hidden", "true");
  document.body.classList.remove("photo-lightbox-open");
  photoLightboxImage.removeAttribute("src");
  activePhotoPreviewTrigger?.focus();
}

photoPreviewTriggers.forEach((photo) => {
  photo.addEventListener("click", () => {
    openPhotoLightbox(photo);
  });

  photo.addEventListener("keydown", (event) => {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      openPhotoLightbox(photo);
    }
  });
});

if (photoLightbox) {
  photoLightbox.addEventListener("click", (event) => {
    if (event.target === photoLightbox) {
      closePhotoLightbox();
    }
  });
}

document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && photoLightbox?.classList.contains("is-open")) {
    closePhotoLightbox();
  }
});

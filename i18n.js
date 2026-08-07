(() => {
  const STORAGE_KEY = "empty-classes-language";
  const supportedLocales = new Set(["zh-CN", "fr"]);
  const scriptUrl = new URL(document.currentScript.src, window.location.href);

  function normalizeLocale(value) {
    const locale = String(value || "").toLowerCase();
    if (locale === "fr" || locale.startsWith("fr-")) return "fr";
    if (locale === "zh" || locale === "zh-cn" || locale.startsWith("zh-hans")) return "zh-CN";
    return "";
  }

  const queryLocale = normalizeLocale(new URLSearchParams(window.location.search).get("lang"));
  let savedLocale = "";
  try {
    savedLocale = normalizeLocale(window.localStorage.getItem(STORAGE_KEY));
  } catch {
    // Local storage is optional; the query parameter remains authoritative.
  }

  const locale = supportedLocales.has(queryLocale)
    ? queryLocale
    : supportedLocales.has(savedLocale)
      ? savedLocale
      : "zh-CN";
  const messages = {};

  if (queryLocale) {
    try {
      window.localStorage.setItem(STORAGE_KEY, queryLocale);
    } catch {
      // The selected language still applies to the current page.
    }
  }

  function t(key, fallback = "") {
    return typeof messages[key] === "string" ? messages[key] : fallback;
  }

  function get(key, fallback = null) {
    return Object.prototype.hasOwnProperty.call(messages, key) ? messages[key] : fallback;
  }

  function preserveLocaleInLinks(root = document) {
    if (locale === "zh-CN") return;
    root.querySelectorAll("a[href]").forEach((link) => {
      const rawHref = link.getAttribute("href") || "";
      if (!rawHref || rawHref.startsWith("#")) return;

      try {
        const url = new URL(rawHref, window.location.href);
        const isSameLocation = url.protocol === "file:"
          ? window.location.protocol === "file:"
          : url.origin === window.location.origin;
        if (!isSameLocation || !url.pathname.toLowerCase().endsWith(".html")) return;
        url.searchParams.set("lang", locale);
        link.href = url.href;
      } catch {
        // Invalid or unsupported links keep their original target.
      }
    });
  }

  function translateDocument(root = document) {
    root.querySelectorAll("[data-i18n]").forEach((element) => {
      element.textContent = t(element.dataset.i18n, element.textContent);
    });
    root.querySelectorAll("[data-i18n-aria-label]").forEach((element) => {
      element.setAttribute("aria-label", t(
        element.dataset.i18nAriaLabel,
        element.getAttribute("aria-label") || ""
      ));
    });
    root.querySelectorAll("[data-i18n-title]").forEach((element) => {
      element.setAttribute("title", t(
        element.dataset.i18nTitle,
        element.getAttribute("title") || ""
      ));
    });
    root.querySelectorAll("[data-i18n-placeholder]").forEach((element) => {
      element.setAttribute("placeholder", t(
        element.dataset.i18nPlaceholder,
        element.getAttribute("placeholder") || ""
      ));
    });
    root.querySelectorAll("[data-i18n-alt]").forEach((element) => {
      element.setAttribute("alt", t(
        element.dataset.i18nAlt,
        element.getAttribute("alt") || ""
      ));
    });
    root.querySelectorAll("[data-i18n-value]").forEach((element) => {
      element.value = t(element.dataset.i18nValue, element.value || "");
    });
    root.querySelectorAll("[data-i18n-text-map]").forEach((container) => {
      const textMap = get(container.dataset.i18nTextMap, {});
      if (!textMap || typeof textMap !== "object") return;
      const walker = document.createTreeWalker(container, NodeFilter.SHOW_TEXT);
      const textNodes = [];
      while (walker.nextNode()) textNodes.push(walker.currentNode);
      textNodes.forEach((node) => {
        if (node.parentElement?.closest("script, style, template")) return;
        const source = node.nodeValue.trim();
        const leadingSpace = node.nodeValue.match(/^\s*/)?.[0] || "";
        const trailingSpace = node.nodeValue.match(/\s*$/)?.[0] || "";
        if (typeof textMap[source] === "string") {
          node.nodeValue = `${leadingSpace}${textMap[source]}${trailingSpace}`;
          return;
        }
        let translated = source;
        Object.entries(textMap)
          .filter(([needle, replacement]) => needle.length >= 2
            && typeof replacement === "string"
            && translated.includes(needle))
          .sort(([left], [right]) => right.length - left.length)
          .forEach(([needle, replacement]) => {
            translated = translated.split(needle).join(replacement);
          });
        if (translated !== source) {
          node.nodeValue = `${leadingSpace}${translated}${trailingSpace}`;
        }
      });
    });
    root.querySelectorAll("[data-i18n-attribute-map]").forEach((container) => {
      const attributeMap = get(container.dataset.i18nAttributeMap, {});
      if (!attributeMap || typeof attributeMap !== "object") return;
      const elements = [container, ...container.querySelectorAll("*")];
      elements.forEach((element) => {
        ["aria-label", "placeholder", "alt", "title"].forEach((attribute) => {
          const source = element.getAttribute?.(attribute);
          if (source && typeof attributeMap[source] === "string") {
            element.setAttribute(attribute, attributeMap[source]);
          }
        });
      });
    });
  }

  function loadFileBundle(bundle) {
    return new Promise((resolve, reject) => {
      const script = document.createElement("script");
      script.src = new URL(`locales/${locale}/${bundle}.js`, scriptUrl).href;
      script.onload = () => {
        script.remove();
        resolve();
      };
      script.onerror = () => {
        script.remove();
        reject(new Error(`Unable to load local bundle: ${bundle}`));
      };
      document.head.appendChild(script);
    });
  }

  async function loadMessages() {
    document.documentElement.lang = locale;
    if (locale === "zh-CN") return;

    const bundles = (document.documentElement.dataset.i18nBundles || "common")
      .split(",")
      .map((bundle) => bundle.trim())
      .filter(Boolean);
    let loadedBundleCount = 0;

    await Promise.all(bundles.map(async (bundle) => {
      try {
        if (window.location.protocol === "file:") {
          await loadFileBundle(bundle);
          Object.assign(messages, window.EMPTY_CLASSES_FILE_TRANSLATIONS || {});
        } else {
          const response = await fetch(
            new URL(`locales/${locale}/${bundle}.json`, scriptUrl),
            { cache: "no-store" }
          );
          if (!response.ok) throw new Error(`HTTP ${response.status}`);
          Object.assign(messages, await response.json());
        }
        loadedBundleCount += 1;
      } catch (error) {
        console.error(`Unable to load translation bundle: ${bundle}`, error);
      }
    }));

    if (loadedBundleCount === 0) {
      document.documentElement.lang = "zh-CN";
      return;
    }
    translateDocument();
    preserveLocaleInLinks();
  }

  const ready = loadMessages();
  window.gameI18n = { locale, ready, t, get, translateDocument, preserveLocaleInLinks };
})();

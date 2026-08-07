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

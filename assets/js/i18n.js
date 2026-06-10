/* ============================================================
   i18n — tiny ES/EN switcher.
   Each page defines window.PAGE_DICT = { es: {...}, en: {...} }.
   Elements opt in with data-i18n="key" (text) or data-i18n-html="key".
   Charts re-render by listening to the "langchange" event.
   ============================================================ */
(function () {
  const stored = localStorage.getItem("esmart-lang");
  window.LANG = (stored === "en" || stored === "es") ? stored : "es";

  function apply() {
    const dict = (window.PAGE_DICT || {})[window.LANG] || {};
    document.documentElement.lang = window.LANG;
    document.querySelectorAll("[data-i18n]").forEach(node => {
      const key = node.getAttribute("data-i18n");
      if (dict[key] !== undefined) node.textContent = dict[key];
    });
    document.querySelectorAll("[data-i18n-html]").forEach(node => {
      const key = node.getAttribute("data-i18n-html");
      if (dict[key] !== undefined) node.innerHTML = dict[key];
    });
    document.querySelectorAll(".lang-toggle button").forEach(b => {
      b.classList.toggle("active", b.dataset.lang === window.LANG);
    });
  }

  window.setLang = function (lang) {
    window.LANG = lang;
    localStorage.setItem("esmart-lang", lang);
    apply();
    document.dispatchEvent(new Event("langchange"));
  };

  /* helper used by page scripts: t("key") */
  window.t = function (key) {
    const dict = (window.PAGE_DICT || {})[window.LANG] || {};
    return dict[key] !== undefined ? dict[key] : key;
  };

  document.addEventListener("DOMContentLoaded", () => {
    document.querySelectorAll(".lang-toggle button").forEach(b => {
      b.addEventListener("click", () => setLang(b.dataset.lang));
    });
    apply();
  });
})();

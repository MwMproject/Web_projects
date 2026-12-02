/* MABASI — moteur i18n FR / EN / DE
   Chargé avant main.js sur toutes les pages.
   - Détecte la langue du navigateur au premier chargement
   - Stocke le choix dans localStorage
   - Applique les traductions via data-i18n / data-i18n-html / data-i18n-[attr]
   - Crée le switcher FR | EN | DE dans le header
*/
(() => {
  "use strict";

  const LANGS = ["fr", "en", "de"];
  const LABELS = { fr: "FR", en: "EN", de: "DE" };
  const cache = {};

  /* ---- Détection de la langue ---- */
  function detectLang() {
    const saved = localStorage.getItem("lang");
    if (saved && LANGS.includes(saved)) return saved;
    const nav = (navigator.language || "en").toLowerCase().slice(0, 2);
    return LANGS.includes(nav) ? nav : "en";
  }

  let currentLang = detectLang();

  /* ---- Chargement du JSON ---- */
  async function loadLang(lang) {
    if (cache[lang]) return cache[lang];
    try {
      const r = await fetch(`assets/i18n/${lang}.json`);
      if (!r.ok) throw new Error(r.status);
      cache[lang] = await r.json();
    } catch {
      cache[lang] = {};
    }
    return cache[lang];
  }

  /* ---- Résolution d'une clé "section.key" ---- */
  function t(strings, lang) {
    const parts = strings.split(".");
    let v = lang;
    for (const p of parts) {
      v = v && v[p];
    }
    return typeof v === "string" ? v : null;
  }

  /* ---- Application des traductions dans le DOM ---- */
  function applyLang(strings) {
    document.documentElement.lang = currentLang;

    document.querySelectorAll("[data-i18n]").forEach((el) => {
      const v = t(el.dataset.i18n, strings);
      if (v === null) return;
      if (el.children.length > 0) {
        // Élément avec des enfants (ex: label + input) : on met à jour
        // uniquement le premier nœud texte pour ne pas supprimer l'input
        const tn = [...el.childNodes].find((n) => n.nodeType === Node.TEXT_NODE && n.textContent.trim());
        if (tn) tn.textContent = v + " ";
      } else {
        el.textContent = v;
      }
    });

    document.querySelectorAll("[data-i18n-html]").forEach((el) => {
      const v = t(el.dataset.i18nHtml, strings);
      if (v !== null) el.innerHTML = v;
    });

    /* data-i18n-placeholder, data-i18n-title, data-i18n-aria-label … */
    ["placeholder", "title", "aria-label"].forEach((attr) => {
      const ds = "i18n-" + attr;
      document.querySelectorAll(`[data-${ds}]`).forEach((el) => {
        const v = t(
          el.dataset[ds.replace(/-([a-z])/g, (_, c) => c.toUpperCase())],
          strings,
        );
        if (v !== null) el.setAttribute(attr, v);
      });
    });

    /* Mettre à jour le switcher */
    document.querySelectorAll(".lang-btn").forEach((btn) => {
      btn.classList.toggle("active", btn.dataset.lang === currentLang);
      btn.setAttribute(
        "aria-pressed",
        String(btn.dataset.lang === currentLang),
      );
    });
  }

  /* ---- Changement de langue ---- */
  async function setLang(lang) {
    currentLang = lang;
    localStorage.setItem("lang", lang);
    const strings = await loadLang(lang);
    applyLang(strings);
    document.dispatchEvent(new CustomEvent("langchange", { detail: lang }));
  }

  /* ---- Création du switcher dans le header ---- */
  function buildSwitcher() {
    const nav = document.getElementById("main-nav");
    if (!nav) return;
    const sw = document.createElement("div");
    sw.className = "lang-switcher";
    sw.setAttribute("aria-label", "Language");
    LANGS.forEach((lang) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.className = "lang-btn";
      btn.dataset.lang = lang;
      btn.textContent = LABELS[lang];
      btn.setAttribute("aria-pressed", String(lang === currentLang));
      btn.addEventListener("click", () => setLang(lang));
      sw.appendChild(btn);
    });
    nav.appendChild(sw);
  }

  /* ---- Init ---- */
  async function init() {
    buildSwitcher();
    const strings = await loadLang(currentLang);
    applyLang(strings);
    document.dispatchEvent(new CustomEvent("langchange", { detail: currentLang }));
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  /* Exposer setLang pour create.js */
  window.i18n = {
    setLang,
    t: (key) => t(key, cache[currentLang] || {}),
    getLang: () => currentLang,
  };
})();

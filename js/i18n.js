/* ==========================================================================
   Arqam Textile — languages
   The site is written in English. Each other language lives in js/lang/<code>.js
   as a list of "English text": "translation" pairs, loaded only when chosen.
   Anything missing from a list simply shows in English.
   ========================================================================== */

const LANGS = [
  { code: "en", name: "English", en: "English", short: "EN" },
  { code: "ar", name: "العربية", en: "Arabic", short: "ع", dir: "rtl", font: "Noto+Naskh+Arabic:wght@400;500;600;700" },
  { code: "fil", name: "Filipino", en: "Filipino", short: "FIL" },
  { code: "hi", name: "हिन्दी", en: "Hindi", short: "हि", font: "Noto+Sans+Devanagari:wght@400;500;600;700" },
  { code: "bn", name: "বাংলা", en: "Bangla", short: "বা", font: "Noto+Sans+Bengali:wght@400;500;600;700" },
  { code: "ur", name: "اردو", en: "Urdu", short: "اُ", dir: "rtl", font: "Noto+Naskh+Arabic:wght@400;500;600;700" },
];
const LANG_VERSION = 10; // bump with the ?v= numbers in index.html
const LANG_KEY = "arqam-lang";
const I18N = {};
let LANG = "en";

/** Translate an English string. {name} placeholders are filled from vars. */
function t(s, vars) {
  let out = (LANG !== "en" && I18N[LANG] && I18N[LANG][s]) || s;
  if (vars) out = out.replace(/\{(\w+)\}/g, (m, k) => (k in vars ? vars[k] : m));
  return out;
}

const langInfo = (code) => LANGS.find((l) => l.code === code) || LANGS[0];

/** The saved language, or the phone's language if we have it, else English. */
function preferredLang() {
  try { const saved = localStorage.getItem(LANG_KEY); if (saved && langInfo(saved).code === saved) return saved; } catch {}
  for (const l of navigator.languages || [navigator.language || "en"]) {
    const base = String(l).toLowerCase().split("-")[0];
    const code = base === "tl" ? "fil" : base;
    if (LANGS.some((x) => x.code === code)) return code;
  }
  return "en";
}

function loadLangFiles(code) {
  const info = langInfo(code);
  if (info.font && !document.querySelector(`link[data-font="${code}"]`)) {
    const link = document.createElement("link");
    link.rel = "stylesheet"; link.dataset.font = code;
    link.href = `https://fonts.googleapis.com/css2?family=${info.font}&display=swap`;
    document.head.append(link);
  }
  if (code === "en" || I18N[code]) return Promise.resolve();
  return new Promise((resolve) => {
    const s = document.createElement("script");
    s.src = `js/lang/${code}.js?v=${LANG_VERSION}`;
    s.onload = s.onerror = () => resolve();
    document.head.append(s);
  });
}

/** Switch language: loads its words and font, then sets <html lang dir>. */
async function setLang(code, remember = true) {
  code = langInfo(code).code;
  await loadLangFiles(code);
  LANG = code;
  document.documentElement.lang = code;
  document.documentElement.dir = langInfo(code).dir || "ltr";
  if (remember) try { localStorage.setItem(LANG_KEY, code); } catch {}
}

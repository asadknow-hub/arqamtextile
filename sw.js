/* Arqam Textile service worker: makes the site installable and usable offline.
   Pages and files are fetched fresh from the network first, so customers always
   see the latest prices; the saved copy is used only when there is no signal.
   Bump VERSION when releasing, to clear old saved copies. */
const VERSION = "arqam-v10";
const SHELL = [
  "./", "index.html", "manifest.webmanifest",
  "css/styles.css?v=10", "js/i18n.js?v=10", "js/brand.js?v=10", "js/data.js?v=10", "js/app.js?v=10",
  "js/lang/ar.js?v=10", "js/lang/fil.js?v=10", "js/lang/hi.js?v=10", "js/lang/bn.js?v=10", "js/lang/ur.js?v=10",
  "icons/icon-192.png", "icons/icon-512.png", "icons/apple-touch-icon.png", "icons/favicon-32.png",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(SHELL)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys()
      .then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  const req = e.request;
  if (req.method !== "GET") return;
  const url = new URL(req.url);
  const sameOrigin = url.origin === location.origin;
  const isFont = url.hostname === "fonts.googleapis.com" || url.hostname === "fonts.gstatic.com";
  if (!sameOrigin && !isFont) return; // maps, WhatsApp etc. go straight to the network

  if (isFont) {
    // Fonts never change: use the saved copy, fetch once.
    e.respondWith(caches.match(req).then((hit) => hit || fetch(req).then((res) => {
      const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); return res;
    })));
    return;
  }

  // Network first, saved copy when offline.
  e.respondWith(
    fetch(req).then((res) => {
      if (res.ok) { const copy = res.clone(); caches.open(VERSION).then((c) => c.put(req, copy)); }
      return res;
    }).catch(() =>
      caches.match(req).then((hit) => hit || (req.mode === "navigate" ? caches.match("index.html") : Response.error()))
    )
  );
});

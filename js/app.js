/* ==========================================================================
   Arqam Textile — storefront app
   A small hash-routed single-page store: home, collections, product pages,
   cart drawer (saved in localStorage) and WhatsApp checkout.
   All visible text goes through t() (js/i18n.js) so it can be translated.
   WhatsApp messages to the shop stay in English.
   ========================================================================== */
(() => {
  "use strict";

  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => [...root.querySelectorAll(sel)];
  const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
  const money = (n) => `<bdi>${STORE.currency} ${Number(n).toLocaleString("en-AE", { minimumFractionDigits: n % 1 ? 2 : 0, maximumFractionDigits: 2 })}</bdi>`;
  const moneyText = (n) => money(n).replace(/<\/?bdi>/g, "");
  const byId = (id) => PRODUCTS.find((p) => p.id === id);
  const colOf = (handle) => COLLECTIONS.find((c) => c.handle === handle);
  const waLink = (text) => `https://wa.me/${STORE.whatsapp}${text ? `?text=${encodeURIComponent(text)}` : ""}`;
  const tel = (s) => `<a href="tel:${STORE.phone.replace(/\s/g, "")}" dir="ltr">${esc(s)}</a>`;
  const te = (s, vars) => esc(t(s, vars)); // translated and escaped

  /* ---------- Garment silhouettes (masks over the fabric texture) ---------- */
  const SHAPES = {
    shirt: "M30 10 L42 6 L50 18 L58 6 L70 10 L92 30 L82 44 L73 37 L73 94 L27 94 L27 37 L18 44 L8 30 Z",
    tee: "M32 10 L42 7 Q50 15 58 7 L68 10 L92 28 L83 42 L73 36 L73 94 L27 94 L27 36 L17 42 L8 28 Z",
    trousers: "M28 6 L72 6 L76 94 L57 94 L50 34 L43 94 L24 94 Z",
    shorts: "M24 22 L76 22 L82 74 L56 78 L50 50 L44 78 L18 74 Z",
    skirt: "M33 10 L67 10 L68 22 L84 90 L16 90 L32 22 Z",
    blazer: "M30 8 L42 5 L50 34 L58 5 L70 8 L88 22 L90 74 L78 74 L75 42 L75 95 L25 95 L25 42 L22 74 L10 74 L12 22 Z",
    coat: "M31 6 L42 4 L50 26 L58 4 L69 6 L86 20 L90 66 L79 67 L75 40 L76 97 L24 97 L25 40 L21 67 L10 66 L14 20 Z",
    hoodie: "M36 14 Q50 -2 64 14 L84 22 L93 66 L81 68 L74 40 L74 93 L26 93 L26 40 L19 68 L7 66 L16 22 Z",
    tie: "M44 4 L56 4 L59 12 L54 17 L63 78 L50 96 L37 78 L46 17 L41 12 Z",
    sock: "M36 4 L60 4 L60 60 L84 74 Q94 84 84 94 L52 94 Q36 94 36 78 Z",
    gown: "M36 6 L64 6 L72 18 L95 44 L83 54 L74 43 L86 96 L14 96 L26 43 L17 54 L5 44 L28 18 Z",
    belt: "M4 40 L96 40 L96 60 L4 60 Z M66 34 L84 34 L84 66 L66 66 Z",
  };
  const shapeUrl = (name) =>
    `url('data:image/svg+xml,${encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><path fill-rule="evenodd" d="${SHAPES[name]}"/></svg>`)}')`;

  /** Product image: a garment cut from the fabric, or a fabric bolt. */
  function pimg(p, colorIdx = 0, view = "front") {
    const c = (p.colors[colorIdx] || p.colors[0])[1];
    const tex = `tex tex-${p.tex}`;
    if (p.shape && view !== "detail") {
      return `<div class="pimg" style="background:${tint(c)}">
        <div class="pimg__garment-wrap"><div class="pimg__garment ${tex}" style="--c:${c};--shape:${shapeUrl(p.shape)}"></div></div>
      </div>`;
    }
    const zoom = view === "detail" ? "background-size:200% 200%,200% 200%,200% 200%;" : "";
    return `<div class="pimg"><div class="pimg__bolt ${tex}" style="--c:${c};${zoom}"></div></div>`;
  }
  // Soft background for garment shots, mixed from the product colour.
  const tint = (c) => `color-mix(in srgb, ${c} 10%, #eef0f3)`;

  /* ---------- Cart (localStorage) ---------- */
  const CART_KEY = "arqam-cart-v1";
  let cart = [];
  try { cart = JSON.parse(localStorage.getItem(CART_KEY)) || []; } catch { cart = []; }
  cart = cart.filter((l) => byId(l.id));
  const saveCart = () => { try { localStorage.setItem(CART_KEY, JSON.stringify(cart)); } catch {} renderCart(); };
  const lineKey = (l) => `${l.id}|${l.color}|${l.size || ""}`;
  const cartCount = () => cart.reduce((n, l) => n + l.qty, 0);
  const cartTotal = () => cart.reduce((n, l) => n + byId(l.id).price * l.qty, 0);

  function addToCart(id, color = 0, size = null, qty = 1) {
    const p = byId(id);
    if (!p) return;
    if (p.sizes && !size) size = p.sizes[Math.min(2, p.sizes.length - 1)];
    const entry = { id, color, size, qty };
    const found = cart.find((l) => lineKey(l) === lineKey(entry));
    if (found) found.qty += qty; else cart.push(entry);
    saveCart();
    const badge = $("#cartCount");
    badge.classList.remove("bump"); void badge.offsetWidth; badge.classList.add("bump");
    openDrawer("cart");
  }

  function renderCart() {
    $("#cartCount").textContent = cartCount();
    $("#tabCount").textContent = cartCount();
    $("#tabCount").hidden = !cartCount();
    const body = $("#cartBody"), foot = $("#cartFoot"), ship = $("#cartShip");
    if (!cart.length) {
      ship.innerHTML = "";
      foot.innerHTML = "";
      body.innerHTML = `<div class="cart-empty"><h3>${te("Your cart is empty")}</h3><p>${te("Browse fabrics and uniforms to get started.")}</p>
        <a href="#/collections/all" class="btn" data-close>${te("Start shopping")}</a></div>`;
      return;
    }
    const total = cartTotal();
    const left = STORE.freeDeliveryFrom - total;
    ship.innerHTML = (left > 0 ? t("You're <strong>{amount}</strong> away from free delivery in the UAE.", { amount: money(left) }) : `<strong>${te("You've unlocked free delivery.")}</strong>`) +
      `<div class="bar"><i style="width:${Math.min(100, (total / STORE.freeDeliveryFrom) * 100)}%"></i></div>`;
    body.innerHTML = cart.map((l, i) => {
      const p = byId(l.id);
      return `<div class="line">
        <a href="#/products/${p.id}" data-close>${pimg(p, l.color)}</a>
        <div>
          <a href="#/products/${p.id}" class="line__title" data-close>${te(p.name)}</a>
          <div class="line__meta">${te(p.colors[l.color][0])}${l.size ? ` · <bdi>${esc(l.size)}</bdi>` : ""} · ${money(p.price)} / ${te(p.unit)}</div>
          <div class="line__row">
            <div><div class="qty qty--sm">
              <button data-qty="${i}" data-d="-1" aria-label="${te("Decrease quantity")}">−</button>
              <input value="${l.qty}" data-qty-input="${i}" inputmode="numeric" aria-label="${te("Quantity")}">
              <button data-qty="${i}" data-d="1" aria-label="${te("Increase quantity")}">+</button>
            </div></div>
            <div><strong>${money(p.price * l.qty)}</strong><button class="line__remove" data-remove="${i}">${te("Remove")}</button></div>
          </div>
        </div>
      </div>`;
    }).join("");
    foot.innerHTML = `
      <div class="drawer__total"><span>${te("Subtotal")}</span><span>${money(total)}</span></div>
      <small>${te("Prices include VAT. Delivery and bulk discounts are confirmed with your order.")}</small>
      <a class="btn btn--wa btn--block" href="${waLink(orderMessage())}" target="_blank" rel="noopener">${WA_ICON} ${te("Order on WhatsApp")}</a>
      <a class="btn btn--ghost btn--block" href="#/wholesale" data-close>${te("Request a bulk quote")}</a>`;
  }

  function orderMessage() {
    const lines = cart.map((l) => {
      const p = byId(l.id);
      return `• ${p.name} (${p.colors[l.color][0]}${l.size ? `, ${l.size}` : ""}) × ${l.qty} ${p.unit}${l.qty > 1 ? "s" : ""} = ${moneyText(p.price * l.qty)}`;
    });
    return `Hello ${STORE.name}, I'd like to order:\n\n${lines.join("\n")}\n\nSubtotal: ${moneyText(cartTotal())}\n\nName:\nDelivery address:`;
  }

  $("#cartBody").addEventListener("click", (e) => {
    const q = e.target.closest("[data-qty]");
    const r = e.target.closest("[data-remove]");
    if (q) {
      const l = cart[+q.dataset.qty];
      l.qty = Math.max(1, l.qty + +q.dataset.d);
      saveCart();
    } else if (r) {
      cart.splice(+r.dataset.remove, 1);
      saveCart();
    }
  });
  $("#cartBody").addEventListener("change", (e) => {
    const inp = e.target.closest("[data-qty-input]");
    if (!inp) return;
    cart[+inp.dataset.qtyInput].qty = Math.max(1, parseInt(inp.value, 10) || 1);
    saveCart();
  });

  /* ---------- Drawers, search, toast ---------- */
  const overlay = $("#overlay");
  let lastFocus = null;
  function openDrawer(id) {
    closeAll();
    lastFocus = document.activeElement;
    const d = $("#" + id);
    overlay.hidden = false;
    d.classList.add("open");
    d.setAttribute("aria-hidden", "false");
    document.body.style.overflow = "hidden";
    setTimeout(() => $(".icon-btn", d)?.focus(), 50);
  }
  function closeAll() {
    $$(".drawer.open").forEach((d) => { d.classList.remove("open"); d.setAttribute("aria-hidden", "true"); });
    overlay.hidden = true;
    $("#search").hidden = true;
    document.body.style.overflow = "";
    closeLangMenu();
    closeTikTok();
  }
  function closeAndRestore() { closeAll(); lastFocus?.focus?.(); }

  $("#cartBtn").addEventListener("click", () => openDrawer("cart"));
  $("#cartClose").addEventListener("click", closeAndRestore);
  $("#menuBtn").addEventListener("click", () => openDrawer("mobileNav"));
  $("#menuClose").addEventListener("click", closeAndRestore);
  overlay.addEventListener("click", closeAndRestore);
  document.addEventListener("keydown", (e) => { if (e.key === "Escape") closeAndRestore(); });
  document.addEventListener("click", (e) => { if (e.target.closest("[data-close]")) closeAll(); });

  function buildMobileNav() {
    $("#mobileNavLinks").innerHTML = $$("#nav a").map((a) => `<a href="${a.getAttribute("href")}" data-close>${esc(a.textContent)}</a>`).join("");
    if (installMenuWanted) addInstallMenuLink();
  }

  // Search
  const openSearch = () => {
    closeAll();
    $("#search").hidden = false;
    document.body.style.overflow = "hidden";
    $("#searchInput").value = "";
    renderSearch("");
    setTimeout(() => $("#searchInput").focus(), 30);
  };
  $("#searchBtn").addEventListener("click", openSearch);
  $("#tabSearch").addEventListener("click", openSearch);
  $("#tabCart").addEventListener("click", () => openDrawer("cart"));
  $("#searchClose").addEventListener("click", closeAll);
  $("#searchInput").addEventListener("input", (e) => renderSearch(e.target.value));
  $("#searchResults").addEventListener("click", (e) => {
    const term = e.target.closest("[data-term]");
    if (term) { $("#searchInput").value = t(term.dataset.term); renderSearch(term.dataset.term); }
    if (e.target.closest("a")) closeAll();
  });
  function renderSearch(q) {
    q = q.trim().toLowerCase();
    const out = $("#searchResults");
    if (!q) {
      out.innerHTML = `<p class="search__hint">${te("Popular:")} ${["cotton", "blazer", "polo", "dry-fit", "lab coat", "check"].map((x) => `<button data-term="${x}">${te(x)}</button>`).join("")}</p>`;
      return;
    }
    // Match the English words and the words in the chosen language.
    const hits = PRODUCTS.filter((p) => {
      const words = [p.name, p.desc, colOf(p.collection).title, ...Object.values(p.specs || {}), ...p.colors.map((c) => c[0])];
      return [...words, ...words.map((w) => t(w))].join(" ").toLowerCase().includes(q) || t(q) !== q && words.join(" ").toLowerCase().includes(t(q).toLowerCase());
    });
    out.innerHTML = hits.length
      ? `<p class="muted">${hits.length === 1 ? te("1 result") : te("{n} results", { n: hits.length })}</p><div class="grid">${hits.map(card).join("")}</div>`
      : `<p class="empty">${te("No results for “{q}”.", { q })} ${te("Try “cotton” or “uniform”.")} <a class="link" href="${waLink(`Hi, do you have ${q}?`)}" target="_blank" rel="noopener">${te("Ask us on WhatsApp")}</a></p>`;
  }

  let toastTimer;
  function toast(msg) {
    const el = $("#toast");
    el.textContent = msg;
    el.classList.add("show");
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => el.classList.remove("show"), 2600);
  }

  /* ---------- Shared bits ---------- */
  const WA_ICON = `<svg viewBox="0 0 32 32" aria-hidden="true"><path fill="currentColor" d="M16 3a13 13 0 0 0-11.2 19.6L3 29l6.6-1.7A13 13 0 1 0 16 3Zm5.8 15.7c-.3-.2-1.9-.9-2.2-1s-.5-.2-.7.2-.8 1-1 1.2-.4.2-.7 0a8.7 8.7 0 0 1-4.3-3.8c-.3-.6.3-.5.9-1.7.1-.2 0-.4 0-.5l-1-2.4c-.3-.6-.5-.5-.7-.5h-.6c-.2 0-.6.1-.9.4a3.7 3.7 0 0 0-1.2 2.8c0 1.6 1.2 3.2 1.3 3.4s2.3 3.5 5.6 4.9c2.1.9 2.9 1 4 .8.6-.1 1.9-.8 2.2-1.5s.3-1.4.2-1.5-.3-.2-.6-.4Z"/></svg>`;
  const ICONS = {
    truck: `<svg viewBox="0 0 24 24"><path d="M3 6h11v10H3zM14 9h4l3 3v4h-7"/><circle cx="7" cy="17" r="2"/><circle cx="17" cy="17" r="2"/></svg>`,
    scissors: `<svg viewBox="0 0 24 24"><circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M20 4 8.1 15.9M14.5 14.5 20 20M8.1 8.1 12 12"/></svg>`,
    needle: `<svg viewBox="0 0 24 24"><path d="M4 20 19 5M16 4l4 4M7 13c-3 0-4 2-4 4M12 21c0-3-1-4-3-4"/></svg>`,
    box: `<svg viewBox="0 0 24 24"><path d="M3 7l9-4 9 4-9 4-9-4ZM3 7v10l9 4 9-4V7M12 11v10"/></svg>`,
    pin: `<svg viewBox="0 0 24 24"><path d="M12 21s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12Z"/><circle cx="12" cy="9" r="2.5"/></svg>`,
    phone: `<svg viewBox="0 0 24 24"><path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2Z"/></svg>`,
    clock: `<svg viewBox="0 0 24 24"><circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/></svg>`,
    mail: `<svg viewBox="0 0 24 24"><rect x="3" y="5" width="18" height="14" rx="2"/><path d="m3 7 9 6 9-6"/></svg>`,
    chat: `<svg viewBox="0 0 24 24"><path d="M4 5h16v11H9l-5 4V5Z"/></svg>`,
  };

  const TT_ICON = `<svg class="tt-icon" viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12.53.02c1.31-.02 2.61-.01 3.91-.02.08 1.53.63 3.09 1.75 4.17 1.12 1.11 2.7 1.62 4.24 1.79v4.03c-1.44-.05-2.89-.35-4.2-.97-.57-.26-1.1-.59-1.62-.93-.01 2.92.01 5.84-.02 8.75-.08 1.4-.54 2.79-1.35 3.94-1.31 1.92-3.58 3.17-5.91 3.21-1.43.08-2.86-.31-4.08-1.03-2.02-1.19-3.44-3.37-3.65-5.71-.02-.5-.03-1-.01-1.49.18-1.9 1.12-3.72 2.58-4.96 1.66-1.44 3.98-2.13 6.15-1.72.02 1.48-.04 2.96-.04 4.44-.99-.32-2.15-.23-3.02.37-.63.41-1.11 1.04-1.36 1.75-.21.51-.15 1.07-.14 1.61.24 1.64 1.82 3.02 3.5 2.87 1.12-.01 2.19-.66 2.77-1.61.19-.33.4-.67.41-1.06.1-1.79.06-3.57.07-5.36.01-4.03-.01-8.05.02-12.07z"/></svg>`;
  const ttProfile = () => `https://www.tiktok.com/@${STORE.tiktok}`;
  const hasTikTok = () => STORE.tiktok && typeof TIKTOK_VIDEOS !== "undefined" && TIKTOK_VIDEOS.length;
  const ttVideos = () => TIKTOK_VIDEOS.map((v) => (typeof v === "string" ? { id: v } : v));

  /** Real videos from the shop's TikTok. Covers are stored on the site; the
      TikTok player only loads when someone taps a video. */
  function tiktokSection(extraClass = "") {
    if (!hasTikTok()) return "";
    const vids = ttVideos(), n = vids.length;
    return `<section class="section tiktok ${extraClass}"><div class="container">
      <div class="section__head">
        <div><span class="eyebrow">${te("On TikTok")} · <bdi>@${esc(STORE.tiktok)}</bdi></span><h2>${te("Real videos from our shop")}</h2>
          <p>${te("New stock, uniforms and fabrics, filmed at our shop and warehouse in Ajman. Tap a video to watch it here.")}</p></div>
        <a class="btn btn--tiktok" href="${ttProfile()}" target="_blank" rel="noopener">${TT_ICON} ${te("Follow us on TikTok")}</a>
      </div>
      <div class="tt-strip">${vids.map((v, i) => `<div class="tt-card"${v.still ? "" : ` data-tt-live="${esc(v.id)}"`}>
        <img src="assets/img/tiktok/${esc(v.id)}.webp" alt="" loading="lazy" width="540" height="720">
        <button type="button" class="tt-card__btn" data-tt="${i}" aria-label="${te("Play video {n} of {total}", { n: i + 1, total: n })}"><span class="tt-card__play" aria-hidden="true"></span></button>
        <span class="tt-card__logo" aria-hidden="true">${TT_ICON}</span></div>`).join("")}</div>
    </div></section>`;
  }

  // Silent looping videos in the tiles, using TikTok's embed player. Each tile keeps
  // its cover picture until TikTok says the video is playing, so if TikTok won't play
  // it (blocked, slow connection) the visitor still sees the picture.
  const TT_LOOP = "autoplay=1&muted=1&loop=1&controls=0&progress_bar=0&play_button=0&volume_control=0&fullscreen_button=0&timestamp=0&music_info=0&description=0&rel=0&native_context_menu=0&closed_caption=0";
  let ttObserver = null;
  const ttSend = (frame, type) => { try { frame.contentWindow.postMessage({ type, "x-tiktok-player": true }, "*"); } catch {} };
  function startTikTokLoops() {
    ttObserver?.disconnect();
    const tiles = $$("[data-tt-live]");
    const calm = matchMedia("(prefers-reduced-motion: reduce)").matches || navigator.connection?.saveData;
    if (!tiles.length || calm || !("IntersectionObserver" in window)) return;
    ttObserver = new IntersectionObserver((entries) => entries.forEach((en) => {
      const tile = en.target;
      let frame = $("iframe", tile);
      if (en.isIntersecting && !frame) {
        frame = document.createElement("iframe");
        frame.src = `https://www.tiktok.com/player/v1/${tile.dataset.ttLive}?${TT_LOOP}`;
        frame.title = t("TikTok video");
        frame.allow = "autoplay; encrypted-media";
        frame.tabIndex = -1;
        frame.setAttribute("aria-hidden", "true");
        frame.className = "tt-card__video";
        $("img", tile).after(frame);
      } else if (frame) {
        ttSend(frame, en.isIntersecting ? "play" : "pause");
      }
    }), { rootMargin: "150px" });
    tiles.forEach((el) => ttObserver.observe(el));
  }
  window.addEventListener("message", (e) => {
    if (e.origin !== "https://www.tiktok.com") return;
    let d = e.data;
    if (typeof d === "string") { try { d = JSON.parse(d); } catch { return; } }
    if (!d || !d["x-tiktok-player"]) return;
    const frame = $$(".tt-card__video").find((f) => f.contentWindow === e.source);
    if (!frame) return;
    if (d.type === "onPlayerReady") { ttSend(frame, "mute"); ttSend(frame, "play"); }
    if (d.type === "onStateChange" && d.value === 1) frame.closest(".tt-card").classList.add("is-playing");
    if (d.type === "onPlayerError") frame.remove(); // keep the cover picture
  });

  // Video player popup (TikTok's own embedded player)
  let ttIdx = 0;
  function openTikTok(i) {
    const vids = ttVideos(), n = vids.length;
    ttIdx = (i + n) % n;
    const id = vids[ttIdx].id;
    $("#ttFrame").innerHTML = `<iframe src="https://www.tiktok.com/embed/v2/${id}" title="${te("TikTok video")}" allow="autoplay; encrypted-media; fullscreen; picture-in-picture" allowfullscreen></iframe>`;
    $("#ttOpen").href = `${ttProfile()}/video/${id}`;
    $("#ttCount").textContent = `${ttIdx + 1} / ${n}`;
    if ($("#ttModal").hidden) { lastFocus = document.activeElement; $("#ttModal").hidden = false; document.body.style.overflow = "hidden"; $("#ttClose").focus(); }
  }
  function closeTikTok() {
    if ($("#ttModal").hidden) return;
    $("#ttFrame").innerHTML = "";
    $("#ttModal").hidden = true;
    document.body.style.overflow = "";
  }
  document.addEventListener("click", (e) => { const c = e.target.closest("[data-tt]"); if (c) openTikTok(+c.dataset.tt); });
  $("#ttPrev").addEventListener("click", () => openTikTok(ttIdx - 1));
  $("#ttNext").addEventListener("click", () => openTikTok(ttIdx + 1));
  $("#ttClose").addEventListener("click", closeAndRestore);
  $("#ttModal").addEventListener("click", (e) => { if (e.target.id === "ttModal") closeAndRestore(); });
  document.addEventListener("keydown", (e) => {
    if ($("#ttModal").hidden) return;
    const back = document.documentElement.dir === "rtl" ? "ArrowRight" : "ArrowLeft";
    if (e.key === "ArrowLeft" || e.key === "ArrowRight") openTikTok(ttIdx + (e.key === back ? -1 : 1));
  });

  function priceHtml(p, exact = false) {
    const sale = p.compareAt && p.compareAt > p.price;
    return `<div class="price">
      <span class="price__now${sale ? " on-sale" : ""}">${p.shape && !exact ? `${te("From")} ` : ""}${money(p.price)}</span>
      ${sale ? `<span class="price__was">${money(p.compareAt)}</span>` : ""}
      <span class="price__unit">/ ${te(p.unit)}</span>
    </div>`;
  }

  function card(p) {
    const sale = p.compareAt && p.compareAt > p.price;
    const badge = sale ? `<span class="card__badge card__badge--sale">${te("Save {n}%", { n: Math.round((1 - p.price / p.compareAt) * 100) })}</span>`
      : p.badge ? `<span class="card__badge">${te(p.badge)}</span>` : "";
    return `<article class="card">
      <div class="card__media">
        ${badge}
        <a href="#/products/${p.id}" aria-label="${te(p.name)}">${pimg(p)}</a>
        <button class="btn btn--light card__quick" data-add="${p.id}">${p.sizes ? te("Quick add") : te("Add to cart")}</button>
      </div>
      <div class="card__body">
        <div class="card__vendor">${te(colOf(p.collection).title)}</div>
        <h3 class="card__title"><a href="#/products/${p.id}">${te(p.name)}</a></h3>
        ${priceHtml(p)}
        <div class="card__swatches">${p.colors.slice(0, 5).map((c) => `<span class="dot" title="${te(c[0])}" style="background:${c[1]}"></span>`).join("")}</div>
      </div>
    </article>`;
  }

  document.addEventListener("click", (e) => {
    const b = e.target.closest("[data-add]");
    if (b) { e.preventDefault(); addToCart(b.dataset.add); toast(t("Added {name} to cart", { name: t(byId(b.dataset.add).name) })); }
  });

  /* ---------- Announcement bar ---------- */
  const announcements = () => [
    t("Free delivery across the UAE on orders over {amount}", { amount: money(STORE.freeDeliveryFrom) }),
    te("Back-to-school uniforms now in stock · Custom logos & embroidery"),
    te("Wholesale pricing for schools, companies and tailors"),
  ];
  let annIdx = 0;
  const ann = $("#announce");
  const renderAnnounce = () => { ann.innerHTML = `<span>${announcements()[annIdx]}</span>`; };
  setInterval(() => {
    const s = $("span", ann);
    s.style.opacity = 0;
    setTimeout(() => { annIdx = (annIdx + 1) % 3; s.innerHTML = announcements()[annIdx]; s.style.opacity = 1; }, 400);
  }, 4500);

  $("#waFloat").href = $("#tabWa").href = waLink(`Hello ${STORE.name}, I have a question.`);

  /* ---------- Pages ---------- */
  function homePage() {
    const featured = ["combed-cotton-poplin", "school-blazer", "staff-polo", "girls-pinafore", "gabardine-suiting", "team-jersey", "lab-coat", "graduation-gown"].map(byId);
    const years = new Date().getFullYear() - STORE.since;
    const steps = [
      ["cotton", "Open cotton boll on the plant", "Cotton", "Fibre is picked from the ripe cotton boll, cleaned and baled."],
      ["spinning", "Yarn running through machines in a spinning mill", "Spinning", "Fibres are drawn out and twisted into yarn on high-speed spindles."],
      ["weaving", "Weaver working at an industrial loom", "Weaving", "Looms interlace the yarn, warp and weft, into woven fabric."],
      ["cutting", "Tailor cutting fabric with scissors and a tape measure", "Cutting", "Fabric is measured, marked and cut to the garment pattern."],
      ["stitching", "Garment workers at sewing machines", "Stitching", "Sewing lines assemble shirts, trousers and uniforms piece by piece."],
      ["embroidery", "Multi-head embroidery machine", "Embroidery", "Multi-head machines stitch logos, crests and names."],
    ];
    return `
    <section class="hero">
      <span class="hero__corner hero__corner--tl" aria-hidden="true"></span>
      <span class="hero__corner hero__corner--br" aria-hidden="true"></span>
      <div class="container hero__grid">
        <div>
          <span class="eyebrow">${te("Ajman · United Arab Emirates")}</span>
          <h1>${t("Quality fabric, <em>tailored</em> for every uniform.")}</h1>
          <p>${te("Fabrics by the metre, school uniforms, uniforms for staff and workers, sportswear and accessories. Retail and wholesale from our shop and warehouse in Ajman's New Industrial Area.")}</p>
          <div class="hero__ctas">
            <a href="#/collections/all" class="btn">${te("Shop the collection")}</a>
            <a href="#/wholesale" class="btn btn--ghost">${te("Bulk & school orders")}</a>
          </div>
          <div class="hero__stats">
            <div><strong>${years > 0 ? te("{n}+ yrs", { n: years }) : te("Est. {year}", { year: STORE.since })}</strong><span>${te("Trading in the UAE")}</span></div>
            <div><strong>${PRODUCTS.length}+</strong><span>${te("Fabrics & styles")}</span></div>
            <div><strong>7</strong><span>${te("Emirates delivered")}</span></div>
          </div>
        </div>
        <div class="hero__art">
          <figure class="hero__photo"><img src="assets/img/hero-fabric-shelves.webp" alt="${te("Shelves stacked with fabric bolts in many colours")}" width="1500" height="1125" fetchpriority="high"></figure>
          <div class="hero__chip tex tex-check" style="--c:#2f4f7a" aria-hidden="true"></div>
          <div class="hero__tag"><strong>${te("Cut to order")}</strong>${te("Any length, from 1 metre")}</div>
        </div>
      </div>
    </section>

    <section class="section--tight">
      <div class="container trust">
        <div class="trust__item"><div class="trust__icon">${ICONS.truck}</div><div><strong>${te("UAE-wide delivery")}</strong><span>${t("Free over {amount}", { amount: money(STORE.freeDeliveryFrom) })}</span></div></div>
        <div class="trust__item"><div class="trust__icon">${ICONS.scissors}</div><div><strong>${te("Cut by the metre")}</strong><span>${te("Buy exactly what you need")}</span></div></div>
        <div class="trust__item"><div class="trust__icon">${ICONS.needle}</div><div><strong>${te("Logos & embroidery")}</strong><span>${te("For schools and companies")}</span></div></div>
        <div class="trust__item"><div class="trust__icon">${ICONS.box}</div><div><strong>${te("Wholesale stock")}</strong><span>${te("Warehouse in Ajman")}</span></div></div>
      </div>
    </section>

    <section class="section" style="padding-top:24px">
      <div class="container">
        <div class="section__head">
          <div><span class="eyebrow">${te("Collections")}</span><h2>${te("Shop by category")}</h2></div>
          <a href="#/collections/all" class="link">${te("View all products")}</a>
        </div>
        <div class="collections">${COLLECTIONS.map(collectionTile).join("")}</div>
      </div>
    </section>

    ${tiktokSection("section--sand")}

    <section class="section section--dark">
      <div class="container">
        <div class="section__head">
          <div><span class="eyebrow">${te("Inside the textile industry")}</span><h2>${te("From cotton field to finished uniform")}</h2>
          <p>${te("Every metre on our shelves starts long before it reaches Ajman. This is how fabric is made, and how it becomes the uniforms we supply.")}</p></div>
        </div>
        <div class="process">${steps.map(([img, alt, h, p], i) => `<figure class="pstep"><img src="assets/img/process-${img}.webp" alt="${te(alt)}" loading="lazy" width="900" height="1125">
            <figcaption class="pstep__body"><span class="pstep__num">0${i + 1}</span><h3>${te(h)}</h3><p>${te(p)}</p></figcaption></figure>`).join("")}</div>
      </div>
    </section>

    <section class="section section--sand">
      <div class="container">
        <div class="section__head">
          <div><span class="eyebrow">${te("Featured")}</span><h2>${te("Customer favourites")}</h2><p>${te("Our most-ordered fabrics and uniforms this season.")}</p></div>
          <a href="#/collections/all" class="link">${te("Shop all")}</a>
        </div>
        <div class="grid">${featured.map(card).join("")}</div>
      </div>
    </section>

    <section class="photoband">
      <img src="assets/img/band-fabric-rolls-factory.webp" alt="${te("Rows of fabric rolls in a textile factory")}" loading="lazy" width="2000" height="857">
      <div class="container photoband__inner">
        <span class="eyebrow">${te("Wholesale & trade")}</span>
        <h2>${te("Fabric by the roll, for every order size.")}</h2>
        <p>${te("From a few metres for a tailor to full rolls for garment makers, schools and companies, stocked at our warehouse in Ajman's New Industrial Area.")}</p>
        <div class="hero__ctas">
          <a href="#/wholesale" class="btn btn--light">${te("Wholesale enquiries")}</a>
          <a href="${waLink(`Hello ${STORE.name}, I'd like your fabric price list.`)}" target="_blank" rel="noopener" class="btn btn--outline-light">${te("Ask on WhatsApp")}</a>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container split">
        <div class="split__art">
          <img src="assets/img/gallery-sewing-line.webp" alt="${te("Garment worker sewing at a production line")}" loading="lazy" width="1100" height="733">
          <div class="split__art-card">
            <div class="tex tex-check" style="--c:#6b2730"></div>
            <div><strong>${te("Your school's colours")}</strong><div class="muted" style="font-size:14px">${te("Custom checks, stripes and crests from 100 pieces")}</div></div>
          </div>
        </div>
        <div>
          <span class="eyebrow">${te("For schools")}</span>
          <h2>${te("Complete uniform programmes, from one supplier.")}</h2>
          <p class="muted">${te("We supply the fabric and make the uniform: shirts, trousers, pinafores, blazers, PE kits, ties and socks, in your school's colours and with your crest.")}</p>
          <ul class="checklist">
            <li>${te("Size sets for KG to Grade 12, plus staff uniforms")}</li>
            <li>${te("Embroidered or printed logos and house colours")}</li>
            <li>${te("Matching fabric held in stock for re-orders")}</li>
            <li>${te("Delivery to schools across the seven emirates")}</li>
          </ul>
          <a href="#/wholesale" class="btn">${te("Request a school quote")}</a>
        </div>
      </div>
    </section>

    <section class="section section--sand">
      <div class="container">
        <div class="section__head"><div><span class="eyebrow">${te("How it works")}</span><h2>${te("Ordering is easy")}</h2></div></div>
        <div class="steps">
          <div class="step"><h3>${te("Browse")}</h3><p>${te("Pick fabrics or uniforms online, or visit our Ajman shop to see and feel the range.")}</p></div>
          <div class="step"><h3>${te("Add to cart")}</h3><p>${te("Choose colours, sizes and quantities. Fabric is priced per metre.")}</p></div>
          <div class="step"><h3>${te("Confirm on WhatsApp")}</h3><p>${te("Send your cart in one tap. We confirm stock, delivery and any bulk discount.")}</p></div>
          <div class="step"><h3>${te("Receive")}</h3><p>${te("Collect from the shop or get it delivered anywhere in the UAE.")}</p></div>
        </div>
      </div>
    </section>

    <section class="section">
      <div class="container">
        <div class="band">
          <div class="tex tex-pique" style="--c:#2FA2D9"></div>
          <div>
            <h2>${te("Get our wholesale price list.")}</h2>
            <p>${te("Message us on WhatsApp for the latest fabric and uniform prices, new arrivals and back-to-school offers.")}</p>
          </div>
          <form class="newsletter" id="newsletter">
            <input name="name" required placeholder="${te("Your name or business")}" aria-label="${te("Your name or business")}">
            <button class="btn btn--light" type="submit">${te("Get it on WhatsApp")}</button>
          </form>
        </div>
      </div>
    </section>`;
  }

  function collectionTile(c) {
    const count = PRODUCTS.filter((p) => p.collection === c.handle).length;
    const body = `<div class="ctile__body"><h3>${te(c.title)}</h3><p>${te(c.blurb)}</p><span class="ctile__cta">${te("Shop {n} items", { n: count })}</span></div>`;
    if (c.img) {
      return `<a class="ctile ctile--photo" href="#/collections/${c.handle}">
        <img class="ctile__img" src="${c.img}" alt="${te(c.imgAlt || "")}" loading="lazy">${body}
      </a>`;
    }
    const garment = c.shape ? `<div class="ctile__garment"><div class="tex tex-${c.tex}" style="--c:${c.c1};--shape:${shapeUrl(c.shape)}"></div></div>` : "";
    const bg = c.shape
      ? `<div class="ctile__bg" style="background:linear-gradient(135deg, ${c.c2}, color-mix(in srgb, ${c.c2}, #000 35%))"></div>`
      : `<div class="tex tex-${c.tex}" style="--c:${c.c1}"></div>`;
    return `<a class="ctile" href="#/collections/${c.handle}">${bg}${garment}${body}</a>`;
  }

  function collectionPage(handle, params) {
    const col = colOf(handle);
    const title = col ? col.title : "All products";
    const blurb = col ? col.blurb : "Every fabric, uniform and accessory we stock.";
    const sort = params.get("sort") || "featured";
    let items = PRODUCTS.filter((p) => !col || p.collection === handle);
    const sorters = {
      featured: () => 0,
      "price-asc": (a, b) => a.price - b.price,
      "price-desc": (a, b) => b.price - a.price,
      "name": (a, b) => t(a.name).localeCompare(t(b.name), LANG),
    };
    items = [...items].sort(sorters[sort] || sorters.featured);
    return `
    <section class="page-head"><div class="container">
      <div class="crumbs"><a href="#/">${te("Home")}</a> / ${col ? `<a href="#/collections/all">${te("Shop")}</a> / ` : ""}${te(title)}</div>
      <h1>${te(title)}</h1><p>${te(blurb)}</p>
    </div></section>
    <section class="container">
      <div class="toolbar">
        <div class="chips">
          <a class="chip${!col ? " active" : ""}" href="#/collections/all">${te("All")}</a>
          ${COLLECTIONS.map((c) => `<a class="chip${c.handle === handle ? " active" : ""}" href="#/collections/${c.handle}">${te(c.title)}</a>`).join("")}
        </div>
        <div class="toolbar__right">
          <span>${te("{n} products", { n: items.length })}</span>
          <select class="select" id="sort" aria-label="${te("Sort products")}">
            ${[["featured", "Featured"], ["price-asc", "Price: low to high"], ["price-desc", "Price: high to low"], ["name", "Alphabetical"]]
              .map(([v, l]) => `<option value="${v}"${v === sort ? " selected" : ""}>${te(l)}</option>`).join("")}
          </select>
        </div>
      </div>
      ${items.length ? `<div class="grid">${items.map(card).join("")}</div>` : `<p class="empty">${te("Nothing here yet.")}</p>`}
    </section>
    <div style="height:80px"></div>`;
  }

  function productPage(id) {
    const p = byId(id);
    if (!p) return notFound();
    const col = colOf(p.collection);
    const related = PRODUCTS.filter((x) => x.collection === p.collection && x.id !== p.id).slice(0, 4);
    const views = ["front", "detail"];
    return `
    <div class="container">
      <div class="crumbs" style="padding-top:28px"><a href="#/">${te("Home")}</a> / <a href="#/collections/${col.handle}">${te(col.title)}</a> / ${te(p.name)}</div>
      <div class="pdp" id="pdp" data-id="${p.id}">
        <div class="pdp__gallery">
          <div class="pdp__thumbs">${views.map((v, i) => `<button class="pdp__thumb${i ? "" : " active"}" data-view="${v}" aria-label="${v === "detail" ? te("Fabric close-up") : te("Main view")}">${pimg(p, 0, v)}</button>`).join("")}</div>
          <div class="pdp__main" id="pdpMain">${pimg(p, 0, "front")}</div>
        </div>
        <div class="pdp__info">
          <span class="eyebrow">${te(col.title)}</span>
          <h1>${te(p.name)}</h1>
          ${priceHtml(p, true)}
          <div class="pdp__tax">${te("VAT included.")} ${p.unit === "metre" ? te(p.moq || "") : te("Bulk pricing available for 25+ pieces.")}</div>

          <div class="opt">
            <span class="opt__label">${te("Colour:")} <span id="colorName">${te(p.colors[0][0])}</span></span>
            <div class="opt__colors">${p.colors.map((c, i) => `<button class="opt__color${i ? "" : " active"}" data-color="${i}" style="background:${c[1]}" aria-label="${te(c[0])}"></button>`).join("")}</div>
          </div>
          ${p.sizes ? `<div class="opt">
            <span class="opt__label">${te("Size:")} <bdi id="sizeName">${esc(p.sizes[0])}</bdi></span>
            <div class="opt__sizes">${p.sizes.map((s, i) => `<button class="opt__size${i ? "" : " active"}" data-size="${esc(s)}" dir="ltr">${esc(s)}</button>`).join("")}</div>
          </div>` : ""}
          <div class="opt">
            <span class="opt__label">${te("Quantity")} <span>(${te(p.unit + "s")})</span></span>
            <div class="pdp__buy">
              <div class="qty"><button data-step="-1" aria-label="${te("Decrease")}">−</button><input id="pdpQty" value="${p.unit === "metre" ? 5 : 1}" inputmode="numeric" aria-label="${te("Quantity")}"><button data-step="1" aria-label="${te("Increase")}">+</button></div>
              <button class="btn" id="pdpAdd">${te("Add to cart")}</button>
            </div>
            <a class="btn btn--wa btn--block" id="pdpWa" target="_blank" rel="noopener">${WA_ICON} ${te("Ask about this on WhatsApp")}</a>
          </div>
          <div class="buybar" id="buybar" aria-hidden="true">
            <div class="buybar__info"><strong>${te(p.name)}</strong><span>${money(p.price)} / ${te(p.unit)}</span></div>
            <button class="btn" type="button" id="buybarAdd" tabindex="-1">${te("Add to cart")}</button>
          </div>
          <div class="pdp__note">${te("In stock at our Ajman warehouse · Ready for collection or delivery")}</div>

          <details class="acc" open><summary>${te("Description")}</summary><div class="acc__body">${te(p.desc)}</div></details>
          <details class="acc"><summary>${te("Specifications")}</summary><div class="acc__body">
            <table class="specs">${Object.entries(p.specs).map(([k, v]) => `<tr><th>${te(k)}</th><td>${te(v)}</td></tr>`).join("")}</table>
          </div></details>
          <details class="acc"><summary>${te("Delivery & collection")}</summary><div class="acc__body">
            ${t("Collect from our shop in {address}, or have it delivered anywhere in the UAE. Delivery is free on orders over {amount}. Bulk and custom orders are scheduled with you when you order.", { address: te(STORE.address), amount: money(STORE.freeDeliveryFrom) })}
          </div></details>
          <details class="acc"><summary>${te("Bulk & custom orders")}</summary><div class="acc__body">
            ${p.sizes ? `${t("Not sure of the size? See our <a class=\"link\" href=\"#/size-guide\">size guide</a>.")} ` : ""}${te("Ordering for a school, company or team? We offer tiered pricing, logo embroidery and printing, and custom colours.")} <a class="link" href="#/wholesale">${te("Request a quote")}</a>
          </div></details>
        </div>
      </div>
      ${related.length ? `<section style="padding-bottom:80px">
        <div class="section__head"><h2>${te("You may also like")}</h2></div>
        <div class="grid">${related.map(card).join("")}</div>
      </section>` : ""}
    </div>`;
  }

  function bindProductPage() {
    const root = $("#pdp");
    if (!root) return;
    const p = byId(root.dataset.id);
    const state = { color: 0, size: p.sizes ? p.sizes[0] : null, view: "front" };
    const qty = $("#pdpQty");
    const updateWa = () => {
      $("#pdpWa").href = waLink(`Hello ${STORE.name}, I'm interested in ${p.name} (${p.colors[state.color][0]}${state.size ? `, size ${state.size}` : ""}), quantity ${qty.value} ${p.unit}s. Is it available?`);
    };
    const redraw = () => {
      $("#pdpMain").innerHTML = pimg(p, state.color, state.view);
      $$(".pdp__thumb").forEach((b) => { b.innerHTML = pimg(p, state.color, b.dataset.view); b.classList.toggle("active", b.dataset.view === state.view); });
      updateWa();
    };
    root.addEventListener("click", (e) => {
      const c = e.target.closest("[data-color]");
      const s = e.target.closest("[data-size]");
      const v = e.target.closest("[data-view]");
      const st = e.target.closest("[data-step]");
      if (c) {
        state.color = +c.dataset.color;
        $$(".opt__color").forEach((b) => b.classList.toggle("active", b === c));
        $("#colorName").textContent = t(p.colors[state.color][0]);
        redraw();
      } else if (s) {
        state.size = s.dataset.size;
        $$(".opt__size").forEach((b) => b.classList.toggle("active", b === s));
        $("#sizeName").textContent = state.size;
        updateWa();
      } else if (v) {
        state.view = v.dataset.view;
        redraw();
      } else if (st) {
        qty.value = Math.max(1, (parseInt(qty.value, 10) || 1) + +st.dataset.step);
        updateWa();
      }
    });
    qty.addEventListener("change", () => { qty.value = Math.max(1, parseInt(qty.value, 10) || 1); updateWa(); });
    $("#pdpAdd").addEventListener("click", () => addToCart(p.id, state.color, state.size, Math.max(1, parseInt(qty.value, 10) || 1)));
    $("#buybarAdd").addEventListener("click", () => $("#pdpAdd").click());
    // On phones, show a sticky "Add to cart" bar once the main button scrolls out of view.
    if ("IntersectionObserver" in window) {
      const bar = $("#buybar");
      new IntersectionObserver(([en]) => {
        const show = !en.isIntersecting && en.boundingClientRect.top < 0;
        bar.classList.toggle("show", show);
        bar.setAttribute("aria-hidden", String(!show));
      }).observe($("#pdpAdd"));
    }
    updateWa();
  }

  function wholesalePage() {
    return `
    <section class="page-head"><div class="container">
      <div class="crumbs"><a href="#/">${te("Home")}</a> / ${te("Wholesale")}</div>
      <h1>${te("Wholesale & bulk orders")}</h1>
      <p>${te("Supplying schools, companies, hotels, clinics, sports clubs and tailoring shops across the UAE with fabric and finished uniforms.")}</p>
    </div></section>
    <section class="section" style="padding-top:48px"><div class="container info-grid">
      <div>
        <span class="eyebrow">${te("Why order in bulk with us")}</span>
        <h2 style="font-size:34px">${te("One partner from fabric roll to finished uniform.")}</h2>
        <figure class="photo-card"><img src="assets/img/gallery-loom-floor.webp" alt="${te("Workers at looms on a weaving floor")}" loading="lazy" width="1100" height="733"></figure>
        <ul class="checklist">
          <li>${te("Fabric by the roll or by the metre, held in stock in Ajman")}</li>
          <li>${te("In-house stitching, logo embroidery and printing")}</li>
          <li>${te("Custom colours, checks and stripes for large orders")}</li>
          <li>${te("Sample sets before you place the full order")}</li>
          <li>${te("Repeat orders matched to the same fabric")}</li>
        </ul>
        <div class="tiers">
          <div class="tier"><strong>25+</strong><span>${te("pieces")}</span><h3>${te("Team")}</h3><p>${te("Volume pricing on uniforms and sportswear.")}</p></div>
          <div class="tier tier--hl"><strong>100+</strong><span>${te("pieces")}</span><h3>${te("Institution")}</h3><p>${te("Custom colours, crests and a dedicated account contact.")}</p></div>
          <div class="tier"><strong>${te("Rolls")}</strong><span>${te("full bolts")}</span><h3>${te("Trade")}</h3><p>${te("Trade prices on fabric for tailors and garment makers.")}</p></div>
        </div>
      </div>
      ${quoteForm("Request a quote")}
    </div></section>`;
  }

  const EMIRATES = ["Ajman", "Sharjah", "Dubai", "Abu Dhabi", "Umm Al Quwain", "Ras Al Khaimah", "Fujairah", "Outside UAE"];
  function quoteForm(title) {
    // Option values stay in English so the WhatsApp message reads the same for the shop.
    return `<form class="form" id="quoteForm">
      <h2>${te(title)}</h2>
      <p class="muted" style="margin:0;font-size:14px">${te("Send this form to us on WhatsApp. We'll reply with prices and lead times.")}</p>
      <div class="form__row">
        <label>${te("Name")}<input name="name" required autocomplete="name"></label>
        <label>${te("Organisation")}<input name="org" autocomplete="organization" placeholder="${te("School, company, team…")}"></label>
      </div>
      <div class="form__row">
        <label>${te("Phone")}<input name="phone" type="tel" required autocomplete="tel" dir="ltr"></label>
        <label>${te("Emirate")}<select name="emirate">${EMIRATES.map((x) => `<option value="${x}">${te(x)}</option>`).join("")}</select></label>
      </div>
      <label>${te("I'm interested in")}<select name="interest">${COLLECTIONS.map((c) => `<option value="${esc(c.title)}">${te(c.title)}</option>`).join("")}<option value="Something else">${te("Something else")}</option></select></label>
      <label>${te("Details")}<textarea name="details" placeholder="${te("Items, quantities, colours, sizes, logo, deadline…")}"></textarea></label>
      <button class="btn btn--wa" type="submit">${WA_ICON} ${te("Send on WhatsApp")}</button>
    </form>`;
  }

  function bindQuoteForm() {
    const f = $("#quoteForm");
    if (!f) return;
    f.addEventListener("submit", (e) => {
      e.preventDefault();
      const d = Object.fromEntries(new FormData(f));
      const msg = `Quote request\n\nName: ${d.name}\nOrganisation: ${d.org || "-"}\nPhone: ${d.phone}\nEmirate: ${d.emirate}\nInterested in: ${d.interest}\n\n${d.details || ""}`;
      window.open(waLink(msg), "_blank", "noopener");
    });
  }

  function contactPage() {
    const mapSrc = `https://maps.google.com/maps?q=${encodeURIComponent(STORE.mapQuery)}&z=14&output=embed`;
    return `
    <section class="page-head"><div class="container">
      <div class="crumbs"><a href="#/">${te("Home")}</a> / ${te("Contact")}</div>
      <h1>${te("Visit or contact us")}</h1>
      <p>${te("See and feel our fabrics at the shop, or message us. We usually reply within the hour during opening times.")}</p>
    </div></section>
    <section class="section" style="padding-top:48px"><div class="container info-grid">
      <div class="contact-cards">
        <div class="ccard"><div class="trust__icon">${ICONS.pin}</div><div><strong>${te("Shop & warehouse")}</strong>${esc(STORE.legalName)}<br>${te(STORE.address)}<br><a href="https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(STORE.legalName + " " + STORE.mapQuery)}" target="_blank" rel="noopener">${te("Get directions")}</a></div></div>
        <div class="ccard"><div class="trust__icon">${ICONS.phone}</div><div><strong>${te("Phone & WhatsApp")}</strong>${tel(STORE.phone)}<br><a href="${waLink(`Hello ${STORE.name}`)}" target="_blank" rel="noopener">${te("Chat on WhatsApp")}</a></div></div>
        ${STORE.email ? `<div class="ccard"><div class="trust__icon">${ICONS.mail}</div><div><strong>${te("Email")}</strong><a href="mailto:${esc(STORE.email)}" dir="ltr">${esc(STORE.email)}</a></div></div>` : ""}
        ${hasTikTok() ? `<div class="ccard"><div class="trust__icon">${TT_ICON}</div><div><strong>TikTok</strong><a href="${ttProfile()}" target="_blank" rel="noopener"><bdi>@${esc(STORE.tiktok)}</bdi></a><br>${te("Watch our latest stock and orders")}</div></div>` : ""}
        <div class="ccard"><div class="trust__icon">${ICONS.clock}</div><div><strong>${te("Opening hours")}</strong>${te(STORE.hours)}</div></div>
        ${quoteForm("Send us a message")}
      </div>
      <iframe class="map" title="${te("Map")}: ${esc(STORE.address)}" src="${mapSrc}" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>
    </div></section>`;
  }

  function aboutPage() {
    const gallery = [
      ["g-wide", "gallery-loom-floor", "Workers at looms on a weaving floor", "Weaving floor"],
      ["g-tall", "gallery-fabric-machine", "Fabric rolls on industrial machinery", "Fabric finishing"],
      ["g-tall", "gallery-warp-threads", "Warp threads on a loom, close up", "Warp threads"],
      ["g-wide", "gallery-handloom", "Weaver at a loom", "Loom"],
      ["g-wide", "gallery-sewing-line", "Garment worker at a sewing line", "Sewing line"],
      ["", "process-embroidery", "Multi-head embroidery machine", "Embroidery"],
      ["", "process-cutting", "Cutting fabric with scissors", "Cutting"],
    ];
    return `
    <section class="page-head"><div class="container">
      <div class="crumbs"><a href="#/">${te("Home")}</a> / ${te("About")}</div>
      <h1>${te("About Arqam Textile")}</h1>
      <p>${te("A textile trading company in Ajman, supplying fabric and uniforms to families, schools and businesses since {year}.", { year: STORE.since })}</p>
    </div></section>
    <section class="section" style="padding-top:48px"><div class="container split">
      <div class="prose">
        <p>${te("{company} runs a shop and warehouse in the New Industrial Area of Ajman. We stock everyday and specialist fabrics, from cotton poplin and poly-cotton twill to gabardine suiting, piqué and dry-fit knits, and we turn them into finished uniforms for schools, offices, clinics and sports teams.", { company: STORE.legalName })}</p>
        <p>${te("Whether you need three metres for a tailor or a thousand uniforms for a new school year, we'll help you choose the right fabric, match your colours and deliver on time.")}</p>
        <h2>${te("What we do")}</h2>
        <ul class="checklist">
          <li>${te("Fabric retail by the metre and wholesale by the roll")}</li>
          <li>${te("School uniforms, and uniforms for staff and workers")}</li>
          <li>${te("Sportswear and team kits with printing")}</li>
          <li>${te("Embroidery, logos and custom colours")}</li>
        </ul>
        <a class="btn" href="#/contact">${te("Visit the shop")}</a>
      </div>
      <div class="split__art">
        <img src="assets/img/tile-fabrics.webp" alt="${te("Rolls of fabric on a shelf")}" loading="lazy" width="1100" height="733">
        <div class="split__art-card">
          <div class="tex tex-pique" style="--c:#efe8d8"></div>
          <div><strong>${te("Shop & warehouse")}</strong><div class="muted" style="font-size:14px">${te(STORE.address)}</div></div>
        </div>
      </div>
    </div></section>
    ${tiktokSection("section--sand")}
    <section class="section">
      <div class="container">
        <div class="section__head"><div><span class="eyebrow">${te("The world of textiles")}</span><h2>${te("Where fabric comes from")}</h2>
          <p>${te("Scenes from spinning mills, weaving floors and garment workshops: the industry behind every roll and uniform we supply.")}</p></div></div>
        <div class="gallery">${gallery.map(([cls, img, alt, cap]) => `<figure${cls ? ` class="${cls}"` : ""}><img src="assets/img/${img}.webp" alt="${te(alt)}" loading="lazy"><figcaption>${te(cap)}</figcaption></figure>`).join("")}</div>
      </div>
    </section>`;
  }

  function infoPage(kind) {
    const pages = {
      shipping: { title: "Shipping & returns", body: () => `
        <h2>${te("Delivery")}</h2>
        <p>${t("We deliver across all seven emirates. Delivery is free on orders over {amount}; below that, the delivery charge is confirmed with your order. You can also collect from our shop in {address}.", { amount: money(STORE.freeDeliveryFrom), address: te(STORE.address) })}</p>
        <p>${te("Stock items usually leave our warehouse within 1–2 working days. Custom, embroidered and made-to-order uniforms are scheduled with you when you order.")}</p>
        <h2>${te("Returns & exchanges")}</h2>
        <p>${te("Unused, unwashed ready-made items in their original packaging can be exchanged within 7 days. Please bring or send your receipt.")}</p>
        <p>${te("Fabric cut to length, and items made or customised to order (embroidery, printing, custom sizes), can't be returned unless faulty.")}</p>
        <p>${te("If something arrives damaged or wrong, message us on WhatsApp within 48 hours with a photo and we'll put it right.")}</p>` },
      "size-guide": { title: "Size guide", body: () => `
        <p>${te("Not sure of a size? Visit the shop to try a sample, or send us your measurements on WhatsApp.")}</p>
        <h2>${te("Kids' uniforms")}</h2>
        <table class="specs"><tr><th>${te("Size")}</th><td>${te("Age")}</td><td>${te("Height (cm)")}</td><td>${te("Chest (cm)")}</td></tr>
        ${[["4Y","3–4","98–104","56"],["6Y","5–6","110–116","60"],["8Y","7–8","122–128","66"],["10Y","9–10","134–140","72"],["12Y","11–12","146–152","78"],["14Y","13–14","158–164","84"]].map((r) => `<tr><th dir="ltr">${r[0]}</th><td dir="ltr">${r[1]}</td><td dir="ltr">${r[2]}</td><td dir="ltr">${r[3]}</td></tr>`).join("")}</table>
        <h2>${te("Adult uniforms")}</h2>
        <table class="specs"><tr><th>${te("Size")}</th><td>${te("Chest (cm)")}</td><td>${te("Waist (cm)")}</td></tr>
        ${[["XS","82–86","68–72"],["S","88–94","74–80"],["M","96–102","82–88"],["L","104–110","90–96"],["XL","112–118","98–104"],["XXL","120–126","106–112"],["3XL","128–134","114–120"]].map((r) => `<tr><th dir="ltr">${r[0]}</th><td dir="ltr">${r[1]}</td><td dir="ltr">${r[2]}</td></tr>`).join("")}</table>
        <p class="muted" style="margin-top:16px;font-size:14px">${te("Measurements are a guide and can vary slightly by style. For school orders we can size each class with a sample set.")}</p>` },
    };
    const pg = pages[kind];
    return `
    <section class="page-head"><div class="container">
      <div class="crumbs"><a href="#/">${te("Home")}</a> / ${te(pg.title)}</div>
      <h1>${te(pg.title)}</h1>
    </div></section>
    <section class="section" style="padding-top:40px"><div class="container prose">${pg.body()}</div></section>`;
  }

  function notFound() {
    return `<section class="section"><div class="container empty"><h1>${te("Page not found")}</h1><p>${te("The page you're looking for doesn't exist.")}</p><a class="btn" href="#/">${te("Back to home")}</a></div></section>`;
  }

  function footer() {
    return `<div class="container">
      <div class="footer__grid">
        <div>
          <a href="#/" class="logo logo--light" aria-label="${te("Arqam Textile home")}"><span data-logo></span></a>
          <p class="footer__about">${esc(STORE.legalName)}. ${te("Fabrics and uniforms, retail and wholesale, from Ajman to the whole UAE.")}</p>
        </div>
        <div><h4>${te("Shop")}</h4><ul>${COLLECTIONS.map((c) => `<li><a href="#/collections/${c.handle}">${te(c.title)}</a></li>`).join("")}</ul></div>
        <div><h4>${te("Company")}</h4><ul>
          <li><a href="#/about">${te("About us")}</a></li>
          <li><a href="#/wholesale">${te("Wholesale")}</a></li>
          <li><a href="#/contact">${te("Contact")}</a></li>
          <li><a href="#/shipping">${te("Shipping & returns")}</a></li>
          <li><a href="#/size-guide">${te("Size guide")}</a></li>
          ${STORE.tiktok ? `<li><a class="footer__tt" href="${ttProfile()}" target="_blank" rel="noopener">${TT_ICON} TikTok</a></li>` : ""}
          ${STORE.instagram ? `<li><a href="${esc(STORE.instagram)}" target="_blank" rel="noopener">Instagram</a></li>` : ""}
          ${STORE.facebook ? `<li><a href="${esc(STORE.facebook)}" target="_blank" rel="noopener">Facebook</a></li>` : ""}
        </ul></div>
        <div><h4>${te("Visit us")}</h4><ul>
          <li>${te(STORE.address)}</li>
          <li>${tel(STORE.phone)}</li>
          ${STORE.email ? `<li><a href="mailto:${esc(STORE.email)}" dir="ltr">${esc(STORE.email)}</a></li>` : ""}
          <li>${te(STORE.hours)}</li>
        </ul></div>
      </div>
      <div class="footer__bottom">
        <span>© ${new Date().getFullYear()} ${esc(STORE.legalName)}. ${te("All rights reserved.")}</span>
        <div class="pay"><span>${te("CASH")}</span><span>${te("CARD")}</span><span>${te("BANK TRANSFER")}</span></div>
      </div>
    </div>`;
  }

  // Brand logo: ARQAM, cotton mark, ارقم (as on the official banner). Same in header and footer.
  function fillLogos() {
    $$("[data-logo]").forEach((el) => {
      el.outerHTML = `<span class="logo__en" aria-hidden="true">${BRAND.en}</span><span class="logo__icon" aria-hidden="true">${BRAND.icon}</span><span class="logo__ar" aria-hidden="true">${BRAND.ar}</span>`;
    });
  }

  /* ---------- Router ---------- */
  function route(keepScroll = false) {
    const hash = location.hash.replace(/^#/, "") || "/";
    const [path, query = ""] = hash.split("?");
    const params = new URLSearchParams(query);
    const parts = path.split("/").filter(Boolean);
    let html, title = `${STORE.name} | ${t("Fabrics & Uniforms in Ajman, UAE")}`;

    if (!parts.length) html = homePage();
    else if (parts[0] === "collections") {
      html = collectionPage(parts[1] || "all", params);
      const c = colOf(parts[1]);
      title = `${t(c ? c.title : "All products")} | ${STORE.name}`;
    } else if (parts[0] === "products") {
      html = productPage(parts[1]);
      const p = byId(parts[1]);
      if (p) title = `${t(p.name)} | ${STORE.name}`;
    } else if (parts[0] === "wholesale") { html = wholesalePage(); title = `${t("Wholesale")} | ${STORE.name}`; }
    else if (parts[0] === "contact") { html = contactPage(); title = `${t("Contact")} | ${STORE.name}`; }
    else if (parts[0] === "about") { html = aboutPage(); title = `${t("About")} | ${STORE.name}`; }
    else if (parts[0] === "shipping" || parts[0] === "size-guide") { html = infoPage(parts[0]); title = `${t(parts[0] === "shipping" ? "Shipping & returns" : "Size guide")} | ${STORE.name}`; }
    else html = notFound();

    const main = $("#main");
    const y = window.scrollY;
    main.innerHTML = html;
    document.title = title;
    window.scrollTo({ top: keepScroll ? y : 0, behavior: "instant" in window ? "instant" : "auto" });
    $$("#nav a").forEach((a) => a.classList.toggle("active", a.getAttribute("href") === "#" + path));
    const tab = !parts.length ? "home" : ["collections", "products"].includes(parts[0]) ? "shop" : "";
    $$("#tabbar [data-tab]").forEach((b) => b.classList.toggle("active", b.dataset.tab === tab));

    bindProductPage();
    bindQuoteForm();
    startTikTokLoops();
    $("#sort")?.addEventListener("change", (e) => { location.hash = `#${path}?sort=${e.target.value}`; });
    $("#newsletter")?.addEventListener("submit", (e) => {
      e.preventDefault();
      const who = new FormData(e.target).get("name");
      window.open(waLink(`Hello ${STORE.name}, this is ${who}. Please send me your latest wholesale price list.`), "_blank", "noopener");
    });
  }

  /* ---------- Language switcher ---------- */
  // Fixed text in index.html is marked with data-i18n (its text) and
  // data-i18n-attr="placeholder,aria-label" (attributes). The English is kept as the key.
  function applyStatic() {
    $("#langShort").textContent = langInfo(LANG).short;
    $$("[data-lang]", langMenu).forEach((b) => b.setAttribute("aria-selected", String(b.dataset.lang === LANG)));
    $$("[data-i18n]").forEach((el) => {
      if (!el.dataset.i18n) el.dataset.i18n = el.textContent.trim();
      el.textContent = t(el.dataset.i18n);
    });
    $$("[data-i18n-attr]").forEach((el) => {
      el.dataset.i18nAttr.split(",").forEach((attr) => {
        const keyName = "i18nOrig" + attr.replace(/(^|-)(\w)/g, (m, d, c) => c.toUpperCase());
        if (!el.dataset[keyName]) el.dataset[keyName] = el.getAttribute(attr) || "";
        el.setAttribute(attr, t(el.dataset[keyName]));
      });
    });
    if (installHintIsDefault) $("#installHint").textContent = t("Shop faster from your home screen.");
    else if (!$("#install").hidden) $("#installHint").innerHTML = iosHint();
  }

  const langBtn = $("#langBtn"), langMenu = $("#langMenu");
  langMenu.innerHTML = LANGS.map((l) => `<li><button type="button" role="option" data-lang="${l.code}" aria-selected="false"><span lang="${l.code}" dir="${l.dir || "ltr"}">${l.name}</span>${l.code !== "en" ? `<small lang="en">${l.en}</small>` : ""}</button></li>`).join("");
  function closeLangMenu() { langMenu.hidden = true; langBtn.setAttribute("aria-expanded", "false"); }
  langBtn.addEventListener("click", (e) => {
    e.stopPropagation();
    const open = langMenu.hidden;
    langMenu.hidden = !open;
    langBtn.setAttribute("aria-expanded", String(open));
    if (open) $(`[data-lang="${LANG}"]`, langMenu)?.focus();
  });
  document.addEventListener("click", (e) => { if (!e.target.closest("#lang")) closeLangMenu(); });
  langMenu.addEventListener("click", (e) => {
    const b = e.target.closest("[data-lang]");
    if (!b) return;
    closeLangMenu();
    changeLang(b.dataset.lang);
    langBtn.focus();
  });
  langMenu.addEventListener("keydown", (e) => {
    const items = $$("[data-lang]", langMenu);
    const i = items.indexOf(document.activeElement);
    if (e.key === "ArrowDown") { e.preventDefault(); items[(i + 1) % items.length].focus(); }
    if (e.key === "ArrowUp") { e.preventDefault(); items[(i - 1 + items.length) % items.length].focus(); }
  });

  async function changeLang(code, remember = true) {
    await setLang(code, remember);
    applyStatic();
    buildMobileNav();
    renderAnnounce();
    $("#footer").innerHTML = footer();
    fillLogos();
    renderCart();
    if (!$("#search").hidden) renderSearch($("#searchInput").value);
    route(true);
  }

  /* ---------- Installable app ---------- */
  const isStandalone = () => matchMedia("(display-mode: standalone)").matches || navigator.standalone === true;
  const isIOS = /iphone|ipad|ipod/i.test(navigator.userAgent) || (navigator.platform === "MacIntel" && navigator.maxTouchPoints > 1);
  const isPhone = () => matchMedia("(max-width: 860px)").matches;
  const INSTALL_KEY = "arqam-install-dismissed";
  let installEvent = null;
  let installMenuWanted = false;
  let installHintIsDefault = true;
  const iosHint = () => t("Tap <b>Share</b> {icon} then <b>Add to Home Screen</b>.", { icon: `<svg class="ios-share" viewBox="0 0 24 24"><path d="M12 3v12M8 7l4-4 4 4M5 12v8h14v-8"/></svg>` });

  function showInstall() {
    if (isStandalone() || !isPhone()) return;
    try { if (localStorage.getItem(INSTALL_KEY)) return; } catch {}
    if (isIOS && !installEvent) { installHintIsDefault = false; $("#installHint").innerHTML = iosHint(); }
    $("#installBtn").hidden = !installEvent;
    $("#install").hidden = false;
  }
  function hideInstall(remember) {
    $("#install").hidden = true;
    if (remember) try { localStorage.setItem(INSTALL_KEY, "1"); } catch {}
  }
  window.addEventListener("beforeinstallprompt", (e) => {
    e.preventDefault();
    installEvent = e;
    setTimeout(() => showInstall(), 2500);
    addInstallMenuLink();
  });
  window.addEventListener("appinstalled", () => { hideInstall(true); toast(t("Arqam app installed")); });
  $("#installBtn").addEventListener("click", async () => {
    if (!installEvent) return;
    installEvent.prompt();
    const { outcome } = await installEvent.userChoice;
    installEvent = null;
    hideInstall(outcome === "accepted");
  });
  $("#installClose").addEventListener("click", () => hideInstall(true));
  if (isIOS && !isStandalone()) {
    // iPhone has no install button: explain the Share > Add to Home Screen steps.
    setTimeout(() => showInstall(), 2500);
    addInstallMenuLink();
  }
  function addInstallMenuLink() {
    installMenuWanted = true;
    if (isStandalone() || $("#menuInstall")) return;
    const a = document.createElement("a");
    a.href = "#"; a.id = "menuInstall"; a.textContent = t("Install the app");
    a.addEventListener("click", (e) => {
      e.preventDefault(); closeAll();
      try { localStorage.removeItem(INSTALL_KEY); } catch {}
      if (installEvent) $("#installBtn").click(); else showInstall();
    });
    $("#mobileNavLinks").append(a);
  }
  if (isStandalone()) document.documentElement.classList.add("standalone");
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => navigator.serviceWorker.register("sw.js").catch(() => {}));
  }

  window.addEventListener("hashchange", () => { closeAll(); route(); });
  const startLang = preferredLang();
  if (startLang === "en") {
    applyStatic();
    buildMobileNav();
    renderAnnounce();
    $("#footer").innerHTML = footer();
    fillLogos();
    renderCart();
    route();
  } else {
    fillLogos();
    changeLang(startLang, false).then(() => window.scrollTo(0, 0));
  }
})();

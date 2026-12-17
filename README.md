# Arqam Textile: online store

A storefront for **Arqam Textile Trading L.L.C** (New Industrial Area, Ajman, UAE). It sells fabrics by the metre, school uniforms, uniforms for staff and workers, sportswear and accessories.

It's a static site written in plain HTML, CSS and JavaScript. There's no build step and no server. Customers add products to a cart, and checkout sends the order to the shop's WhatsApp.

## Pages
- Home: hero, categories, featured products, school programme, how ordering works, WhatsApp price-list sign-up
- Collections: filter chips and sorting (`#/collections/all`, `#/collections/fabrics`, …)
- Product pages: colour and size options, quantity, add to cart, ask on WhatsApp
- Wholesale (quote form sent via WhatsApp), Contact (with map), About, Shipping & returns, Size guide
- Search, cart drawer saved in the browser, and a floating WhatsApp button
- On phones: a bottom app bar (Home, Shop, Search, Cart, WhatsApp) and a sticky "Add to cart" bar on product pages

## Installable app
The site installs on phones as an app with the Arqam icon, opens full screen, and still opens without signal.
- **Android (Chrome):** an "Install" banner appears, or use menu → *Install app*.
- **iPhone (Safari):** Share → *Add to Home Screen*. The site shows these steps in a banner.

Files: `manifest.webmanifest` (name, colours, icons), `sw.js` (offline support), `icons/`.
When you release changes, bump `?v=` in `index.html` and `VERSION` / `SHELL` in `sw.js` to the same number.

## Editing
Everything you'll normally change is in **`js/data.js`**:
- `STORE`: phone, WhatsApp number, email, hours, address, free-delivery threshold, social links
- `COLLECTIONS` and `PRODUCTS`: names, prices (AED), colours, sizes, specs and descriptions

Product images are drawn from fabric patterns in CSS, so the site works without photos. To use real photos later, add an `image` field per product and render it in `pimg()` in `js/app.js`.

## Running locally
Open `index.html` in a browser, or serve the folder:

```bash
python3 -m http.server 8000
```

## Publishing
Any static host works, for example GitHub Pages (Settings → Pages → deploy from branch), Netlify or Cloudflare Pages.

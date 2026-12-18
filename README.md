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

## Languages

The globe button at the top right switches the site between English, العربية (Arabic), Filipino, हिन्दी (Hindi), বাংলা (Bangla) and اردو (Urdu). Arabic and Urdu turn the layout right to left. The choice is remembered, and a phone set to one of these languages opens in it automatically. WhatsApp order messages always reach the shop in English.

- The English text in `js/app.js`, `js/data.js` and `index.html` is the master copy.
- Each language is in `js/lang/<code>.js`: a list of `"English text": "translation"` pairs. Edit a translation there.
- If you change or add English text, add the same English text with its translation to each language file. Anything missing simply shows in English.
- Keep `{placeholders}` such as `{amount}` and HTML tags such as `<strong>` in the translations.
- The translations are machine-made. Have a native speaker check each one before relying on it.

## TikTok videos

The home and About pages show real videos from the shop's TikTok, [@arqamtextile](https://www.tiktok.com/@arqamtextile). Tapping one plays it on the site in TikTok's own player, so views still count on TikTok. The contact page and footer link to the account.

To add a new video:

1. Open the video on TikTok and copy the long number at the end of its link (`tiktok.com/@arqamtextile/video/NUMBER`).
2. Add the number to `TIKTOK_VIDEOS` in `js/data.js`. The order there is the order on the site.
3. Save a cover picture for it as `assets/img/tiktok/NUMBER.webp`: portrait, about 540 × 720.

To make a tile play silently on a loop, store a short clip of the video on the site. TikTok's own player won't autoplay inside another website on phones, so this is the reliable way:

```bash
tools/make-tiktok-loop.sh my-video.mp4 NUMBER 0 8
```

That makes `assets/video/tiktok/NUMBER.mp4` from 8 seconds starting at 0:00. Then write `{ id: "NUMBER", loop: true }` in `TIKTOK_VIDEOS`. Tiles without a clip show their cover picture.

To change the account, edit `tiktok` in `STORE` in `js/data.js`. Leave it empty to hide the section.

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

## Brand
Taken from the official Arqam banner:
- **Colours:** brand black `#231F20`, sky blue `#2FA2D9`, on white.
- **Logo:** ARQAM, the ATEX cotton mark, and ارقم. The artwork was traced from the banner into vector files in `assets/brand/`, which also includes the "Textile Trading L.L.C." lines and the ATEX wordmark. The site uses it through `js/brand.js`.
- **App icon and favicon:** the cotton mark (`icons/`).
- **Fonts:** Noto Serif for headings, Montserrat for text.

## Custom domain (arqamtextile.com)
To serve the site at www.arqamtextile.com instead of the github.io address:
1. At the domain registrar, add a `CNAME` record for `www` pointing to `asadknow-hub.github.io`, plus `A` records for the root domain pointing to GitHub's Pages IPs (185.199.108.153, .109.153, .110.153, .111.153).
2. In GitHub → Settings → Pages → Custom domain, enter `www.arqamtextile.com` and tick **Enforce HTTPS** once it's available.

Don't do this if arqamtextile.com already hosts another website you want to keep.

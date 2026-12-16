# Arqam Textile: online store

A storefront for **Arqam Textile Trading L.L.C** (New Industrial Area, Ajman, UAE). It sells fabrics by the metre, school and corporate uniforms, sportswear and accessories.

It's a static site written in plain HTML, CSS and JavaScript. There's no build step and no server. Customers add products to a cart, and checkout sends the order to the shop's WhatsApp.

## Pages
- Home: hero, categories, featured products, school programme, how ordering works, WhatsApp price-list sign-up
- Collections: filter chips and sorting (`#/collections/all`, `#/collections/fabrics`, …)
- Product pages: colour and size options, quantity, add to cart, ask on WhatsApp
- Wholesale (quote form sent via WhatsApp), Contact (with map), About, Shipping & returns, Size guide
- Search, cart drawer saved in the browser, and a floating WhatsApp button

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

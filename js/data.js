/* ==========================================================================
   Arqam Textile — store data
   Edit this file to change contact details, collections and products.
   Prices are in AED and are starting prices: confirm them before going live.
   ========================================================================== */

const STORE = {
  name: "Arqam Textile",
  legalName: "Arqam Textile Trading L.L.C",
  tagline: "Fabrics & uniforms, made to last",
  since: 2016,
  address: "New Industrial Area, Ajman, United Arab Emirates",
  phone: "+971 50 707 3392",        // also used for WhatsApp orders
  whatsapp: "971507073392",         // digits only, no + or spaces
  email: "info@arqamtextile.com",
  hours: "Daily, 9:00 am – 7:00 pm",
  mapQuery: "New Industrial Area, Ajman, UAE",
  currency: "AED",
  freeDeliveryFrom: 500,            // free delivery threshold in AED
  tiktok: "arqamtextile",            // TikTok username, without the @
  instagram: "",
  facebook: "",
};

/* Videos from the shop's TikTok (@arqamtextile), in the order shown on the site. They play on the
   site through TikTok's own player, so views still count on TikTok.
   To add one: open the video on TikTok, copy the long number at the end of
   its link (tiktok.com/@arqamtextile/video/NUMBER), add it here, and save its
   cover picture as assets/img/tiktok/NUMBER.webp (portrait, about 540 x 720).
   The videos play silently on a loop in their tiles. Write { id: "NUMBER", still: true }
   to show only the cover picture for a video (it still plays when tapped). */
const TIKTOK_VIDEOS = [
  { id: "7464965057152060690", still: true }, // shop front: cover is cropped above the broken ground
  "7672013499710606612",
  "7599230462208494866",
  "7437483659554213138",
  "7433721057124650247",
  "7441220976336997640",
  "7383473350498077968",
  "7388899656022969618",
  "7669900411578420501",
  "7541419701570637074",
];

/* Fabric textures used to draw product images. Each one is a CSS pattern
   (see .tex-* classes in styles.css) tinted with the product's colours. */

const COLLECTIONS = [
  { handle: "fabrics", img: "assets/img/tile-fabrics.webp", imgAlt: "Rolls of fabric on a shelf", title: "Fabrics by the Metre", blurb: "Cotton, poly-cotton, gabardine, knits and more, cut to order.", tex: "twill", c1: "#2f3e5c", c2: "#25324b" },
  { handle: "school-uniforms", img: "assets/img/tile-school.webp", imgAlt: "White shirts on hangers", title: "School Uniforms", blurb: "Shirts, trousers, skirts, blazers and PE kits for every grade.", tex: "check", c1: "#7a2e35", c2: "#5d2228", shape: "blazer" },
  { handle: "staff-workers", img: "assets/img/tile-staff-workers.webp", imgAlt: "Garment workers in uniform at sewing machines", title: "For Staff & Workers", blurb: "Uniforms for office teams, drivers, nurses, labs, hospitality and workers.", tex: "plain", c1: "#3a4a3f", c2: "#2c3a31", shape: "coat" },
  { handle: "sportswear", img: "assets/img/tile-sportswear.webp", imgAlt: "T-shirts on hangers", title: "Sportswear", blurb: "Dry-fit tees, polos, tracksuits and team kits.", tex: "pique", c1: "#1f6f8b", c2: "#195b72", shape: "tee" },
  { handle: "accessories", img: "assets/img/tile-accessories.webp", imgAlt: "Embroidery in a hoop under a sewing needle", title: "Accessories", blurb: "Ties, socks, belts, badges and graduation gowns.", tex: "stripe", c1: "#1d2a44", c2: "#b48a3c", shape: "tie" },
];

const PRODUCTS = [
  /* ---------- Fabrics ---------- */
  { id: "combed-cotton-poplin", name: "Combed Cotton Poplin", collection: "fabrics", price: 14, compareAt: 18, unit: "metre",
    tex: "plain", colors: [["White","#f4f2ec"],["Sky Blue","#a9c6e3"],["Navy","#26324d"],["Khaki","#b9a57e"]],
    specs: { Composition: "100% combed cotton", Width: "58 in / 147 cm", Weight: "120 GSM", Finish: "Soft, anti-pilling" },
    desc: "A crisp, breathable poplin for shirts and blouses. Holds a sharp collar and washes well week after week.", badge: "Bestseller", moq: "Min. 5 metres" },
  { id: "poly-cotton-twill", name: "Poly-Cotton Twill 65/35", collection: "fabrics", price: 12, unit: "metre",
    tex: "twill", colors: [["Charcoal","#3d4045"],["Navy","#25324b"],["Bottle Green","#24463a"],["Beige","#cbb89a"]],
    specs: { Composition: "65% polyester, 35% cotton", Width: "58 in / 147 cm", Weight: "210 GSM", Finish: "Wrinkle-resistant" },
    desc: "Our workhorse for trousers, skirts and workwear. Tough, colour-fast and easy to iron.", moq: "Min. 5 metres" },
  { id: "gabardine-suiting", name: "Premium Gabardine Suiting", collection: "fabrics", price: 22, compareAt: 26, unit: "metre",
    tex: "twill", colors: [["Black","#1f1f22"],["Grey","#6c6f75"],["Navy","#1e2940"],["Maroon","#6b2730"]],
    specs: { Composition: "Polyester-viscose blend", Width: "60 in / 152 cm", Weight: "260 GSM", Finish: "Fine diagonal weave, drapes well" },
    desc: "A smart suiting fabric for blazers, waistcoats and formal trousers.", badge: "New", moq: "Min. 3 metres" },
  { id: "dry-fit-mesh", name: "Dry-Fit Sports Mesh", collection: "fabrics", price: 11, unit: "metre",
    tex: "mesh", colors: [["Royal Blue","#2851a3"],["Red","#b32a2f"],["Black","#1c1d20"],["White","#f1f1f1"]],
    specs: { Composition: "100% micro-polyester", Width: "64 in / 162 cm", Weight: "140 GSM", Finish: "Moisture-wicking, quick-dry" },
    desc: "Light, cool and sweat-wicking. Ideal for PE kits, sports tees and team jerseys.", moq: "Min. 10 metres" },
  { id: "honeycomb-pique", name: "Honeycomb Piqué Knit", collection: "fabrics", price: 16, unit: "metre",
    tex: "pique", colors: [["White","#f3f3ef"],["Navy","#25324b"],["Maroon","#6b2730"],["Sky","#9bc0e0"]],
    specs: { Composition: "60% cotton, 40% polyester", Width: "Tubular, 36 in", Weight: "200 GSM", Finish: "Textured piqué" },
    desc: "The classic polo-shirt knit with a breathable honeycomb texture.", moq: "Min. 10 metres" },
  { id: "interlock-knit", name: "Interlock Cotton Knit", collection: "fabrics", price: 15, unit: "metre",
    tex: "knit", colors: [["Heather Grey","#a7a9ad"],["Black","#1d1e21"],["Navy","#26324d"]],
    specs: { Composition: "100% cotton", Width: "Tubular, 34 in", Weight: "220 GSM", Finish: "Smooth both sides, stretchy" },
    desc: "Soft, stable double knit for T-shirts, nightwear and kids' clothing.", moq: "Min. 10 metres" },
  { id: "school-check", name: "Yarn-Dyed School Check", collection: "fabrics", price: 17, unit: "metre",
    tex: "check", colors: [["Red / Navy","#8a2c33"],["Blue / White","#3c6aa8"],["Green / Gold","#2e5a3f"]],
    specs: { Composition: "65% polyester, 35% cotton", Width: "58 in / 147 cm", Weight: "150 GSM", Finish: "Yarn-dyed, colours won't fade" },
    desc: "Traditional checks for girls' pinafores, dresses and skirts. Custom checks available for bulk orders.", badge: "Popular", moq: "Min. 5 metres" },
  { id: "linen-blend", name: "Linen-Look Blend", collection: "fabrics", price: 19, unit: "metre",
    tex: "slub", colors: [["Natural","#d9ccb0"],["Off-White","#eee9de"],["Olive","#77754f"]],
    specs: { Composition: "55% linen, 45% viscose", Width: "56 in / 142 cm", Weight: "170 GSM", Finish: "Slub texture, airy" },
    desc: "A cool, natural-feel fabric for summer shirts, kurtas and abayas.", moq: "Min. 3 metres" },

  /* ---------- School uniforms ---------- */
  { id: "boys-school-shirt", name: "Boys' School Shirt", collection: "school-uniforms", price: 35, unit: "piece", shape: "shirt",
    tex: "plain", colors: [["White","#f4f2ec"],["Sky Blue","#a9c6e3"],["Cream","#efe6cf"]], sizes: ["4Y","6Y","8Y","10Y","12Y","14Y","S","M","L"],
    specs: { Fabric: "Poly-cotton poplin", Sleeves: "Short or long", Options: "School logo embroidery" },
    desc: "Durable everyday school shirt with a reinforced collar and a pocket ready for your school's crest.", badge: "Bestseller" },
  { id: "school-trousers", name: "School Trousers", collection: "school-uniforms", price: 40, unit: "piece", shape: "trousers",
    tex: "twill", colors: [["Navy","#25324b"],["Grey","#5e6168"],["Black","#1f1f22"]], sizes: ["4Y","6Y","8Y","10Y","12Y","14Y","28","30","32","34"],
    specs: { Fabric: "Poly-cotton twill", Waist: "Adjustable inner elastic", Finish: "Stain-resistant" },
    desc: "Hard-wearing trousers with an adjustable waist so they grow with your child." },
  { id: "girls-pinafore", name: "Girls' Check Pinafore", collection: "school-uniforms", price: 38, compareAt: 45, unit: "piece", shape: "skirt",
    tex: "check", colors: [["Red / Navy","#8a2c33"],["Blue / White","#3c6aa8"],["Green / Gold","#2e5a3f"]], sizes: ["4Y","6Y","8Y","10Y","12Y","14Y"],
    specs: { Fabric: "Yarn-dyed check", Fit: "Box-pleated", Options: "Custom school check" },
    desc: "Box-pleated pinafore in a colour-fast yarn-dyed check." },
  { id: "school-blazer", name: "School Blazer", collection: "school-uniforms", price: 120, unit: "piece", shape: "blazer",
    tex: "twill", colors: [["Navy","#1e2940"],["Maroon","#6b2730"],["Bottle Green","#24463a"],["Black","#1f1f22"]], sizes: ["6Y","8Y","10Y","12Y","14Y","S","M","L","XL"],
    specs: { Fabric: "Gabardine suiting", Lining: "Full satin lining", Options: "Crest embroidery, piping" },
    desc: "A fully lined blazer tailored in our own workshop, with crest embroidery and contrast piping on request.", badge: "Made to order" },
  { id: "school-pe-tshirt", name: "PE T-Shirt (Dry-Fit)", collection: "school-uniforms", price: 25, unit: "piece", shape: "tee",
    tex: "mesh", colors: [["House Red","#b32a2f"],["House Blue","#2851a3"],["House Green","#2f7a45"],["House Yellow","#e2b532"]], sizes: ["4Y","6Y","8Y","10Y","12Y","14Y","S","M","L"],
    specs: { Fabric: "Dry-fit mesh", Print: "Logo or house name", Care: "Machine wash" },
    desc: "Lightweight, quick-dry PE tee in every house colour." },
  { id: "school-hoodie", name: "School Hoodie", collection: "school-uniforms", price: 60, unit: "piece", shape: "hoodie",
    tex: "knit", colors: [["Navy","#26324d"],["Grey Marl","#9a9da2"],["Black","#1d1e21"]], sizes: ["6Y","8Y","10Y","12Y","14Y","S","M","L","XL"],
    specs: { Fabric: "Brushed fleece, 300 GSM", Options: "Embroidery or print", Fit: "Regular" },
    desc: "Warm brushed-fleece hoodie for cooler months, sports days and leavers' classes." },

  /* ---------- For staff & workers ---------- */
  { id: "corporate-shirt", name: "Corporate Office Shirt", collection: "staff-workers", price: 55, unit: "piece", shape: "shirt",
    tex: "plain", colors: [["White","#f4f2ec"],["Light Blue","#b4cde6"],["Pink","#ecc6c9"],["Grey","#c8cbd0"]], sizes: ["S","M","L","XL","XXL"],
    specs: { Fabric: "Easy-iron cotton blend", Fit: "Regular or slim", Options: "Company logo embroidery" },
    desc: "A sharp, easy-care shirt for front office and corporate teams." },
  { id: "staff-polo", name: "Staff Polo Shirt", collection: "staff-workers", price: 30, unit: "piece", shape: "tee",
    tex: "pique", colors: [["Navy","#25324b"],["White","#f3f3ef"],["Black","#1d1e21"],["Maroon","#6b2730"]], sizes: ["S","M","L","XL","XXL","3XL"],
    specs: { Fabric: "Honeycomb piqué", Collar: "Knitted rib", Options: "Embroidery on chest or sleeve" },
    desc: "Comfortable piqué polo for retail, warehouse and events staff.", badge: "Bulk favourite" },
  { id: "lab-coat", name: "Lab Coat", collection: "staff-workers", price: 35, unit: "piece", shape: "coat",
    tex: "plain", colors: [["White","#f6f6f3"]], sizes: ["XS","S","M","L","XL","XXL"],
    specs: { Fabric: "Poly-cotton twill", Pockets: "3 patch pockets", Length: "Knee length" },
    desc: "Classic white lab coat for schools, clinics and laboratories." },
  { id: "nurse-scrubs", name: "Medical Scrub Set", collection: "staff-workers", price: 75, compareAt: 90, unit: "set", shape: "tee",
    tex: "plain", colors: [["Ceil Blue","#7fa6c8"],["Teal","#2e7d7a"],["Navy","#25324b"],["Wine","#6b2738"]], sizes: ["XS","S","M","L","XL","XXL"],
    specs: { Fabric: "Stretch poly-viscose", Set: "Top and drawstring trousers", Care: "Hospital-grade wash" },
    desc: "Soft, stretchy scrub set for nurses, clinics and school medical rooms." },
  { id: "drivers-uniform", name: "Driver's Uniform Set", collection: "staff-workers", price: 85, unit: "set", shape: "shirt",
    tex: "twill", colors: [["Khaki","#b9a57e"],["Grey","#7b7e84"],["Navy","#25324b"]], sizes: ["S","M","L","XL","XXL","3XL"],
    specs: { Fabric: "Poly-cotton twill", Set: "Shirt and trousers", Options: "Name and company badge" },
    desc: "Hard-wearing shirt and trouser set for school bus and fleet drivers." },

  /* ---------- Sportswear ---------- */
  { id: "team-jersey", name: "Custom Team Jersey", collection: "sportswear", price: 45, unit: "piece", shape: "tee",
    tex: "mesh", colors: [["Royal Blue","#2851a3"],["Red","#b32a2f"],["Green","#2f7a45"],["Black","#1c1d20"]], sizes: ["6Y","8Y","10Y","12Y","S","M","L","XL","XXL"],
    specs: { Fabric: "Dry-fit mesh", Print: "Names and numbers", Minimum: "12 pieces for custom print" },
    desc: "Lightweight team jerseys with printed names and numbers.", badge: "Custom" },
  { id: "tracksuit", name: "Tracksuit Set", collection: "sportswear", price: 95, unit: "set", shape: "hoodie",
    tex: "knit", colors: [["Navy","#26324d"],["Black","#1d1e21"],["Maroon","#6b2730"]], sizes: ["6Y","8Y","10Y","12Y","14Y","S","M","L","XL"],
    specs: { Fabric: "Polyester tricot", Set: "Zip jacket and trousers", Options: "Contrast panels, logo" },
    desc: "Zip-up jacket and matching trousers for school teams and clubs." },
  { id: "sports-shorts", name: "Sports Shorts", collection: "sportswear", price: 22, unit: "piece", shape: "shorts",
    tex: "mesh", colors: [["Navy","#25324b"],["Black","#1c1d20"],["White","#f1f1f1"]], sizes: ["4Y","6Y","8Y","10Y","12Y","14Y","S","M","L"],
    specs: { Fabric: "Dry-fit", Waist: "Elastic with drawcord" },
    desc: "Breathable PE and training shorts." },

  /* ---------- Accessories ---------- */
  { id: "school-tie", name: "Striped School Tie", collection: "accessories", price: 15, unit: "piece", shape: "tie",
    tex: "stripe", colors: [["Navy / Gold","#1d2a44"],["Maroon / Silver","#6b2730"],["Green / Gold","#24463a"]],
    specs: { Fabric: "Woven polyester", Type: "Clip-on or regular" },
    desc: "Woven striped tie, clip-on for younger students. Custom stripes from 100 pieces." },
  { id: "school-socks", name: "School Socks (3 pairs)", collection: "accessories", price: 18, unit: "pack", shape: "sock",
    tex: "knit", colors: [["White","#f1f1ee"],["Navy","#26324d"],["Grey","#9a9da2"]], sizes: ["Kids 9–12","Kids 12–3","Adult 4–7","Adult 7–11"],
    specs: { Fabric: "Cotton-rich knit", Pack: "3 pairs" },
    desc: "Soft, cushioned everyday socks in school colours." },
  { id: "graduation-gown", name: "Graduation Gown & Cap", collection: "accessories", price: 65, unit: "set", shape: "gown",
    tex: "twill", colors: [["Black","#1f1f22"],["Navy","#1e2940"],["Maroon","#6b2730"]], sizes: ["Kids","S","M","L","XL"],
    specs: { Fabric: "Matte polyester", Set: "Gown, cap and tassel", Options: "Stole with year and logo" },
    desc: "Graduation gown with matching cap and tassel. Add a printed stole for your class.", badge: "Seasonal" },
  { id: "school-belt", name: "Elastic School Belt", collection: "accessories", price: 12, unit: "piece", shape: "belt",
    tex: "stripe", colors: [["Navy","#25324b"],["Black","#1d1e21"],["Grey","#6c6f75"]], sizes: ["Kids","Junior","Adult"],
    specs: { Material: "Woven elastic", Buckle: "Snake clasp or logo buckle" },
    desc: "Stretchy belt with a snake clasp. Custom logo buckles for bulk orders." },
];

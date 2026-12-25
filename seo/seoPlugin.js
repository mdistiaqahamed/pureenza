// SEO / GEO / AEO: বিল্ডের সময় স্বয়ংক্রিয়ভাবে structured data, প্রি-রেন্ডার করা টেক্সট, sitemap ও llms.txt তৈরি করে।
// পণ্যের তালিকা সরাসরি src/Components/CardsSection.jsx থেকে পড়া হয়, তাই দাম বদলালে এখানে আলাদা করে কিছু করতে হয় না।
import { readFileSync } from "node:fs";
import { GUIDES } from "./guides.js";
import { guidePage, guideIndexPage, aboutPage, privacyPage, dataDeletionPage } from "./pages.js";

const SITE = "https://pureenza.com";
const BUSINESS = {
  name: "Pure Enza",
  phone: "+8801711773290",
  phoneDisplay: "+880 1711-773290",
  email: "info.pureenza@gmail.com",
  street: "বসুন্ধরা",
  city: "ঢাকা",
  country: "BD",
  delivery: 60,
};

const CATEGORY_LABEL = {
  rice: "চাল", oil: "তেল", chili: "মসলা", turmeric: "মসলা",
  ghee: "ঘি", milk: "দুধ", doi: "দই", tea: "চা",
};

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const toBn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

function readProducts() {
  const src = readFileSync(new URL("../src/Components/CardsSection.jsx", import.meta.url), "utf8");
  const block = src.match(/const IMAGE_PRODUCTS = \[([\s\S]*?)\n\];/);
  if (!block) return [];
  const items = [];
  const re = /\{\s*id:\s*(\d+),\s*name:\s*"([^"]+)",\s*category:\s*"([^"]+)",\s*image:\s*"([^"]+)",\s*weight:\s*"([^"]+)",\s*price:\s*(\d+)(?:,\s*originalPrice:\s*(\d+))?/g;
  let m;
  while ((m = re.exec(block[1]))) {
    items.push({ id: +m[1], name: m[2], category: m[3], image: m[4], weight: m[5], price: +m[6], originalPrice: m[7] ? +m[7] : null });
  }
  return items;
}

const FAQ = (products) => {
  const names = products.map((p) => p.name).join(", ");
  return [
    ["Pure Enza কী?", "Pure Enza হলো বসুন্ধরা, ঢাকা ভিত্তিক একটি অনলাইন খাঁটি খাদ্যপণ্যের দোকান। এখানে চাল, সরিষার ও অলিভ তেল, ঘি, দুধ, দই, মসলা ও চা অনলাইনে অর্ডার করা যায়।"],
    ["Pure Enza-এ কোন কোন পণ্য পাওয়া যায়?", `বর্তমানে পাওয়া যায়: ${names}।`],
    ["কীভাবে অর্ডার করব?", `pureenza.com-এ পণ্য ব্যাগে যোগ করে চেকআউটে নাম, মোবাইল নম্বর ও ঠিকানা দিলেই অর্ডার হয়ে যায়। অ্যাকাউন্ট ছাড়াও অর্ডার করা যায়। চাইলে WhatsApp বা ফোনে ${BUSINESS.phoneDisplay} নম্বরেও অর্ডার করা যায়।`],
    ["ডেলিভারি চার্জ কত?", `ঢাকায় ডেলিভারি চার্জ ${toBn(BUSINESS.delivery)} টাকা।`],
    ["পেমেন্ট কীভাবে করব?", "ক্যাশ অন ডেলিভারি সুবিধা আছে, অর্থাৎ পণ্য হাতে পেয়ে টাকা দিতে পারবেন।"],
    ["অর্ডার করার পর কী হয়?", "অর্ডার করার পর আমাদের একজন প্রতিনিধি কিছুক্ষণের মধ্যে ফোন করে অর্ডার কনফার্ম করেন।"],
    ["আমার অর্ডারের অবস্থা কীভাবে দেখব?", "Gmail দিয়ে সাইন ইন করে আমার ড্যাশবোর্ডে অর্ডারের অবস্থা (অর্ডার পেয়েছি, প্রস্তুত হচ্ছে, পথে আছে, পৌঁছে গেছে) দেখা যায়। সাইন ইন ছাড়াও মোবাইল নম্বর ও অর্ডার নম্বর দিয়ে খুঁজে দেখা যায়।"],
    ["অ্যাকাউন্ট কীভাবে খুলব?", "আমার অ্যাকাউন্ট থেকে Google (Gmail) দিয়ে চালিয়ে যান চাপলেই এক ক্লিকে অ্যাকাউন্ট তৈরি হয়, আলাদা পাসওয়ার্ড লাগে না। ড্যাশবোর্ড থেকে চাইলে অ্যাকাউন্ট ডিলিটও করা যায়।"],
    ["Pure Enza-এর ঠিকানা ও যোগাযোগ কী?", `ঠিকানা: ${BUSINESS.street}, ${BUSINESS.city}, বাংলাদেশ। ফোন ও WhatsApp: ${BUSINESS.phoneDisplay}। ইমেইল: ${BUSINESS.email}। সহায়তা পাওয়া যায় সকাল ৯টা থেকে রাত ৯টা পর্যন্ত।`],
  ];
};

function buildJsonLd(products) {
  const org = {
    "@context": "https://schema.org",
    "@type": ["Organization", "GroceryStore"],
    "@id": `${SITE}/#business`,
    name: BUSINESS.name,
    alternateName: ["PURE Enza", "পিওর এনজা", "পিউর এনজা", "Pure Enza Mart"],
    url: `${SITE}/`,
    logo: `${SITE}/pure-enza-golden-logo-transparent.png`,
    image: `${SITE}/og-image.jpg`,
    description: "খাঁটি চাল, সরিষার তেল, ঘি, দুধ, দই, মসলা ও চা — ঢাকায় অনলাইনে অর্ডার করুন।",
    telephone: BUSINESS.phone,
    email: BUSINESS.email,
    priceRange: "৳৳",
    currenciesAccepted: "BDT",
    paymentAccepted: "Cash on delivery",
    address: { "@type": "PostalAddress", streetAddress: BUSINESS.street, addressLocality: "Dhaka", addressRegion: "Dhaka", addressCountry: BUSINESS.country },
    areaServed: { "@type": "City", name: "Dhaka" },
    contactPoint: [{
      "@type": "ContactPoint", telephone: BUSINESS.phone, email: BUSINESS.email, contactType: "customer service",
      areaServed: "BD", availableLanguage: ["bn", "en"],
      hoursAvailable: { "@type": "OpeningHoursSpecification", dayOfWeek: ["Monday","Tuesday","Wednesday","Thursday","Friday","Saturday","Sunday"], opens: "09:00", closes: "21:00" },
    }],
  };
  const website = {
    "@context": "https://schema.org", "@type": "WebSite", "@id": `${SITE}/#website`,
    url: `${SITE}/`, name: BUSINESS.name, inLanguage: "bn-BD", publisher: { "@id": `${SITE}/#business` },
  };
  const list = {
    "@context": "https://schema.org", "@type": "ItemList", name: "Pure Enza-এর পণ্য",
    itemListElement: products.map((p, i) => ({
      "@type": "ListItem", position: i + 1,
      item: {
        "@type": "Product", name: `${p.name} (${p.weight})`, image: `${SITE}${p.image}`,
        description: `${p.name} — Pure Enza Natural Foods-এর বাছাই করা খাঁটি পণ্য, ${p.weight}।`,
        brand: { "@type": "Brand", name: "Pure Enza" }, category: CATEGORY_LABEL[p.category] || "খাদ্যপণ্য",
        offers: { "@type": "Offer", url: `${SITE}/`, price: p.price, priceCurrency: "BDT", availability: "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition", seller: { "@id": `${SITE}/#business` } },
      },
    })),
  };
  const faq = {
    "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "bn-BD",
    mainEntity: FAQ(products).map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
  };
  return [org, website, list, faq]
    .map((o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`)
    .join("\n    ");
}

function buildPrerender(products) {
  const items = products.map((p) =>
    `<li><img src="${esc(p.image)}" alt="${esc(p.name)} ${esc(p.weight)} — Pure Enza" width="120" height="120" loading="lazy"><strong>${esc(p.name)}</strong> — ${esc(p.weight)} — ৳${toBn(p.price)}${p.originalPrice ? ` (আগের দাম ৳${toBn(p.originalPrice)})` : ""}</li>`).join("");
  const faq = FAQ(products).map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("");
  return `<div id="seo-prerender"><main>
<h1>Pure Enza — খাঁটি চাল, সরিষার তেল, ঘি, দুধ, দই, মসলা ও চা | ঢাকায় অনলাইন অর্ডার</h1>
<p>Pure Enza বসুন্ধরা, ঢাকা ভিত্তিক অনলাইন খাদ্যপণ্যের দোকান। বাছাইকৃত খাঁটি চাল, সরিষার তেল, অলিভ অয়েল, মহিষের দুধের ঘি, দুধ, বগুড়ার দই, কাশ্মীরি মরিচ ও হলুদের গুঁড়া এবং প্রিমিয়াম চা অর্ডার করুন। ক্যাশ অন ডেলিভারি, ঢাকায় ডেলিভারি চার্জ ${toBn(BUSINESS.delivery)} টাকা।</p>
<h2>আমাদের পণ্যের সম্ভার</h2><ul>${items}</ul>
<h2>সাধারণ প্রশ্ন ও উত্তর</h2>${faq}
<h2>কেনার গাইড</h2><ul><li><a href="/about/">আমাদের সম্পর্কে</a></li>${GUIDES.map((g) => `<li><a href="/guide/${g.slug}/">${esc(g.title)}</a></li>`).join("")}</ul>
<h2>যোগাযোগ</h2><address>${BUSINESS.name}, ${BUSINESS.street}, ${BUSINESS.city}, বাংলাদেশ। ফোন ও WhatsApp: <a href="tel:${BUSINESS.phone}">${BUSINESS.phoneDisplay}</a>। ইমেইল: <a href="mailto:${BUSINESS.email}">${BUSINESS.email}</a></address>
</main></div>`;
}

function buildSitemap(products) {
  const today = new Date().toISOString().slice(0, 10);
  const extra = [["/about/", "0.7"], ["/privacy/", "0.3"], ["/data-deletion/", "0.3"], ["/guide/", "0.8"], ...GUIDES.map((g) => [`/guide/${g.slug}/`, "0.8"])]
    .map(([u, pr]) => `  <url>\n    <loc>${SITE}${u}</loc>\n    <lastmod>${today}</lastmod>\n    <changefreq>monthly</changefreq>\n    <priority>${pr}</priority>\n  </url>`).join("\n");
  const images = products.map((p) => `    <image:image><image:loc>${SITE}${esc(p.image)}</image:loc><image:title>${esc(p.name)} ${esc(p.weight)}</image:title></image:image>`).join("\n");
  return `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">
  <url>
    <loc>${SITE}/</loc>
    <lastmod>${today}</lastmod>
    <changefreq>weekly</changefreq>
    <priority>1.0</priority>
${images}
  </url>
${extra}
</urlset>
`;
}

function buildLlms(products) {
  const lines = products.map((p) => `- ${p.name} (${p.weight}): ৳${p.price}`).join("\n");
  return `# ${BUSINESS.name} (Pure Enza)

> Pure Enza is an online store in Bashundhara, Dhaka, Bangladesh selling pure rice, mustard and olive oil, buffalo ghee, milk, yogurt (doi), spices and tea. Orders are placed on ${SITE}/ or by phone/WhatsApp. Cash on delivery is available.
> পিওর এনজা — বসুন্ধরা, ঢাকা ভিত্তিক খাঁটি খাদ্যপণ্যের অনলাইন দোকান।

## Key facts
- Website: ${SITE}/
- Location: ${BUSINESS.street}, Dhaka, Bangladesh
- Phone / WhatsApp: ${BUSINESS.phoneDisplay}
- Email: ${BUSINESS.email}
- Support hours: 9:00 AM – 9:00 PM
- Delivery: ৳${BUSINESS.delivery} within Dhaka
- Payment: Cash on delivery
- Currency: BDT (৳)
- Language: Bangla (with English toggle)

## Products and prices (BDT)
${lines}

## How to order
1. Open ${SITE}/ and add products to the bag.
2. Checkout with name, mobile number and address (no account required), or order by WhatsApp/phone.
3. Staff call shortly to confirm the order.
4. Track status (received, processing, shipped, delivered) from the customer dashboard after signing in with Google, or with mobile number + order number.

## Pages
- ${SITE}/ — storefront (all products, ordering)
- ${SITE}/about/ — business fact sheet (address, phone, hours, delivery, payment, FAQ)
- ${SITE}/guide/ — buying guides (Bangla)
${GUIDES.map((g) => `- ${SITE}/guide/${g.slug}/ — ${g.title}`).join("\n")}
`;
}

export default function seoPlugin() {
  return {
    name: "pureenza-seo",
    transformIndexHtml: {
      order: "pre",
      handler(html) {
        const products = readProducts();
        if (!products.length) return html;
        return html
          .replace("<!--SEO_JSONLD-->", buildJsonLd(products))
          .replace("<!--SEO_PRERENDER-->", buildPrerender(products));
      },
    },
    generateBundle() {
      const products = readProducts();
      if (!products.length) return;
      this.emitFile({ type: "asset", fileName: "sitemap.xml", source: buildSitemap(products) });
      this.emitFile({ type: "asset", fileName: "llms.txt", source: buildLlms(products) });
      const today = new Date().toISOString().slice(0, 10);
      this.emitFile({ type: "asset", fileName: "guide/index.html", source: guideIndexPage(products, today) });
      this.emitFile({ type: "asset", fileName: "about/index.html", source: aboutPage(products, today, FAQ(products)) });
      this.emitFile({ type: "asset", fileName: "privacy/index.html", source: privacyPage(products, today) });
      this.emitFile({ type: "asset", fileName: "data-deletion/index.html", source: dataDeletionPage(products, today) });
      for (const g of GUIDES) this.emitFile({ type: "asset", fileName: `guide/${g.slug}/index.html`, source: guidePage(g, products, today) });
    },
  };
}

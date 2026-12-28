// প্রতিটি পণ্য ও ক্যাটাগরির আলাদা স্ট্যাটিক পেজ (React ছাড়াই পড়া যায়)।
// পণ্যের তালিকা, দাম ও ছবি CardsSection.jsx থেকে আসে — দাম বদলালে নিজে থেকে হালনাগাদ হয়।
// নিয়ম: কোনো ভুয়া দাবি (১০০% খাঁটি, রোগ সারায়, ডেলিভারির নির্দিষ্ট দিন ইত্যাদি) লেখা যাবে না।
import { GUIDES } from "./guides.js";
import { shell, crumbLd, faqLd, esc, toBn } from "./pages.js";

const SITE = "https://pureenza.com";
const PHONE = "+8801711773290";
const PHONE_DISPLAY = "+880 1711-773290";
const DELIVERY = 60;

// URL-এ ইংরেজি নাম (id ধরে)। নতুন পণ্য যোগ হলে না থাকলে product-<id> হবে।
const SLUGS = {
  1: "khir-katari-chal",
  2: "malai-najisha-chal",
  3: "khir-godom-29-chal",
  4: "khir-godom-28-chal",
  5: "sorishar-tel",
  6: "olive-oil",
  7: "kashmiri-morich-guro",
  8: "holud-guro",
  9: "mohisher-dudher-ghee",
  10: "mohisher-dudh",
  11: "bograr-doi",
  12: "premium-cha",
};
export const productSlug = (p) => SLUGS[p.id] || `product-${p.id}`;
export const productPath = (p) => `/product/${productSlug(p)}/`;

export const CATEGORIES = [
  {
    slug: "rice", name: "চাল", en: "Rice", cats: ["rice"],
    intro: "দৈনন্দিন ভাত থেকে পোলাও-খিচুড়ি পর্যন্ত — Pure Enza-তে বাছাই করা চালের কয়েকটি জাত পাওয়া যায়। প্রতিটি ১ কেজির প্যাকেটে।",
    tips: ["রান্নার আগে চাল ২-৩ বার ধুয়ে নিন।", "শুকনো, ঠান্ডা জায়গায় বায়ুরোধী পাত্রে রাখুন, যাতে পোকা ও আর্দ্রতা না লাগে।", "নতুন জাত চেখে দেখতে চাইলে ১ কেজির প্যাকেট দিয়ে শুরু করতে পারেন।"],
  },
  {
    slug: "oil", name: "তেল", en: "Oil", cats: ["oil"],
    intro: "রান্নার জন্য সরিষার তেল এবং অলিভ অয়েল — দুটোই ১ লিটারের বোতলে পাওয়া যায়।",
    tips: ["কেনার আগে লেবেলে উৎপাদনের তারিখ, মেয়াদোত্তীর্ণের তারিখ ও উপাদানের তালিকা দেখুন।", "তেল রোদ থেকে দূরে, ঠান্ডা জায়গায় ঢাকনা শক্ত করে রাখুন।"],
  },
  {
    slug: "spices", name: "মসলা", en: "Spices", cats: ["chili", "turmeric"],
    intro: "কাশ্মীরি মরিচ ও হলুদের গুঁড়া — রান্নার রং ও স্বাদের জন্য। প্রতিটি ৫০০ গ্রামের প্যাকেটে।",
    tips: ["গুঁড়া মসলা ব্যবহারের পর প্যাকেটের মুখ ভালোভাবে বন্ধ করে রাখুন।", "ভেজা চামচ মসলার পাত্রে ঢোকাবেন না, এতে মসলা নষ্ট হতে পারে।"],
  },
  {
    slug: "ghee", name: "ঘি", en: "Ghee", cats: ["ghee"],
    intro: "মহিষের দুধের ঘি — পোলাও, খিচুড়ি, পরোটা ও মিষ্টির জন্য। ১ লিটারের পাত্রে।",
    tips: ["ঘি পরিষ্কার, শুকনো চামচে তুলুন।", "ঠান্ডা ও শুকনো জায়গায় ঢাকনা বন্ধ করে রাখুন।"],
  },
  {
    slug: "milk", name: "দুধ", en: "Milk", cats: ["milk"],
    intro: "মহিষের দুধ ৫০০ মিলির বোতলে অর্ডার করা যায়।",
    tips: ["দুধ পেয়ে ফ্রিজে রাখুন এবং লেবেলের নির্দেশনা অনুযায়ী ব্যবহার করুন।"],
  },
  {
    slug: "yogurt-doi", name: "দই", en: "Yogurt (Doi)", cats: ["doi"],
    intro: "বগুড়ার দই ১ লিটারের পাত্রে অর্ডার করা যায়।",
    tips: ["দই ফ্রিজে বা ঠান্ডা জায়গায় রাখুন।", "খোলার পর পরিষ্কার চামচ ব্যবহার করুন।"],
  },
  {
    slug: "tea", name: "চা", en: "Tea", cats: ["tea"],
    intro: "প্রিমিয়াম চা ৫০০ গ্রামের প্যাকেটে।",
    tips: ["চা পাতা বায়ুরোধী পাত্রে শুকনো জায়গায় রাখুন।", "ব্যবহারের পর প্যাকেটের মুখ ভালোভাবে বন্ধ করুন।"],
  },
];
export const categoryPath = (c) => `/category/${c.slug}/`;
const categoryOf = (p) => CATEGORIES.find((c) => c.cats.includes(p.category));

const priceValidUntil = (today) => {
  const d = new Date(`${today}T00:00:00Z`);
  d.setUTCFullYear(d.getUTCFullYear() + 1);
  return d.toISOString().slice(0, 10);
};

export const shippingDetails = {
  "@type": "OfferShippingDetails",
  shippingRate: { "@type": "MonetaryAmount", value: DELIVERY, currency: "BDT" },
  shippingDestination: { "@type": "DefinedRegion", addressCountry: "BD", addressRegion: "Dhaka" },
};

const waLink = (text) => `https://wa.me/8801711773290?text=${encodeURIComponent(text)}`;

const productFaq = (p) => [
  [`${p.name} (${p.weight})-এর দাম কত?`, `${p.name} ${p.weight}-এর বর্তমান দাম ${toBn(p.price)} টাকা${p.originalPrice ? ` (আগের দাম ${toBn(p.originalPrice)} টাকা)` : ""}। দাম বদলাতে পারে, তাই অর্ডারের আগে সাইটে দেখে নিন।`],
  [`${p.name} কীভাবে অর্ডার করব?`, `pureenza.com-এ পণ্যটি ব্যাগে যোগ করে চেকআউটে নাম, মোবাইল নম্বর ও ঠিকানা দিলেই অর্ডার হয়ে যায়। অ্যাকাউন্ট ছাড়াও অর্ডার করা যায়। চাইলে WhatsApp বা ফোনে ${PHONE_DISPLAY} নম্বরেও অর্ডার করা যায়।`],
  ["ডেলিভারি চার্জ কত?", `ঢাকায় ডেলিভারি চার্জ ${toBn(DELIVERY)} টাকা।`],
  ["পেমেন্ট কীভাবে করব?", "ক্যাশ অন ডেলিভারি সুবিধা আছে, অর্থাৎ পণ্য হাতে পেয়ে টাকা দিতে পারবেন।"],
  ["অর্ডারের পর কী হয়?", "অর্ডার করার পর আমাদের একজন প্রতিনিধি কিছুক্ষণের মধ্যে ফোন করে অর্ডার কনফার্ম করেন।"],
];

export function productPage(p, products, today) {
  const path = productPath(p);
  const cat = categoryOf(p);
  const faq = productFaq(p);
  const image = `${SITE}${p.image}`;
  const guides = GUIDES.filter((g) => g.categories.includes(p.category));
  const related = products.filter((x) => x.id !== p.id && cat && cat.cats.includes(x.category));
  const others = products.filter((x) => x.id !== p.id && !related.includes(x)).slice(0, 4);
  const save = p.originalPrice && p.originalPrice > p.price ? Math.round(((p.originalPrice - p.price) / p.originalPrice) * 100) : 0;
  const title = `${p.name} ${p.weight} — দাম ৳${toBn(p.price)}, ঢাকায় অনলাইন অর্ডার`;
  const description = `${p.name} (${p.weight}) Pure Enza থেকে ৳${toBn(p.price)} টাকায়। ক্যাশ অন ডেলিভারি, ঢাকায় ডেলিভারি চার্জ ${toBn(DELIVERY)} টাকা। অনলাইনে বা WhatsApp-এ অর্ডার করুন।`;
  const orderMsg = `আসসালামু আলাইকুম, আমি "${p.name} (${p.weight})" অর্ডার করতে চাই।`;

  const relatedHtml = [...related, ...others].length
    ? `<h2>আরও পণ্য</h2><ul class="prods">${[...related, ...others].map((x) => `<li><img src="${esc(x.image)}" alt="${esc(x.name)} ${esc(x.weight)} — Pure Enza" width="56" height="56" loading="lazy"><span><a href="${productPath(x)}"><strong>${esc(x.name)}</strong></a><small>${esc(x.weight)} — ৳${toBn(x.price)}</small></span></li>`).join("")}</ul>`
    : "";

  const body = `<main><nav class="crumb"><a href="/">হোম</a> › ${cat ? `<a href="${categoryPath(cat)}">${esc(cat.name)}</a> › ` : ""}${esc(p.name)}</nav>
<article class="pdp">
<img class="hero" src="${esc(p.image)}" alt="${esc(p.name)} ${esc(p.weight)} — Pure Enza" width="420" height="420" fetchpriority="high">
<div>
<h1>${esc(p.name)} — ${esc(p.weight)}</h1>
<p class="price">৳${toBn(p.price)}${p.originalPrice > p.price ? `<del>৳${toBn(p.originalPrice)}</del>` : ""} <small>${save ? `(${toBn(save)}% ছাড়) · ` : ""}${esc(p.weight)}</small></p>
<p>${esc(p.name)} Pure Enza Natural Foods-এর বাছাই করা পণ্য। বসুন্ধরা, ঢাকা থেকে অনলাইনে বা WhatsApp-এ অর্ডার করা যায়, ক্যাশ অন ডেলিভারিতে।</p>
<p><a class="cta" href="/#products">অর্ডার করুন</a><a class="cta wa" href="${waLink(orderMsg)}">WhatsApp-এ অর্ডার</a><a class="cta" href="tel:${PHONE}">কল করুন</a></p>
<table class="spec">
<tr><th>পণ্য</th><td>${esc(p.name)}</td></tr>
<tr><th>ওজন / পরিমাণ</th><td>${esc(p.weight)}</td></tr>
<tr><th>ব্র্যান্ড</th><td>Pure Enza</td></tr>
${cat ? `<tr><th>ক্যাটাগরি</th><td><a href="${categoryPath(cat)}">${esc(cat.name)}</a></td></tr>` : ""}
<tr><th>দাম</th><td>৳${toBn(p.price)}</td></tr>
<tr><th>ডেলিভারি</th><td>ঢাকায় ${toBn(DELIVERY)} টাকা</td></tr>
<tr><th>পেমেন্ট</th><td>ক্যাশ অন ডেলিভারি</td></tr>
<tr><th>উপলব্ধতা</th><td>স্টকে আছে</td></tr>
</table>
</div>
</article>
${cat && cat.tips.length ? `<h2>ব্যবহার ও সংরক্ষণের টিপস</h2><ul>${cat.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
${guides.length ? `<h2>কেনার আগে পড়ুন</h2><ul>${guides.map((g) => `<li><a href="/guide/${g.slug}/">${esc(g.title)}</a></li>`).join("")}</ul>` : ""}
<h2>সাধারণ প্রশ্ন ও উত্তর</h2>
${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}
${relatedHtml}
<p><a class="cta" href="/#products">সব পণ্য দেখুন</a></p>
</main>`;

  const product = {
    "@context": "https://schema.org", "@type": "Product", "@id": `${SITE}${path}#product`,
    name: `${p.name} (${p.weight})`, url: `${SITE}${path}`, image: [image], sku: `PE-${p.id}`,
    description: `${p.name} — Pure Enza Natural Foods-এর বাছাই করা পণ্য, ${p.weight}।`,
    brand: { "@type": "Brand", name: "Pure Enza" }, category: cat ? cat.name : "খাদ্যপণ্য",
    offers: {
      "@type": "Offer", url: `${SITE}${path}`, price: p.price, priceCurrency: "BDT", priceValidUntil: priceValidUntil(today),
      availability: p.inStock === false ? "https://schema.org/OutOfStock" : "https://schema.org/InStock", itemCondition: "https://schema.org/NewCondition",
      seller: { "@id": `${SITE}/#business` }, shippingDetails,
    },
  };
  return shell({
    path, title, description, body, products, type: "product", image,
    jsonld: [product, faqLd(faq), crumbLd([["হোম", "/"], ...(cat ? [[cat.name, categoryPath(cat)]] : []), [p.name, path]])],
  });
}

export function categoryPage(c, products, today) {
  const path = categoryPath(c);
  const list = products.filter((p) => c.cats.includes(p.category));
  const guides = GUIDES.filter((g) => g.categories.some((x) => c.cats.includes(x)));
  const names = list.map((p) => p.name).join(", ");
  const title = `${c.name} — অনলাইনে কিনুন, ঢাকায় ডেলিভারি`;
  const description = `Pure Enza-তে ${c.name} অনলাইনে অর্ডার করুন: ${names}। ক্যাশ অন ডেলিভারি, ঢাকায় ডেলিভারি চার্জ ${toBn(DELIVERY)} টাকা।`.slice(0, 200);
  const faq = [
    [`Pure Enza-তে কোন কোন ${c.name} পাওয়া যায়?`, `বর্তমানে পাওয়া যায়: ${list.map((p) => `${p.name} (${p.weight}) ৳${toBn(p.price)}`).join(", ")}।`],
    ["ডেলিভারি চার্জ কত?", `ঢাকায় ডেলিভারি চার্জ ${toBn(DELIVERY)} টাকা। ক্যাশ অন ডেলিভারিতে পণ্য হাতে পেয়ে টাকা দিতে পারবেন।`],
    ["কীভাবে অর্ডার করব?", `pureenza.com-এ পণ্য ব্যাগে যোগ করে চেকআউট করুন, অথবা WhatsApp/ফোনে ${PHONE_DISPLAY} নম্বরে জানান।`],
  ];
  const items = list.map((p) => `<li><img src="${esc(p.image)}" alt="${esc(p.name)} ${esc(p.weight)} — Pure Enza" width="56" height="56" loading="lazy"><span><a href="${productPath(p)}"><strong>${esc(p.name)}</strong></a><small>${esc(p.weight)} — ৳${toBn(p.price)}</small></span></li>`).join("");
  const body = `<main><nav class="crumb"><a href="/">হোম</a> › ${esc(c.name)}</nav>
<h1>${esc(c.name)} — Pure Enza</h1>
<p class="lead">${esc(c.intro)}</p>
<ul class="prods">${items}</ul>
<p><a class="cta" href="/#products">অর্ডার করুন</a><a class="cta wa" href="${waLink(`আসসালামু আলাইকুম, আমি ${c.name} অর্ডার করতে চাই।`)}">WhatsApp করুন</a></p>
${c.tips.length ? `<h2>কেনা ও সংরক্ষণের টিপস</h2><ul>${c.tips.map((t) => `<li>${esc(t)}</li>`).join("")}</ul>` : ""}
${guides.length ? `<h2>কেনার গাইড</h2><ul>${guides.map((g) => `<li><a href="/guide/${g.slug}/">${esc(g.title)}</a></li>`).join("")}</ul>` : ""}
<h2>সাধারণ প্রশ্ন ও উত্তর</h2>
${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}
<h2>অন্যান্য ক্যাটাগরি</h2><ul>${CATEGORIES.filter((x) => x.slug !== c.slug).map((x) => `<li><a href="${categoryPath(x)}">${esc(x.name)}</a></li>`).join("")}</ul>
</main>`;
  const collection = {
    "@context": "https://schema.org", "@type": "CollectionPage", name: `${c.name} — Pure Enza`, url: `${SITE}${path}`, inLanguage: "bn-BD",
    isPartOf: { "@id": `${SITE}/#website` }, dateModified: today,
    mainEntity: {
      "@type": "ItemList",
      itemListElement: list.map((p, i) => ({ "@type": "ListItem", position: i + 1, url: `${SITE}${productPath(p)}`, name: `${p.name} (${p.weight})` })),
    },
  };
  return shell({
    path, title, description, body, products, type: "website",
    image: list[0] ? `${SITE}${list[0].image}` : undefined,
    jsonld: [collection, faqLd(faq), crumbLd([["হোম", "/"], [c.name, path]])],
  });
}

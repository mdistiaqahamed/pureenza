// গাইড পাতা ও "আমাদের সম্পর্কে" পাতার স্ট্যাটিক HTML বানায় (React ছাড়াই, তাই সার্চ ইঞ্জিন ও AI সরাসরি পড়তে পারে)।
import { GUIDES } from "./guides.js";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
export const toBn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);
export const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
const json = (o) => `<script type="application/ld+json">${JSON.stringify(o).replace(/</g, "\\u003c")}</script>`;

const CSS = `
:root{--g:#103d29;--gold:#b58b3b;--cream:#fbf6ea;--ink:#23352b}
*{box-sizing:border-box}body{margin:0;background:var(--cream);color:var(--ink);font-family:"Noto Sans Bengali","Hind Siliguri",system-ui,-apple-system,"Segoe UI",sans-serif;line-height:1.85;font-size:17px}
header{background:var(--g);color:#fff6df;padding:14px 20px;display:flex;align-items:center;justify-content:space-between;gap:12px;flex-wrap:wrap}
header a{color:#fff6df;text-decoration:none}.brand{display:flex;align-items:center;gap:10px;font-weight:700;font-size:20px;font-family:Georgia,serif}
.brand img{width:34px;height:34px;object-fit:contain}.shop{background:var(--gold);color:#fff;padding:8px 16px;border-radius:999px;font-size:15px;font-weight:700}
main{max-width:780px;margin:0 auto;padding:28px 20px 56px}
nav.crumb{font-size:14px;color:#6b7a70;margin-bottom:12px}nav.crumb a{color:var(--g)}
h1{font-size:clamp(26px,5vw,36px);line-height:1.35;color:var(--g);margin:0 0 14px}
h2{font-size:22px;color:var(--g);margin:32px 0 8px;border-left:4px solid var(--gold);padding-left:10px}
h3{font-size:18px;color:var(--g);margin:20px 0 4px}p{margin:0 0 12px}.lead{font-size:18px}
ul{padding-left:20px}li{margin:6px 0}
.card{background:#fff;border:1px solid #e8dcc0;border-radius:14px;padding:16px 18px;margin:18px 0}
.prods{list-style:none;padding:0;display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:10px}
.prods li{background:#fff;border:1px solid #e8dcc0;border-radius:12px;padding:10px;display:flex;gap:10px;align-items:center;margin:0}
.prods img{width:56px;height:56px;object-fit:contain;flex:none}.prods small{display:block;color:#6b7a70}
.cta{display:inline-block;background:var(--g);color:#fff6df;padding:12px 22px;border-radius:999px;text-decoration:none;font-weight:700;margin:6px 8px 6px 0}
.cta.wa{background:#1f9d55;color:#fff}
.pdp{display:grid;grid-template-columns:minmax(0,1fr);gap:20px}.pdp img.hero{width:100%;max-width:420px;height:auto;aspect-ratio:1/1;object-fit:contain;background:#fff;border:1px solid #e8dcc0;border-radius:16px;margin:0 auto}
@media(min-width:760px){.pdp{grid-template-columns:minmax(0,5fr) minmax(0,6fr);align-items:start}}
.price{font-size:32px;font-weight:800;color:var(--g);margin:6px 0}.price del{font-size:18px;color:#7a8a80;font-weight:400;margin-left:8px}.price small{font-size:14px;color:#6b7a70;font-weight:400}
table.spec{width:100%;border-collapse:collapse;margin:8px 0 16px}table.spec th,table.spec td{text-align:left;padding:9px 6px;border-bottom:1px solid #eadfc4;font-size:16px;vertical-align:top}table.spec th{color:#5b6b61;width:38%;font-weight:600}
.more a{color:var(--g)}footer{background:var(--g);color:#e6dcc0;padding:24px 20px;font-size:15px}footer a{color:#f0d98a}
`;

export function shell({ path, title, description, body, jsonld, products, type = "article", image = "https://pureenza.com/og-image.jpg" }) {
  const url = `https://pureenza.com${path}`;
  return `<!doctype html>
<html lang="bn">
<head>
<meta charset="UTF-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${esc(title)} | Pure Enza</title>
<meta name="description" content="${esc(description)}">
<meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1">
<link rel="canonical" href="${url}">
<link rel="icon" type="image/png" href="/pure-enza-golden-logo-transparent.png">
<meta name="theme-color" content="#103d29">
<meta property="og:type" content="${type}">
<meta property="og:site_name" content="Pure Enza">
<meta property="og:locale" content="bn_BD">
<meta property="og:title" content="${esc(title)}">
<meta property="og:description" content="${esc(description)}">
<meta property="og:url" content="${url}">
<meta property="og:image" content="${esc(image)}">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="${esc(title)}">
<meta name="twitter:description" content="${esc(description)}">
<meta name="twitter:image" content="${esc(image)}">
${jsonld.map(json).join("\n")}
<style>${CSS}</style>
</head>
<body>
<header><a class="brand" href="/"><img src="/pure-enza-golden-logo-transparent.png" alt="Pure Enza লোগো" width="34" height="34">Pure Enza</a><a class="shop" href="/">দোকানে যান</a></header>
${body}
<footer><strong>Pure Enza</strong> — বসুন্ধরা, ঢাকা। ফোন ও WhatsApp: <a href="tel:+8801711773290">+880 1711-773290</a>। ইমেইল: <a href="mailto:info.pureenza@gmail.com">info.pureenza@gmail.com</a>। সময়: সকাল ৯টা – রাত ৯টা।<br>
<a href="/">হোম</a> · <a href="/category/rice/">চাল</a> · <a href="/category/oil/">তেল</a> · <a href="/category/ghee/">ঘি</a> · <a href="/category/yogurt-doi/">দই</a> · <a href="/about/">আমাদের সম্পর্কে</a> · <a href="/guide/">কেনার গাইড</a> · <a href="/privacy/">প্রাইভেসি পলিসি</a></footer>
</body>
</html>`;
}

function productList(products, cats) {
  const list = products.filter((p) => cats.includes(p.category));
  if (!list.length) return "";
  const items = list.map((p) => `<li><img src="${esc(p.image)}" alt="${esc(p.name)} — Pure Enza" loading="lazy"><span><a href="/"><strong>${esc(p.name)}</strong></a><small>${esc(p.weight)} — ৳${toBn(p.price)}</small></span></li>`).join("");
  return `<h2>Pure Enza-তে পাওয়া যায়</h2><ul class="prods">${items}</ul><p>অর্ডার করতে <a href="/">pureenza.com</a>-এ যান অথবা WhatsApp-এ জানান। ঢাকায় ডেলিভারি চার্জ ৬০ টাকা, ক্যাশ অন ডেলিভারি আছে।</p>`;
}

export const cta = `<p><a class="cta" href="/">অর্ডার করুন</a><a class="cta wa" href="https://wa.me/8801711773290">WhatsApp করুন</a></p>`;

export const crumbLd = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `https://pureenza.com${path}` })),
});

export const faqLd = (faq) => ({
  "@context": "https://schema.org", "@type": "FAQPage", inLanguage: "bn-BD",
  mainEntity: faq.map(([q, a]) => ({ "@type": "Question", name: q, acceptedAnswer: { "@type": "Answer", text: a } })),
});

export function guidePage(g, products, today) {
  const path = `/guide/${g.slug}/`;
  const others = GUIDES.filter((x) => x.slug !== g.slug).map((x) => `<li><a href="/guide/${x.slug}/">${esc(x.title)}</a></li>`).join("");
  const body = `<main><nav class="crumb"><a href="/">হোম</a> › <a href="/guide/">গাইড</a> › ${esc(g.title)}</nav>
<article>
<h1>${esc(g.title)}</h1>
<p class="lead">${esc(g.intro)}</p>
${g.sections.map((s) => `<h2>${esc(s.h)}</h2>${s.p.map((t) => `<p>${esc(t)}</p>`).join("")}`).join("")}
<h2>সাধারণ প্রশ্ন ও উত্তর</h2>
${g.faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}
${productList(products, g.categories)}
${cta}
</article>
<div class="card more"><strong>আরও গাইড</strong><ul>${others}</ul></div></main>`;
  const article = {
    "@context": "https://schema.org", "@type": "Article", headline: g.title, description: g.description, inLanguage: "bn-BD",
    mainEntityOfPage: `https://pureenza.com${path}`, image: "https://pureenza.com/og-image.jpg",
    datePublished: "2026-12-16", dateModified: today,
    author: { "@type": "Organization", "@id": "https://pureenza.com/#business", name: "Pure Enza" },
    publisher: { "@type": "Organization", "@id": "https://pureenza.com/#business", name: "Pure Enza", logo: { "@type": "ImageObject", url: "https://pureenza.com/pure-enza-golden-logo-transparent.png" } },
  };
  return shell({
    path, title: g.title, description: g.description, body, products,
    jsonld: [article, faqLd(g.faq), crumbLd([["হোম", "/"], ["গাইড", "/guide/"], [g.title, path]])],
  });
}

export function guideIndexPage(products, today) {
  const path = "/guide/";
  const body = `<main><nav class="crumb"><a href="/">হোম</a> › গাইড</nav>
<h1>খাঁটি খাদ্যপণ্য কেনার গাইড</h1>
<p class="lead">চাল, সরিষার তেল, ঘি, দই ও অন্যান্য পণ্য কেনার সময় কী দেখবেন, কীভাবে রাখবেন এবং ঢাকায় অনলাইনে কীভাবে অর্ডার করবেন — সহজ ভাষায়।</p>
<ul>${GUIDES.map((g) => `<li><a href="/guide/${g.slug}/"><strong>${esc(g.title)}</strong></a><br>${esc(g.description)}</li>`).join("")}</ul>
${cta}</main>`;
  return shell({
    path, title: "খাঁটি খাদ্যপণ্য কেনার গাইড", description: "চাল, সরিষার তেল, ঘি, দই কেনার সময় কী দেখবেন এবং ঢাকায় অনলাইনে অর্ডারের নিয়ম।", body, products,
    jsonld: [crumbLd([["হোম", "/"], ["গাইড", path]]), { "@context": "https://schema.org", "@type": "CollectionPage", name: "খাঁটি খাদ্যপণ্য কেনার গাইড", url: `https://pureenza.com${path}`, dateModified: today, inLanguage: "bn-BD" }],
  });
}

export function aboutPage(products, today, faq) {
  const path = "/about/";
  const body = `<main><nav class="crumb"><a href="/">হোম</a> › আমাদের সম্পর্কে</nav>
<h1>Pure Enza সম্পর্কে</h1>
<p class="lead">Pure Enza বসুন্ধরা, ঢাকা ভিত্তিক একটি অনলাইন খাদ্যপণ্যের দোকান। আমরা বাছাই করা চাল, সরিষার তেল, অলিভ অয়েল, ঘি, দুধ, দই, মসলা ও চা ঢাকার ভেতরে বাসায় পৌঁছে দিই।</p>
<div class="card"><h3>এক নজরে</h3><ul>
<li><strong>নাম:</strong> Pure Enza (পিওর এনজা)</li>
<li><strong>ওয়েবসাইট:</strong> <a href="/">pureenza.com</a></li>
<li><strong>ঠিকানা:</strong> বসুন্ধরা, ঢাকা, বাংলাদেশ</li>
<li><strong>ফোন ও WhatsApp:</strong> +880 1711-773290</li>
<li><strong>ইমেইল:</strong> info.pureenza@gmail.com</li>
<li><strong>সহায়তার সময়:</strong> সকাল ৯টা – রাত ৯টা</li>
<li><strong>ডেলিভারি:</strong> ঢাকার ভেতরে, চার্জ ৬০ টাকা</li>
<li><strong>পেমেন্ট:</strong> ক্যাশ অন ডেলিভারি</li>
</ul></div>
<h2>আমরা কী বিক্রি করি</h2>
<ul class="prods">${products.map((p) => `<li><img src="${esc(p.image)}" alt="${esc(p.name)} — Pure Enza" loading="lazy"><span><strong>${esc(p.name)}</strong><small>${esc(p.weight)} — ৳${toBn(p.price)}</small></span></li>`).join("")}</ul>
<h2>সাধারণ প্রশ্ন ও উত্তর</h2>
${faq.map(([q, a]) => `<h3>${esc(q)}</h3><p>${esc(a)}</p>`).join("")}
${cta}</main>`;
  return shell({
    path, title: "Pure Enza সম্পর্কে — ঢাকার অনলাইন খাদ্যপণ্যের দোকান", description: "Pure Enza বসুন্ধরা, ঢাকা ভিত্তিক অনলাইন খাদ্যপণ্যের দোকান। ঠিকানা, ফোন, ডেলিভারি, পেমেন্ট ও পণ্যের তালিকা।", body, products, type: "website",
    jsonld: [{ "@context": "https://schema.org", "@type": "AboutPage", url: `https://pureenza.com${path}`, name: "Pure Enza সম্পর্কে", dateModified: today, inLanguage: "bn-BD", about: { "@id": "https://pureenza.com/#business" } }, faqLd(faq), crumbLd([["হোম", "/"], ["আমাদের সম্পর্কে", path]])],
  });
}

export function privacyPage(products, today) {
  const path = "/privacy/";
  const body = `<main><nav class="crumb"><a href="/">হোম</a> › প্রাইভেসি পলিসি</nav>
<h1>প্রাইভেসি পলিসি</h1>
<p class="lead">Pure Enza (pureenza.com) আপনার ব্যক্তিগত তথ্যের গোপনীয়তাকে গুরুত্ব দেয়। এই পাতায় বলা আছে আমরা কোন তথ্য নিই, কেন নিই এবং কীভাবে মুছে ফেলা যায়। সর্বশেষ হালনাগাদ: ${today}।</p>
<h2>আমরা কোন তথ্য সংগ্রহ করি</h2>
<ul><li>অর্ডারের জন্য: নাম, ফোন নম্বর, ডেলিভারির ঠিকানা এবং অর্ডারের পণ্যের তালিকা।</li>
<li>অ্যাকাউন্ট খুললে: ইমেইল ও নাম (Google/Firebase লগইনের মাধ্যমে)।</li>
<li>আমাদের Facebook পেজের Messenger-এ মেসেজ করলে: আপনার মেসেজের লেখা এবং Facebook-এ দেখানো নাম।</li></ul>
<h2>তথ্য কীভাবে ব্যবহার হয়</h2>
<ul><li>শুধু আপনার অর্ডার নেওয়া, ডেলিভারি করা এবং প্রশ্নের উত্তর দেওয়ার কাজে।</li>
<li>আমরা আপনার তথ্য বিক্রি করি না এবং বিজ্ঞাপনদাতাদের দিই না।</li></ul>
<h2>Messenger-এ স্বয়ংক্রিয় (AI) সহকারী</h2>
<p>আমাদের Facebook পেজের Messenger-এ একটি AI সহকারী পণ্য, দাম ও ডেলিভারি নিয়ে প্রশ্নের উত্তর দেয় এবং অর্ডার নিতে সাহায্য করে। উত্তর তৈরি করতে আপনার মেসেজের লেখা Anthropic-এর Claude বা Google-এর Gemini AI সেবায় পাঠানো হয়। জটিল বিষয়ে আমাদের কর্মী নিজে উত্তর দেন। AI ভুল করতে পারে, তাই অর্ডার নিশ্চিত করার আগে নাম, ফোন ও ঠিকানা আপনাকে আবার দেখানো হয়।</p>
<h2>তথ্য কতদিন থাকে</h2>
<ul><li>Messenger কথোপকথনের রেকর্ড ৯০ দিন পর স্বয়ংক্রিয়ভাবে মুছে যায়।</li>
<li>অর্ডারের তথ্য হিসাব ও ডেলিভারির প্রয়োজনে রাখা হয়।</li></ul>
<h2>তথ্য নিরাপত্তা</h2>
<p>আমরা তথ্য সুরক্ষিত ডেটাবেসে রাখি এবং শুধু অনুমোদিত ব্যক্তি অ্যাডমিন অংশে ঢুকতে পারেন। আপনার তথ্য মুছতে চাইলে <a href="/data-deletion/">তথ্য মুছে ফেলার নির্দেশনা</a> দেখুন।</p>
<h2>যোগাযোগ</h2>
<p>ইমেইল: <a href="mailto:info.pureenza@gmail.com">info.pureenza@gmail.com</a> · ফোন ও WhatsApp: +880 1711-773290 · ঠিকানা: বসুন্ধরা আবাসিক এলাকা, ঢাকা ১২২৯।</p></main>`;
  return shell({
    path, title: "প্রাইভেসি পলিসি", description: "Pure Enza কোন তথ্য সংগ্রহ করে, কীভাবে ব্যবহার করে, Messenger AI সহকারী ও তথ্য মুছে ফেলার নিয়ম।", body, products, type: "website",
    jsonld: [{ "@context": "https://schema.org", "@type": "WebPage", name: "প্রাইভেসি পলিসি", url: `https://pureenza.com${path}`, dateModified: today, inLanguage: "bn-BD" }, crumbLd([["হোম", "/"], ["প্রাইভেসি পলিসি", path]])],
  });
}

export function dataDeletionPage(products, today) {
  const path = "/data-deletion/";
  const body = `<main><nav class="crumb"><a href="/">হোম</a> › তথ্য মুছে ফেলার নির্দেশনা</nav>
<h1>আপনার তথ্য মুছে ফেলার নির্দেশনা</h1>
<p class="lead">Pure Enza-র কাছে থাকা আপনার তথ্য (অর্ডারের নাম, ফোন, ঠিকানা, Messenger কথোপকথন, অ্যাকাউন্ট) মুছে ফেলতে চাইলে নিচের যেকোনো একটি উপায়ে জানান।</p>
<h2>ধাপগুলো</h2>
<ol><li>ইমেইল করুন <a href="mailto:info.pureenza@gmail.com">info.pureenza@gmail.com</a> ঠিকানায়। বিষয়ে লিখুন "তথ্য মুছুন" এবং যে ফোন নম্বর বা Facebook নাম দিয়ে যোগাযোগ করেছিলেন তা জানান।</li>
<li>অথবা আমাদের Facebook পেজে Messenger-এ লিখুন "আমার তথ্য মুছে দিন"।</li>
<li>অথবা WhatsApp করুন +880 1711-773290 নম্বরে।</li></ol>
<p>আমরা যাচাই করে ৭ কর্মদিবসের মধ্যে আপনার Messenger কথোপকথন ও ব্যক্তিগত তথ্য মুছে দেব। হিসাবের জন্য আইনত রাখতে হয় এমন অর্ডার রেকর্ড ছাড়া বাকি সব মুছে যাবে।</p>
<p>অ্যাকাউন্ট নিজে মুছতে চাইলে লগইন করে "আমার অ্যাকাউন্ট" পাতা থেকে অ্যাকাউন্ট ডিলিট করতে পারেন। আরও জানতে <a href="/privacy/">প্রাইভেসি পলিসি</a> দেখুন।</p></main>`;
  return shell({
    path, title: "তথ্য মুছে ফেলার নির্দেশনা", description: "Pure Enza-র কাছে থাকা আপনার ব্যক্তিগত তথ্য ও Messenger কথোপকথন মুছে ফেলার ধাপ।", body, products, type: "website",
    jsonld: [{ "@context": "https://schema.org", "@type": "WebPage", name: "তথ্য মুছে ফেলার নির্দেশনা", url: `https://pureenza.com${path}`, dateModified: today, inLanguage: "bn-BD" }, crumbLd([["হোম", "/"], ["তথ্য মুছে ফেলা", path]])],
  });
}

export const guideUrls = () => ["/guide/", ...GUIDES.map((g) => `/guide/${g.slug}/`), "/about/"];

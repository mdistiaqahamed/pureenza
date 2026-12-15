// গাইড পাতা ও "আমাদের সম্পর্কে" পাতার স্ট্যাটিক HTML বানায় (React ছাড়াই, তাই সার্চ ইঞ্জিন ও AI সরাসরি পড়তে পারে)।
import { GUIDES } from "./guides.js";

const BN_DIGITS = "০১২৩৪৫৬৭৮৯";
const toBn = (n) => String(n).replace(/\d/g, (d) => BN_DIGITS[d]);
const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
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
.more a{color:var(--g)}footer{background:var(--g);color:#e6dcc0;padding:24px 20px;font-size:15px}footer a{color:#f0d98a}
`;

function shell({ path, title, description, body, jsonld, products, type = "article" }) {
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
<meta property="og:image" content="https://pureenza.com/og-image.jpg">
<meta name="twitter:card" content="summary_large_image">
${jsonld.map(json).join("\n")}
<style>${CSS}</style>
</head>
<body>
<header><a class="brand" href="/"><img src="/pure-enza-golden-logo-transparent.png" alt="Pure Enza লোগো" width="34" height="34">Pure Enza</a><a class="shop" href="/">দোকানে যান</a></header>
${body}
<footer><strong>Pure Enza</strong> — বসুন্ধরা, ঢাকা। ফোন ও WhatsApp: <a href="tel:+8801711773290">+880 1711-773290</a>। ইমেইল: <a href="mailto:info.pureenza@gmail.com">info.pureenza@gmail.com</a>। সময়: সকাল ৯টা – রাত ৯টা।<br>
<a href="/">হোম</a> · <a href="/about/">আমাদের সম্পর্কে</a> · <a href="/guide/">কেনার গাইড</a></footer>
</body>
</html>`;
}

function productList(products, cats) {
  const list = products.filter((p) => cats.includes(p.category));
  if (!list.length) return "";
  const items = list.map((p) => `<li><img src="${esc(p.image)}" alt="${esc(p.name)} — Pure Enza" loading="lazy"><span><a href="/"><strong>${esc(p.name)}</strong></a><small>${esc(p.weight)} — ৳${toBn(p.price)}</small></span></li>`).join("");
  return `<h2>Pure Enza-তে পাওয়া যায়</h2><ul class="prods">${items}</ul><p>অর্ডার করতে <a href="/">pureenza.com</a>-এ যান অথবা WhatsApp-এ জানান। ঢাকায় ডেলিভারি চার্জ ৬০ টাকা, ক্যাশ অন ডেলিভারি আছে।</p>`;
}

const cta = `<p><a class="cta" href="/">অর্ডার করুন</a><a class="cta wa" href="https://wa.me/8801711773290">WhatsApp করুন</a></p>`;

const crumbLd = (items) => ({
  "@context": "https://schema.org", "@type": "BreadcrumbList",
  itemListElement: items.map(([name, path], i) => ({ "@type": "ListItem", position: i + 1, name, item: `https://pureenza.com${path}` })),
});

const faqLd = (faq) => ({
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

export const guideUrls = () => ["/guide/", ...GUIDES.map((g) => `/guide/${g.slug}/`), "/about/"];

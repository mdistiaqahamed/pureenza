// স্মার্ট সার্চ: বাংলা, Banglish (chal, morich, holud…), বানান ভুল ও সম্পর্কিত শব্দ — সব ধরেই পণ্য খুঁজে দেয়

const CATEGORY_BN = {
  rice: "চাল", oil: "তেল", chili: "মরিচ", turmeric: "হলুদ",
  ghee: "ঘি", milk: "দুধ", doi: "দই", tea: "চা",
};

// ক্যাটাগরির নাম/Banglish/English/বানান ভুলের রূপ
const CATEGORY_TERMS = {
  rice: "chal chaal chal cal chawl rice bhat bhaat ভাত চাল আতপ polao pulao polau",
  oil: "tel tael tail teil oil oyel oyl cooking ranna তেল রান্না",
  chili: "morich morik morish marich mirch morich chili chilli chilly lonka lanka jhal jhaal ঝাল মরিচ লংকা লঙ্কা গুঁড়া gura guro gurar powder pauder",
  turmeric: "holud halud holdi haldi hulud turmeric tumeric turmaric হলুদ gura guro gurar powder pauder",
  ghee: "ghee ghi ghe gawa gaowa gaoa ghritto ghrito buffalo mohish ঘি ঘী গাওয়া",
  milk: "dudh dud doodh dugdho milk mohish mohis buffalo দুধ",
  doi: "doi dohi dahi dai yogurt yoghurt yogurt curd bogura bogra mishti দই মিষ্টি",
  tea: "cha chai chaa tea tee liquor lickar premium চা চায়ের",
};

// পণ্য-নির্দিষ্ট শব্দ (id অনুযায়ী)
const PRODUCT_TERMS = {
  1: "khir katari kheer khirkatari kirkatari katari kheerkatari খির কাটারি কাটারিভোগ",
  2: "malai nazisha najisha nazirshail nazir shah nazirshah malaai nazishal মালাই নাজিশা নাজির শাহ",
  3: "khir godom kodom kadom gadam gadom gudom godam 29 kheer গদম কদম",
  4: "khir godom kodom kadom gadam gadom gudom godam 28 kheer গদম কদম",
  5: "shorisha sorisha soriser shorsher shorser mustard sarisha shorisar sorsher kachi ghani সরিষা সরিষার",
  6: "olive oliv olib oyel olive-oil অলিভ",
  7: "kashmiri kasmiri kashmir কাশ্মীরি",
  9: "mohisher mohish buffalo গাওয়া মহিষের",
  10: "mohisher mohish buffalo মহিষের",
  11: "bogurar bogra bogura বগুড়ার বগুড়া",
  12: "premium prime প্রিমিয়াম",
};

// সম্পর্কিত শব্দ → কোন ক্যাটাগরি দেখাবে
const RELATED = [
  { words: "moshla masala masla spice spices mosla মসলা মশলা", cats: ["chili", "turmeric"] },
  { words: "ranna randhon cooking রান্না রান্নার", cats: ["oil", "ghee", "chili", "turmeric", "rice"] },
  { words: "nasta nasta breakfast snack নাস্তা", cats: ["doi", "milk", "tea"] },
  { words: "pan drink drinks beverage পানীয়", cats: ["tea", "milk"] },
  { words: "mishti sweet dessert মিষ্টি", cats: ["doi"] },
  { words: "dairy doodh gorur", cats: ["milk", "ghee", "doi"] },
  { words: "jhal jhaal spicy hot ঝাল", cats: ["chili"] },
  { words: "bhaat bhat polao ভাত", cats: ["rice"] },
  { words: "gura guro powder গুঁড়া গুড়া", cats: ["chili", "turmeric"] },
];

const norm = (s) =>
  String(s || "").normalize("NFC").toLowerCase().replace(/[\u200c\u200d]/g, "").trim();

const isBangla = (s) => /[\u0980-\u09FF]/.test(s);

const tokenize = (s) =>
  norm(s).split(/[\s,.;:!?()\-_/]+/).filter(Boolean);

// Banglish-এর বানান-বিভ্রাট মিলিয়ে একই রূপে আনা
function phon(w) {
  return w
    .replace(/kh/g, "k").replace(/gh/g, "g").replace(/bh/g, "b").replace(/dh/g, "d")
    .replace(/th/g, "t").replace(/ph/g, "f").replace(/jh/g, "j")
    .replace(/sh/g, "s").replace(/ch/g, "c")
    .replace(/w/g, "o").replace(/v/g, "b").replace(/z/g, "j").replace(/y/g, "i").replace(/q/g, "k")
    .replace(/ee|ii/g, "i").replace(/oo|uu/g, "u").replace(/aa/g, "a")
    .replace(/o/g, "a")
    .replace(/ai|ei/g, "i")
    .replace(/(.)\1+/g, "$1");
}

function lev(a, b, max) {
  if (Math.abs(a.length - b.length) > max) return max + 1;
  const prev = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    let cur = [i];
    let rowMin = i;
    for (let j = 1; j <= b.length; j++) {
      cur[j] = Math.min(prev[j] + 1, cur[j - 1] + 1, prev[j - 1] + (a[i - 1] === b[j - 1] ? 0 : 1));
      if (cur[j] < rowMin) rowMin = cur[j];
    }
    if (rowMin > max) return max + 1;
    for (let j = 0; j <= b.length; j++) prev[j] = cur[j];
  }
  return prev[b.length];
}

// একটা query-শব্দ বনাম একটা key-শব্দ → স্কোর (০ = মেলেনি)
function matchToken(q, k) {
  if (q === k) return 100;
  if (q.length >= 1 && k.startsWith(q)) return 88 - Math.min(10, k.length - q.length);
  if (isBangla(q) || isBangla(k)) {
    if (q.length >= 2 && k.includes(q)) return 72;
    if (q.length >= 2 && k.length >= 3 && q[0] === k[0] && lev(q, k, 1) <= 1) return 62;
    return 0;
  }
  const pq = phon(q);
  const pk = phon(k);
  if (pq === pk) return 82;
  if (pq.length >= 3 && pk.startsWith(pq)) return 70;
  const max = pq.length <= 3 ? 0 : pq.length <= 5 ? 1 : 2;
  if (max > 0) {
    const d = lev(pq, pk, max);
    if (d <= max && (d === 1 || pq[0] === pk[0])) return 64 - d * 6;
  }
  return 0;
}

function keysFor(product) {
  const words = new Set([
    ...tokenize(product.name),
    ...tokenize(product.category),
    ...tokenize(CATEGORY_BN[product.category]),
    ...tokenize(CATEGORY_TERMS[product.category]),
    ...tokenize(PRODUCT_TERMS[product.id]),
  ]);
  return [...words];
}

function relatedBoost(q, category) {
  let best = 0;
  for (const group of RELATED) {
    if (!group.cats.includes(category)) continue;
    for (const w of tokenize(group.words)) {
      best = Math.max(best, matchToken(q, w) >= 80 ? 45 : 0);
    }
  }
  return best;
}

// products-এর প্রতিটির স্কোর; query ফাঁকা হলে null (সবই দেখাবে)
export function scoreProducts(products, query) {
  const tokens = tokenize(query);
  if (!tokens.length) return null;
  const scores = new Map();

  for (const product of products) {
    const keys = keysFor(product);
    let total = 0;
    let matched = 0;
    for (const q of tokens) {
      let best = 0;
      for (const k of keys) {
        const s = matchToken(q, k);
        if (s > best) best = s;
        if (best === 100) break;
      }
      if (best < 60) best = Math.max(best, relatedBoost(q, product.category));
      if (best >= 40) { total += best; matched += 1; }
    }
    if (matched && matched >= Math.ceil(tokens.length / 2)) {
      scores.set(product.id, total / tokens.length);
    }
  }
  // সঠিক মিল পেলে দুর্বল আন্দাজি ফলাফল বাদ
  const top = Math.max(0, ...scores.values());
  if (top >= 90) for (const [id, v] of scores) if (v < 40) scores.delete(id);
  return scores;
}

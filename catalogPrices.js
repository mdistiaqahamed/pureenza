// সার্ভারে অর্ডারের দাম যাচাইয়ের জন্য: সাইটের ১২টি বিল্ট-ইন পণ্যের আসল দাম কোড থেকে পড়ে।
// (src/Components/CardsSection.jsx-এর IMAGE_PRODUCTS তালিকা — দাম সেখানে বদলালে এখানেও নিজে থেকে বদলে যায়।)
import { readFileSync } from "node:fs";

export function loadBuiltinPrices() {
  const map = new Map();
  try {
    const src = readFileSync(new URL("./src/Components/CardsSection.jsx", import.meta.url), "utf8");
    const block = src.match(/const IMAGE_PRODUCTS = \[([\s\S]*?)\n\];/);
    if (!block) return map;
    const re = /\{\s*id:\s*(\d+),\s*name:\s*"([^"]+)",\s*category:\s*"([^"]+)",\s*image:\s*"([^"]+)",\s*weight:\s*"([^"]+)",\s*price:\s*(\d+)/g;
    let m;
    while ((m = re.exec(block[1]))) map.set(String(m[1]), { name: m[2], category: m[3], image: m[4], weight: m[5], price: Number(m[6]) });
    // inStock: false চিহ্নিত পণ্য স্টক আউট
    for (const line of block[1].split("\n")) {
      const o = line.match(/id:\s*(\d+),.*inStock:\s*false/);
      if (o && map.has(o[1])) map.get(o[1]).outOfStock = true;
    }
  } catch (error) {
    console.warn("Built-in price table could not be loaded:", error.message);
  }
  return map;
}

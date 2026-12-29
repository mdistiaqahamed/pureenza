// নতুন/বদলানো পেজ Bing, Yandex ইত্যাদিকে সাথে সাথে জানায় (IndexNow)।
// চালাতে: npm run indexnow   (ডেপ্লয় শেষ হওয়ার পর)
import { readFileSync } from "node:fs";
const SITE = "https://pureenza.com";
const KEY = "85ea5ba8e57bec664a816a866ab44ea1";
const xml = readFileSync(new URL("../dist/sitemap.xml", import.meta.url), "utf8");
const urlList = [...xml.matchAll(/<loc>([^<]+)<\/loc>/g)].map((m) => m[1]);
const res = await fetch("https://api.indexnow.org/indexnow", {
  method: "POST",
  headers: { "Content-Type": "application/json; charset=utf-8" },
  body: JSON.stringify({ host: "pureenza.com", key: KEY, keyLocation: `${SITE}/${KEY}.txt`, urlList }),
});
console.log(`IndexNow: ${urlList.length} URL পাঠানো হয়েছে, উত্তর: ${res.status}`);

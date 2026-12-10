import { useEffect, useState } from "react";
import { API_URL } from "./api";
import { DUMMY_PRODUCTS, buildStoreProduct } from "./Components/CardsSection";

/*
  সাইটের পণ্য কোথা থেকে আসে:
  1) Admin Dashboard-এ যোগ করা পণ্য (ডাটাবেস) থাকলে সেগুলোই সাইটে দেখায়
  2) ডাটাবেস ফাঁকা বা সার্ভার না পেলে আগের ১২টি পণ্য (কোডের তালিকা) দেখায়
  শেষবার পাওয়া তালিকা ব্রাউজারে জমা থাকে, তাই পরেরবার সাইট সঙ্গে সঙ্গে ঠিক তালিকা দেখায়।
*/

const CACHE_KEY = "peStoreProducts";

// Admin-এর ক্যাটাগরি (বাংলা) → সাইটের ফিল্টার কী
const CATEGORY_KEYS = {
  চাল: "rice",
  তেল: "oil",
  ঘি: "ghee",
  দুধ: "milk",
  দই: "doi",
  মসলা: "spices",
  চা: "tea",
  আটা: "flour",
  অন্যান্য: "other",
};

const FALLBACK_IMAGE = "/pure-enza-golden-logo-transparent.png";

function fromDb(item) {
  const price = Number(item.price) || 0;
  const originalPrice = Number(item.originalPrice) || 0;

  return buildStoreProduct({
    id: `db-${item._id}`,
    name: item.name,
    category: CATEGORY_KEYS[item.category] || "other",
    image: item.image || FALLBACK_IMAGE,
    weight: item.weight,
    price,
    originalPrice: originalPrice > price ? originalPrice : undefined,
  });
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw);
    return Array.isArray(list) && list.length > 0 ? list.map(fromDb) : null;
  } catch {
    return null;
  }
}

function writeCache(list) {
  try {
    if (!list || list.length === 0) {
      localStorage.removeItem(CACHE_KEY);
      return;
    }
    const raw = JSON.stringify(list);
    // ছবি বড় হলে ব্রাউজারের জায়গা ফুরাতে পারে, তাই বেশি বড় হলে জমা রাখি না
    if (raw.length < 1_500_000) localStorage.setItem(CACHE_KEY, raw);
  } catch {
    // জমা রাখা না গেলেও সাইট ঠিকই চলবে
  }
}

export default function useStoreProducts() {
  const [products, setProducts] = useState(() => readCache() || DUMMY_PRODUCTS);

  useEffect(() => {
    if (!API_URL) return undefined;

    const controller = new AbortController();

    fetch(`${API_URL}/api/products`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (!data?.success || !Array.isArray(data.products)) return;

        writeCache(data.products);
        setProducts(
          data.products.length > 0
            ? data.products.map(fromDb)
            : DUMMY_PRODUCTS
        );
      })
      .catch(() => {
        // সার্ভার না পেলে বর্তমান তালিকাই থাকে
      });

    return () => controller.abort();
  }, []);

  return products;
}

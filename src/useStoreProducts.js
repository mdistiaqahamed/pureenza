import { useEffect, useMemo, useState } from "react";
import { API_URL } from "./api";
import { DUMMY_PRODUCTS, buildStoreProduct } from "./Components/CardsSection";

/*
  সাইটের পণ্য: সবসময় আগের ১২টি পণ্য (কোডের তালিকা), তার পরে পণ্য-ম্যানেজার থেকে যোগ করা পণ্য।
  সার্ভার না পেলে বা কিছু যোগ না করা থাকলে শুধু আগের পণ্যগুলোই দেখায়, সাইট আগের মতোই থাকে।
  শেষবার পাওয়া তালিকা ব্রাউজারে জমা থাকে, তাই পরেরবার সাইট সঙ্গে সঙ্গে ঠিক তালিকা দেখায়।
*/

const CACHE_KEY = "peStoreProducts";
const FLAGS_KEY = "peStoreFlags";

// অ্যাডমিন থেকে বদলানো স্টক-অবস্থা কোডের বিল্ট-ইন পণ্যের ওপর বসায়
function applyFlags(list, flags) {
  if (!flags) return list;
  return list.map((product) => {
    const flag = flags[String(product.id)];
    if (typeof flag !== "boolean" || String(product.id).startsWith("db-")) return product;
    return { ...product, inStock: flag ? undefined : false };
  });
}

function readFlags() {
  try {
    return JSON.parse(localStorage.getItem(FLAGS_KEY) || "null");
  } catch {
    return null;
  }
}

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
    inStock: item.inStock !== false,
  });
}

// ডাটাবেসের পণ্য থেকে সাইটের পূর্ণ তালিকা বানায়। কোডের পণ্যের একই নামের পণ্য বাদ যায় (দ্বিগুণ দেখানো ঠেকাতে)
function mergeProducts(dbList) {
  const builtInNames = new Set(DUMMY_PRODUCTS.map((p) => p.name.trim()));
  const extra = dbList
    .filter((item) => !builtInNames.has(String(item.name || "").trim()))
    .map(fromDb);
  return [...DUMMY_PRODUCTS, ...extra];
}

function readCache() {
  try {
    const raw = localStorage.getItem(CACHE_KEY);
    if (!raw) return null;
    const list = JSON.parse(raw);
    return Array.isArray(list) && list.length > 0 ? mergeProducts(list) : null;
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
  const [baseProducts, setProducts] = useState(() => readCache() || DUMMY_PRODUCTS);
  const [flags, setFlags] = useState(readFlags);
  const products = useMemo(() => applyFlags(baseProducts, flags), [baseProducts, flags]);

  useEffect(() => {
    if (!API_URL) return undefined;

    const controller = new AbortController();

    fetch(`${API_URL}/api/store-flags`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (!data?.success || !data.builtin) return;
        try {
          localStorage.setItem(FLAGS_KEY, JSON.stringify(data.builtin));
        } catch {
          // জমা রাখা না গেলেও সাইট ঠিকই চলবে
        }
        setFlags(data.builtin);
      })
      .catch(() => {
        // সার্ভার না পেলে কোডের ডিফল্ট অবস্থাই থাকে
      });

    fetch(`${API_URL}/api/products`, { signal: controller.signal })
      .then((response) => response.json())
      .then((data) => {
        if (!data?.success || !Array.isArray(data.products)) return;

        writeCache(data.products);
        setProducts(mergeProducts(data.products));
      })
      .catch(() => {
        // সার্ভার না পেলে বর্তমান তালিকাই থাকে
      });

    return () => controller.abort();
  }, []);

  return products;
}

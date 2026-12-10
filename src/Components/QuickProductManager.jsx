import { useEffect, useRef, useState } from "react";
import { signOut } from "firebase/auth";
import {
  ArrowLeft,
  Image as ImageIcon,
  LogOut,
  Package,
  Plus,
  RefreshCw,
  Save,
  Trash2,
  Upload,
} from "lucide-react";

import { auth } from "../firebase";
import { API_URL } from "../api";

/*
  ছোট পণ্য-ম্যানেজার (/admin/products)
  শুধু তিনটা কাজ: পণ্য যোগ করা, পণ্য মোছা, দাম বদলানো।
  AdminGate দিয়ে সুরক্ষিত — শুধু Admin লগইন করলেই খোলে।
*/

const CATEGORIES = ["চাল", "তেল", "ঘি", "দুধ", "দই", "মসলা", "চা", "আটা", "অন্যান্য"];

const emptyForm = {
  name: "",
  category: "চাল",
  weight: "",
  price: "",
  originalPrice: "",
  image: "",
};

const inputClass =
  "mt-1.5 w-full rounded-xl border border-[#ead9b9] bg-white px-4 py-3 text-[15px] outline-none focus:border-[#b58b3b]";

export default function QuickProductManager() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [form, setForm] = useState(emptyForm);
  const [saving, setSaving] = useState(false);
  const [prices, setPrices] = useState({}); // id -> দাম (এডিটের সময়)
  const [busyId, setBusyId] = useState(null);
  const [notice, setNotice] = useState("");
  const fileRef = useRef(null);

  const apiRequest = async (endpoint, options = {}) => {
    const user = auth.currentUser;
    if (!user) throw new Error("প্রথমে Admin হিসেবে Login করুন।");

    const token = await user.getIdToken();
    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });
    const data = await response.json().catch(() => ({}));

    if (!response.ok || data.success === false) {
      throw new Error(data.error || data.message || "সার্ভার থেকে তথ্য পাওয়া যায়নি।");
    }
    return data;
  };

  const loadProducts = async () => {
    try {
      setLoading(true);
      setError("");
      const data = await apiRequest("/api/admin/products");
      setProducts(data.products || []);
      setPrices({});
    } catch (err) {
      setError(err.message || "পণ্য লোড করা যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!notice) return undefined;
    const timer = setTimeout(() => setNotice(""), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  const handleImage = (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("শুধু ছবির ফাইল নির্বাচন করুন।");
      event.target.value = "";
      return;
    }
    if (file.size > 2 * 1024 * 1024) {
      alert("ছবির সাইজ ২ MB-এর কম রাখুন।");
      event.target.value = "";
      return;
    }

    const reader = new FileReader();
    reader.onload = () => setForm((prev) => ({ ...prev, image: reader.result }));
    reader.onerror = () => alert("ছবি পড়া যায়নি। আবার চেষ্টা করুন।");
    reader.readAsDataURL(file);
  };

  const handleAdd = async (event) => {
    event.preventDefault();

    const price = Number(form.price);
    const originalPrice = Number(form.originalPrice || 0);

    if (!form.name.trim() || !form.weight.trim() || !form.price) {
      alert("পণ্যের নাম, পরিমাণ ও দাম পূরণ করুন।");
      return;
    }
    if (!Number.isFinite(price) || price < 0 || !Number.isFinite(originalPrice) || originalPrice < 0) {
      alert("দামের সঠিক সংখ্যা লিখুন।");
      return;
    }

    try {
      setSaving(true);
      setError("");
      await apiRequest("/api/admin/products", {
        method: "POST",
        body: JSON.stringify({
          name: form.name.trim(),
          category: form.category,
          weight: form.weight.trim(),
          price,
          originalPrice,
          image: form.image || "",
        }),
      });

      setForm(emptyForm);
      if (fileRef.current) fileRef.current.value = "";
      setNotice("পণ্য যোগ হয়েছে — সাইটে এখন দেখা যাবে।");
      await loadProducts();
    } catch (err) {
      alert(err.message || "পণ্য যোগ করা যায়নি।");
    } finally {
      setSaving(false);
    }
  };

  const handleSavePrice = async (product) => {
    const price = Number(prices[product._id]);
    if (!Number.isFinite(price) || price < 0) {
      alert("দামের সঠিক সংখ্যা লিখুন।");
      return;
    }

    try {
      setBusyId(product._id);
      await apiRequest(`/api/admin/products/${product._id}`, {
        method: "PUT",
        body: JSON.stringify({ price }),
      });
      setProducts((prev) => prev.map((p) => (p._id === product._id ? { ...p, price } : p)));
      setPrices((prev) => {
        const next = { ...prev };
        delete next[product._id];
        return next;
      });
      setNotice("দাম বদলানো হয়েছে।");
    } catch (err) {
      alert(err.message || "দাম বদলানো যায়নি।");
    } finally {
      setBusyId(null);
    }
  };

  const handleDelete = async (product) => {
    if (!window.confirm(`"${product.name}" মুছে ফেলবেন? সাইট থেকেও সরে যাবে।`)) return;

    try {
      setBusyId(product._id);
      await apiRequest(`/api/admin/products/${product._id}`, { method: "DELETE" });
      setProducts((prev) => prev.filter((p) => p._id !== product._id));
      setNotice("পণ্য মুছে ফেলা হয়েছে।");
    } catch (err) {
      alert(err.message || "পণ্য মুছে ফেলা যায়নি।");
    } finally {
      setBusyId(null);
    }
  };

  const handleLogout = async () => {
    try {
      await signOut(auth);
    } finally {
      window.location.assign("/");
    }
  };

  return (
    <main className="min-h-screen bg-[#FFF9ED] pb-16 text-[#14261E]">
      {/* Header */}
      <header className="border-b border-[#E9D8B5] bg-[#103D29] text-[#FFF8DF]">
        <div className="mx-auto flex max-w-3xl items-center justify-between gap-3 px-4 py-4">
          <a
            href="/"
            className="flex items-center gap-2 text-sm font-semibold hover:text-[#E5B84B]"
          >
            <ArrowLeft size={18} /> সাইটে ফিরুন
          </a>
          <h1 className="text-base font-extrabold sm:text-lg">পণ্য ম্যানেজার</h1>
          <button
            type="button"
            onClick={handleLogout}
            className="flex items-center gap-2 rounded-full border border-[#D5A83E]/60 px-3 py-1.5 text-xs font-bold hover:bg-white/10"
          >
            <LogOut size={15} /> লগআউট
          </button>
        </div>
      </header>

      <div className="mx-auto max-w-3xl px-4 pt-6">
        {notice && (
          <div className="mb-4 rounded-xl border border-green-200 bg-green-50 px-4 py-3 text-sm font-semibold text-green-800">
            ✓ {notice}
          </div>
        )}
        {error && (
          <div className="mb-4 rounded-xl border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {error}{" "}
            <button onClick={loadProducts} className="font-bold underline">
              আবার চেষ্টা করুন
            </button>
          </div>
        )}

        {/* নতুন পণ্য যোগ */}
        <form
          onSubmit={handleAdd}
          className="rounded-2xl border border-[#E9D8B5] bg-white p-5 shadow-sm"
        >
          <h2 className="flex items-center gap-2 text-lg font-extrabold text-[#103D29]">
            <Plus size={20} className="text-[#B58B3B]" /> নতুন পণ্য যোগ করুন
          </h2>

          <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <label className="text-sm font-semibold text-[#665b47] sm:col-span-2">
              পণ্যের নাম *
              <input
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                placeholder="যেমন: খির কাটারি চাল"
                className={inputClass}
              />
            </label>

            <label className="text-sm font-semibold text-[#665b47]">
              ক্যাটাগরি *
              <select
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
                className={inputClass}
              >
                {CATEGORIES.map((category) => (
                  <option key={category} value={category}>
                    {category}
                  </option>
                ))}
              </select>
            </label>

            <label className="text-sm font-semibold text-[#665b47]">
              পরিমাণ *
              <input
                value={form.weight}
                onChange={(e) => setForm({ ...form, weight: e.target.value })}
                placeholder="যেমন: ১ কেজি"
                className={inputClass}
              />
            </label>

            <label className="text-sm font-semibold text-[#665b47]">
              দাম (৳) *
              <input
                type="number"
                min="0"
                inputMode="decimal"
                value={form.price}
                onChange={(e) => setForm({ ...form, price: e.target.value })}
                placeholder="450"
                className={inputClass}
              />
            </label>

            <label className="text-sm font-semibold text-[#665b47]">
              আগের দাম (৳) — ঐচ্ছিক
              <input
                type="number"
                min="0"
                inputMode="decimal"
                value={form.originalPrice}
                onChange={(e) => setForm({ ...form, originalPrice: e.target.value })}
                placeholder="500 (ছাড় দেখাতে)"
                className={inputClass}
              />
            </label>

            <div className="sm:col-span-2">
              <span className="text-sm font-semibold text-[#665b47]">
                পণ্যের ছবি (সর্বোচ্চ ২ MB)
              </span>
              <label className="mt-1.5 flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#d7c39b] bg-[#fff9ed] p-4 text-sm font-semibold text-[#80652e] hover:bg-[#f8efde]">
                <Upload size={20} /> ছবি নির্বাচন করুন
                <input
                  ref={fileRef}
                  type="file"
                  accept="image/*"
                  onChange={handleImage}
                  className="hidden"
                />
              </label>

              {form.image && (
                <div className="mt-3 flex items-center gap-3">
                  <img
                    src={form.image}
                    alt="প্রিভিউ"
                    className="h-16 w-16 rounded-lg object-cover"
                  />
                  <button
                    type="button"
                    onClick={() => {
                      setForm({ ...form, image: "" });
                      if (fileRef.current) fileRef.current.value = "";
                    }}
                    className="text-sm font-semibold text-red-600"
                  >
                    ছবি সরান
                  </button>
                </div>
              )}
            </div>
          </div>

          <button
            type="submit"
            disabled={saving}
            className="mt-5 flex w-full items-center justify-center gap-2 rounded-xl bg-[#103D29] px-6 py-3.5 text-sm font-bold text-white hover:bg-[#18583B] disabled:opacity-60 sm:w-auto"
          >
            {saving ? (
              <>
                <RefreshCw size={17} className="animate-spin" /> যোগ হচ্ছে...
              </>
            ) : (
              <>
                <Plus size={18} /> পণ্য যোগ করুন
              </>
            )}
          </button>
        </form>

        {/* যোগ করা পণ্যের তালিকা */}
        <div className="mt-8">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-lg font-extrabold text-[#103D29]">
              আপনার যোগ করা পণ্য ({products.length})
            </h2>
            <button
              type="button"
              onClick={loadProducts}
              disabled={loading}
              className="flex items-center gap-1.5 text-sm font-semibold text-[#80652e] disabled:opacity-50"
            >
              <RefreshCw size={15} className={loading ? "animate-spin" : ""} /> রিফ্রেশ
            </button>
          </div>

          {loading ? (
            <p className="rounded-2xl border border-[#E9D8B5] bg-white p-8 text-center text-sm text-gray-500">
              লোড হচ্ছে... (সার্ভার ঘুমিয়ে থাকলে ৩০-৫০ সেকেন্ড লাগতে পারে)
            </p>
          ) : products.length === 0 ? (
            <div className="rounded-2xl border border-[#E9D8B5] bg-white p-8 text-center text-sm text-gray-500">
              <Package className="mx-auto mb-2" size={30} />
              এখনো কোনো পণ্য যোগ করা হয়নি।
            </div>
          ) : (
            <ul className="space-y-3">
              {products.map((product) => {
                const edited = prices[product._id] !== undefined;
                const busy = busyId === product._id;

                return (
                  <li
                    key={product._id}
                    className="flex flex-col gap-3 rounded-2xl border border-[#E9D8B5] bg-white p-4 shadow-sm sm:flex-row sm:items-center"
                  >
                    <div className="flex min-w-0 flex-1 items-center gap-3">
                      {product.image ? (
                        <img
                          src={product.image}
                          alt={product.name}
                          className="h-16 w-16 shrink-0 rounded-lg object-cover"
                        />
                      ) : (
                        <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-lg bg-[#fff3dc] text-[#b58b3b]">
                          <ImageIcon size={24} />
                        </span>
                      )}
                      <div className="min-w-0">
                        <p className="truncate font-bold text-[#103D29]">{product.name}</p>
                        <p className="text-xs text-[#887b65]">
                          {product.category} · {product.weight}
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className="text-sm font-bold text-[#80652e]">৳</span>
                      <input
                        type="number"
                        min="0"
                        inputMode="decimal"
                        value={edited ? prices[product._id] : product.price}
                        onChange={(e) =>
                          setPrices((prev) => ({ ...prev, [product._id]: e.target.value }))
                        }
                        aria-label={`${product.name} এর দাম`}
                        className="w-24 rounded-lg border border-[#ead9b9] px-3 py-2 text-sm font-bold outline-none focus:border-[#b58b3b]"
                      />
                      <button
                        type="button"
                        onClick={() => handleSavePrice(product)}
                        disabled={!edited || busy}
                        className="flex items-center gap-1.5 rounded-lg bg-[#103D29] px-3 py-2 text-xs font-bold text-white disabled:opacity-30"
                      >
                        <Save size={14} /> দাম সেভ
                      </button>
                      <button
                        type="button"
                        onClick={() => handleDelete(product)}
                        disabled={busy}
                        aria-label={`${product.name} মুছুন`}
                        className="rounded-lg border border-red-200 p-2 text-red-600 hover:bg-red-50 disabled:opacity-40"
                      >
                        <Trash2 size={17} />
                      </button>
                    </div>
                  </li>
                );
              })}
            </ul>
          )}

          <p className="mt-4 text-xs leading-6 text-[#887b65]">
            এখানে যোগ করা পণ্য সাইটের আগের পণ্যগুলোর পরে দেখায়। সাইটের মূল পণ্যগুলো যেমন ছিল তেমনই থাকে।
          </p>
        </div>
      </div>
    </main>
  );
}

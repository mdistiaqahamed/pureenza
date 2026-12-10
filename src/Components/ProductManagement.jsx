
import React, { useEffect, useState } from "react";
import {
  Plus, Search, Edit, Trash2, Package,
  Upload, X, Save, Image as ImageIcon, RefreshCw
} from "lucide-react";

import { auth } from "../firebase";
import { API_URL } from "../api";
import { DUMMY_PRODUCTS } from "./CardsSection";

// সাইটের ফিল্টার কী → Admin-এর ক্যাটাগরি (বাংলা)
const SITE_CATEGORY_NAMES = {
  rice: "চাল",
  oil: "তেল",
  ghee: "ঘি",
  milk: "দুধ",
  doi: "দই",
  chili: "মসলা",
  turmeric: "মসলা",
  tea: "চা",
};

const emptyForm = {
  name: "",
  category: "চাল",
  price: "",
  originalPrice: "",
  costPrice: "",
  stock: "",
  weight: "",
  image: "",
};

export default function ProductManagement() {
  const [products, setProducts] = useState([]);
  const [search, setSearch] = useState("");
  const [showForm, setShowForm] = useState(false);
  const [editId, setEditId] = useState(null);
  const [form, setForm] = useState(emptyForm);

  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [importing, setImporting] = useState(false);
  const [error, setError] = useState("");

  // Get Firebase authentication token
  const getAdminToken = async () => {
    const user = auth.currentUser;

    if (!user) {
      throw new Error("প্রথমে Admin হিসেবে Login করুন।");
    }

    return await user.getIdToken();
  };

  // Common API request function
  const apiRequest = async (endpoint, options = {}) => {
    const token = await getAdminToken();

    const response = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
        ...options.headers,
      },
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      throw new Error(
        data.error || data.message || "সার্ভার থেকে তথ্য পাওয়া যায়নি।"
      );
    }

    return data;
  };

  // Load products from MongoDB
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const data = await apiRequest("/api/admin/products");

      setProducts(data.products || []);
    } catch (err) {
      console.error("Product loading error:", err);
      setError(err.message || "পণ্য লোড করা যায়নি।");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  // Open add form
  const openAdd = () => {
    setEditId(null);
    setForm(emptyForm);
    setShowForm(true);
  };

  // Open edit form
  const openEdit = (product) => {
    setEditId(product._id);

    setForm({
      name: product.name || "",
      category: product.category || "চাল",
      price: product.price ?? "",
      originalPrice: product.originalPrice || "",
      costPrice: product.costPrice ?? "",
      stock: product.stock ?? "",
      weight: product.weight || "",
      image: product.image || "",
    });

    setShowForm(true);
  };

  // Image upload
  const handleImage = (e) => {
    const file = e.target.files?.[0];

    if (!file) return;

    if (!file.type.startsWith("image/")) {
      alert("শুধু ছবির ফাইল নির্বাচন করুন।");
      e.target.value = "";
      return;
    }

    if (file.size > 2 * 1024 * 1024) {
      alert("ছবির সাইজ ২ MB-এর কম রাখুন।");
      e.target.value = "";
      return;
    }

    const reader = new FileReader();

    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        image: reader.result,
      }));
    };

    reader.onerror = () => {
      alert("ছবি পড়া যায়নি। আবার চেষ্টা করুন।");
    };

    reader.readAsDataURL(file);
  };

  // Add or update product in MongoDB
  const handleSave = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.category.trim() ||
      !form.price ||
      !form.weight.trim()
    ) {
      alert("পণ্যের নাম, ক্যাটাগরি, দাম ও পরিমাণ পূরণ করুন।");
      return;
    }

    const price = Number(form.price);
    const originalPrice = Number(form.originalPrice || 0);
    const costPrice = Number(form.costPrice || 0);
    const stock = Number(form.stock || 0);

    if (
      !Number.isFinite(price) ||
      !Number.isFinite(originalPrice) ||
      originalPrice < 0 ||
      !Number.isFinite(costPrice) ||
      !Number.isFinite(stock) ||
      price < 0 ||
      costPrice < 0 ||
      stock < 0
    ) {
      alert("দাম, ক্রয়মূল্য ও স্টকের সঠিক সংখ্যা লিখুন।");
      return;
    }

    const productData = {
      name: form.name.trim(),
      category: form.category.trim(),
      price,
      originalPrice,
      costPrice,
      stock,
      weight: form.weight.trim(),
      image: form.image || "",
    };

    try {
      setSaving(true);
      setError("");

      if (editId) {
        await apiRequest(`/api/admin/products/${editId}`, {
          method: "PUT",
          body: JSON.stringify(productData),
        });

        alert("পণ্য সফলভাবে আপডেট হয়েছে!");
      } else {
        await apiRequest("/api/admin/products", {
          method: "POST",
          body: JSON.stringify(productData),
        });

        alert("নতুন পণ্য MongoDB-তে সংরক্ষণ হয়েছে!");
      }

      setShowForm(false);
      setEditId(null);
      setForm(emptyForm);

      await fetchProducts();
    } catch (err) {
      console.error("Product save error:", err);
      alert(err.message || "পণ্য সংরক্ষণ করা যায়নি।");
    } finally {
      setSaving(false);
    }
  };

  // সাইটের বর্তমান পণ্যগুলো এক ক্লিকে ডাটাবেসে তোলা (যাতে এখান থেকেই দাম বদলানো/মোছা যায়)
  const importSiteProducts = async () => {
    if (
      !window.confirm(
        `সাইটে এখন যে ${DUMMY_PRODUCTS.length}টি পণ্য আছে, সেগুলো ডাটাবেসে তোলা হবে। এরপর এখান থেকেই দাম বদলাতে ও পণ্য মুছতে পারবেন। চালিয়ে যাবেন?`
      )
    ) {
      return;
    }

    try {
      setImporting(true);
      setError("");

      for (const item of DUMMY_PRODUCTS) {
        await apiRequest("/api/admin/products", {
          method: "POST",
          body: JSON.stringify({
            name: item.name,
            category: SITE_CATEGORY_NAMES[item.category] || "অন্যান্য",
            price: item.price,
            originalPrice: item.originalPrice || 0,
            costPrice: 0,
            stock: 0,
            weight: item.weight,
            image: item.image,
          }),
        });
      }

      await fetchProducts();
      alert(
        "সাইটের সব পণ্য ডাটাবেসে তোলা হয়েছে! স্টক ও ক্রয়মূল্য এখন ০ আছে, দরকারমতো এডিট করুন।"
      );
    } catch (err) {
      console.error("Import error:", err);
      alert(err.message || "পণ্য তোলা যায়নি। আবার চেষ্টা করুন।");
      await fetchProducts();
    } finally {
      setImporting(false);
    }
  };

  // Delete product from MongoDB
  const handleDelete = async (id) => {
    if (!window.confirm("আপনি কি এই পণ্যটি মুছে ফেলতে চান?")) {
      return;
    }

    try {
      setDeletingId(id);
      setError("");

      await apiRequest(`/api/admin/products/${id}`, {
        method: "DELETE",
      });

      setProducts((prev) =>
        prev.filter((product) => product._id !== id)
      );

      alert("পণ্য সফলভাবে মুছে ফেলা হয়েছে!");
    } catch (err) {
      console.error("Product delete error:", err);
      alert(err.message || "পণ্য মুছে ফেলা যায়নি।");
    } finally {
      setDeletingId(null);
    }
  };

  // Search products
  const filteredProducts = products.filter((product) =>
    (product.name || "")
      .toLowerCase()
      .includes(search.toLowerCase())
  );

  const stockAvailable = products.filter(
    (product) => Number(product.stock) > 0
  ).length;

  const stockFinished = products.filter(
    (product) => Number(product.stock) <= 0
  ).length;

  return (
    <div className="min-h-screen bg-[#fff8eb] p-4 sm:p-6 lg:p-8">
      <div className="mx-auto max-w-[1500px]">

        {/* HEADER */}
        <div className="mb-7 flex flex-wrap items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-[#103d29]">
              পণ্য ব্যবস্থাপনা
            </h1>

            <p className="mt-1 text-sm text-[#887b65]">
              আপনার সকল পণ্য যোগ, সম্পাদনা ও পরিচালনা করুন।
            </p>
          </div>

          <div className="flex flex-wrap gap-2">
            <button
              onClick={fetchProducts}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-[#d9c69f] bg-white px-4 py-3 text-sm font-bold text-[#103d29] hover:bg-[#f8efde] disabled:opacity-50"
            >
              <RefreshCw size={17} />
              রিফ্রেশ
            </button>

            <button
              onClick={openAdd}
              className="flex items-center gap-2 rounded-xl bg-[#103d29] px-5 py-3 text-sm font-bold text-white shadow-md transition hover:bg-[#18583b]"
            >
              <Plus size={19} />
              নতুন পণ্য যোগ করুন
            </button>
          </div>
        </div>

        {/* ERROR MESSAGE */}
        {error && (
          <div className="mb-5 rounded-xl border border-red-200 bg-red-50 p-4 text-sm text-red-700">
            {error}

            <button
              onClick={fetchProducts}
              className="ml-2 font-bold underline"
            >
              আবার চেষ্টা করুন
            </button>
          </div>
        )}

        {/* SUMMARY CARDS */}
        <div className="mb-6 grid grid-cols-1 gap-4 sm:grid-cols-3">

          <div className="rounded-2xl border border-[#eee1c9] bg-white p-5">
            <p className="text-sm text-[#887b65]">মোট পণ্য</p>

            <h2 className="mt-2 text-3xl font-extrabold text-[#103d29]">
              {products.length}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#eee1c9] bg-white p-5">
            <p className="text-sm text-[#887b65]">স্টকে আছে</p>

            <h2 className="mt-2 text-3xl font-extrabold text-green-700">
              {stockAvailable}
            </h2>
          </div>

          <div className="rounded-2xl border border-[#eee1c9] bg-white p-5">
            <p className="text-sm text-[#887b65]">স্টক শেষ</p>

            <h2 className="mt-2 text-3xl font-extrabold text-red-600">
              {stockFinished}
            </h2>
          </div>

        </div>

        {/* SEARCH */}
        <div className="mb-5 flex items-center gap-3 rounded-xl border border-[#ead9b9] bg-white px-4 py-3">
          <Search size={19} className="text-[#9a8b70]" />

          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="পণ্যের নাম লিখে খুঁজুন..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        {/* PRODUCT TABLE */}
        <div className="overflow-hidden rounded-2xl border border-[#eee1c9] bg-white shadow-sm">

          <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#f0e7d7] p-5">
            <h3 className="font-extrabold text-[#103d29]">
              সকল পণ্য ({filteredProducts.length})
            </h3>

            <span className="text-xs font-semibold text-green-700">
              MongoDB Connected Data
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">

              <thead className="bg-[#f8efde] text-[#665b47]">
                <tr>
                  <th className="px-5 py-4">পণ্যের ছবি</th>
                  <th className="px-5 py-4">পণ্যের নাম</th>
                  <th className="px-5 py-4">ক্যাটাগরি</th>
                  <th className="px-5 py-4">বিক্রয় মূল্য</th>
                  <th className="px-5 py-4">ক্রয় মূল্য</th>
                  <th className="px-5 py-4">স্টক</th>
                  <th className="px-5 py-4">অ্যাকশন</th>
                </tr>
              </thead>

              <tbody>

                {loading ? (
                  <tr>
                    <td colSpan="7" className="py-14 text-center text-[#887b65]">
                      <RefreshCw className="mx-auto mb-3 animate-spin" size={27} />
                      MongoDB থেকে পণ্য লোড হচ্ছে...
                    </td>
                  </tr>
                ) : filteredProducts.length > 0 ? (

                  filteredProducts.map((product) => (
                    <tr
                      key={product._id}
                      className="border-b border-[#f2eadc]"
                    >

                      <td className="px-5 py-4">
                        {product.image ? (
                          <img
                            src={product.image}
                            alt={product.name}
                            className="h-14 w-14 rounded-xl object-cover"
                          />
                        ) : (
                          <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-[#f8efde] text-[#a47d36]">
                            <ImageIcon size={25} />
                          </div>
                        )}
                      </td>

                      <td className="px-5 py-4 font-bold text-[#24432e]">
                        {product.name}

                        <p className="mt-1 text-xs font-normal text-gray-500">
                          {product.weight}
                        </p>
                      </td>

                      <td className="px-5 py-4">
                        {product.category}
                      </td>

                      <td className="px-5 py-4 font-bold">
                        ৳ {product.price}
                      </td>

                      <td className="px-5 py-4">
                        ৳ {product.costPrice ?? 0}
                      </td>

                      <td className="px-5 py-4">
                        <span
                          className={`rounded-full px-3 py-1 text-xs font-bold ${
                            Number(product.stock) > 0
                              ? "bg-green-100 text-green-700"
                              : "bg-red-100 text-red-700"
                          }`}
                        >
                          {Number(product.stock) > 0
                            ? `${product.stock} টি`
                            : "স্টক শেষ"}
                        </span>
                      </td>

                      <td className="px-5 py-4">
                        <div className="flex items-center gap-2">

                          <button
                            onClick={() => openEdit(product)}
                            disabled={!!deletingId}
                            className="rounded-lg bg-blue-50 p-2 text-blue-700 hover:bg-blue-100 disabled:opacity-50"
                            title="Edit"
                          >
                            <Edit size={17} />
                          </button>

                          <button
                            onClick={() => handleDelete(product._id)}
                            disabled={deletingId === product._id}
                            className="rounded-lg bg-red-50 p-2 text-red-600 hover:bg-red-100 disabled:opacity-50"
                            title="Delete"
                          >
                            {deletingId === product._id ? (
                              <RefreshCw size={17} className="animate-spin" />
                            ) : (
                              <Trash2 size={17} />
                            )}
                          </button>

                        </div>
                      </td>

                    </tr>
                  ))

                ) : (
                  <tr>
                    <td colSpan="7" className="py-12 text-center text-gray-500">
                      <Package className="mx-auto mb-2" size={30} />

                      {search
                        ? "কোনো পণ্য পাওয়া যায়নি।"
                        : "এখনো কোনো পণ্য যোগ করা হয়নি।"}

                      {!search && !error && (
                        <div className="mt-4">
                          <button
                            type="button"
                            onClick={importSiteProducts}
                            disabled={importing}
                            className="rounded-xl border border-[#b58b3b] bg-[#fff9ed] px-5 py-3 text-sm font-bold text-[#80652e] hover:bg-[#f8efde] disabled:opacity-60"
                          >
                            {importing
                              ? "তোলা হচ্ছে..."
                              : `সাইটের বর্তমান ${DUMMY_PRODUCTS.length}টি পণ্য এখানে তুলুন`}
                          </button>
                          <p className="mt-2 text-xs text-gray-400">
                            এক ক্লিকে সব পণ্য এখানে আসবে, তারপর দাম বদলানো ও মোছা যাবে।
                          </p>
                        </div>
                      )}
                    </td>
                  </tr>
                )}

              </tbody>
            </table>
          </div>
        </div>

        {/* ADD / EDIT MODAL */}
        {showForm && (
          <div className="fixed inset-0 z-[100] flex items-center justify-center overflow-y-auto bg-black/50 p-4">

            <form
              onSubmit={handleSave}
              className="my-auto w-full max-w-xl rounded-2xl bg-[#fffdf8] p-6 shadow-2xl"
            >

              <div className="mb-6 flex items-center justify-between">

                <h2 className="text-xl font-extrabold text-[#103d29]">
                  {editId ? "পণ্য সম্পাদনা" : "নতুন পণ্য যোগ করুন"}
                </h2>

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                  className="rounded-full p-2 hover:bg-gray-100"
                >
                  <X size={21} />
                </button>

              </div>

              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">

                {/* PRODUCT NAME */}
                <label className="text-sm font-semibold text-[#665b47] sm:col-span-2">
                  পণ্যের নাম *

                  <input
                    required
                    value={form.name}
                    onChange={(e) =>
                      setForm({ ...form, name: e.target.value })
                    }
                    placeholder="যেমন: খির কাটারি চাল"
                    className="mt-2 w-full rounded-xl border border-[#ead9b9] bg-white px-4 py-3 outline-none focus:border-[#b58b3b]"
                  />
                </label>

                {/* CATEGORY */}
                <label className="text-sm font-semibold text-[#665b47]">
                  ক্যাটাগরি *

                  <select
                    required
                    value={form.category}
                    onChange={(e) =>
                      setForm({ ...form, category: e.target.value })
                    }
                    className="mt-2 w-full rounded-xl border border-[#ead9b9] bg-white px-4 py-3 outline-none"
                  >
                    {[
                      "চাল",
                      "তেল",
                      "ঘি",
                      "দুধ",
                      "দই",
                      "মসলা",
                      "চা",
                      "আটা",
                      "অন্যান্য",
                    ].map((category) => (
                      <option key={category} value={category}>
                        {category}
                      </option>
                    ))}
                  </select>
                </label>

                {/* WEIGHT */}
                <label className="text-sm font-semibold text-[#665b47]">
                  পণ্যের পরিমাণ *

                  <input
                    required
                    value={form.weight}
                    onChange={(e) =>
                      setForm({ ...form, weight: e.target.value })
                    }
                    placeholder="যেমন: ৫ কেজি"
                    className="mt-2 w-full rounded-xl border border-[#ead9b9] bg-white px-4 py-3 outline-none"
                  />
                </label>

                {/* SELLING PRICE */}
                <label className="text-sm font-semibold text-[#665b47]">
                  বিক্রয় মূল্য (৳) *

                  <input
                    required
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.price}
                    onChange={(e) =>
                      setForm({ ...form, price: e.target.value })
                    }
                    placeholder="450"
                    className="mt-2 w-full rounded-xl border border-[#ead9b9] bg-white px-4 py-3 outline-none"
                  />
                </label>

                {/* ORIGINAL (OLD) PRICE */}
                <label className="text-sm font-semibold text-[#665b47]">
                  আগের দাম (৳) — ছাড় দেখাতে

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.originalPrice}
                    onChange={(e) =>
                      setForm({ ...form, originalPrice: e.target.value })
                    }
                    placeholder="500 (ঐচ্ছিক)"
                    className="mt-2 w-full rounded-xl border border-[#ead9b9] bg-white px-4 py-3 outline-none"
                  />
                </label>

                {/* COST PRICE */}
                <label className="text-sm font-semibold text-[#665b47]">
                  ক্রয় মূল্য (৳)

                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={form.costPrice}
                    onChange={(e) =>
                      setForm({ ...form, costPrice: e.target.value })
                    }
                    placeholder="350"
                    className="mt-2 w-full rounded-xl border border-[#ead9b9] bg-white px-4 py-3 outline-none"
                  />
                </label>

                {/* STOCK */}
                <label className="text-sm font-semibold text-[#665b47]">
                  স্টক পরিমাণ

                  <input
                    type="number"
                    min="0"
                    value={form.stock}
                    onChange={(e) =>
                      setForm({ ...form, stock: e.target.value })
                    }
                    placeholder="20"
                    className="mt-2 w-full rounded-xl border border-[#ead9b9] bg-white px-4 py-3 outline-none"
                  />
                </label>

                {/* IMAGE UPLOAD */}
                <div className="sm:col-span-2">

                  <label className="mb-2 block text-sm font-semibold text-[#665b47]">
                    পণ্যের ছবি (সর্বোচ্চ ২ MB)
                  </label>

                  <label className="flex cursor-pointer items-center justify-center gap-3 rounded-xl border-2 border-dashed border-[#d7c39b] bg-[#fff9ed] p-5 text-sm font-semibold text-[#80652e] hover:bg-[#f8efde]">

                    <Upload size={21} />
                    ছবি নির্বাচন করুন

                    <input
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
                        alt="Product Preview"
                        className="h-16 w-16 rounded-lg object-cover"
                      />

                      <button
                        type="button"
                        onClick={() =>
                          setForm({ ...form, image: "" })
                        }
                        className="text-sm font-semibold text-red-600"
                      >
                        ছবি সরান
                      </button>

                    </div>
                  )}

                </div>

              </div>

              {/* BUTTONS */}
              <div className="mt-7 flex justify-end gap-3">

                <button
                  type="button"
                  onClick={() => setShowForm(false)}
                  disabled={saving}
                  className="rounded-xl border border-[#ead9b9] px-5 py-3 text-sm font-bold text-[#665b47] disabled:opacity-50"
                >
                  বাতিল
                </button>

                <button
                  type="submit"
                  disabled={saving}
                  className="flex items-center gap-2 rounded-xl bg-[#103d29] px-6 py-3 text-sm font-bold text-white hover:bg-[#18583b] disabled:cursor-not-allowed disabled:opacity-60"
                >
                  {saving ? (
                    <>
                      <RefreshCw size={17} className="animate-spin" />
                      সংরক্ষণ হচ্ছে...
                    </>
                  ) : (
                    <>
                      <Save size={17} />
                      {editId ? "আপডেট করুন" : "পণ্য সংরক্ষণ করুন"}
                    </>
                  )}
                </button>

              </div>

            </form>
          </div>
        )}

      </div>
    </div>
  );
}

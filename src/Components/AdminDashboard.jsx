import { useEffect, useMemo, useState } from "react";
import { signOut } from "firebase/auth";
import { auth } from "../firebase";
import { API_URL } from "../api";
import ProductManagement from "./ProductManagement";
import CategoryManagement from "./CategoryManagement";
import CustomerManagement from "./CustomerManagement";

import { Bell, CalendarDays, ChevronRight, Headset, Home, Leaf, Settings, ChartNoAxesCombined, ExternalLink, Eye, History, Loader2, LogOut, MapPin, Menu, Package, Phone, RefreshCw, Search, ShoppingBag, Tags, UserRound, Users, Warehouse, X } from "lucide-react";

import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from "recharts";

/* =========================================
   CONSTANTS
========================================= */

const ORDER_STATUSES = [
  "Pending",
  "Confirmed",
  "Processing",
  "Shipped",
  "Delivered",
  "Cancelled",
];

const STATUS_LABELS = {
  Pending: "অপেক্ষমাণ",
  Confirmed: "নিশ্চিত",
  Processing: "প্রক্রিয়াধীন",
  Shipped: "পাঠানো হয়েছে",
  Delivered: "ডেলিভারি হয়েছে",
  Cancelled: "বাতিল",
};

const STATUS_STYLES = {
  Pending: "bg-amber-100 text-amber-800",
  Confirmed: "bg-blue-100 text-blue-700",
  Processing: "bg-purple-100 text-purple-700",
  Shipped: "bg-indigo-100 text-indigo-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-rose-100 text-rose-700",
};

/* =========================================
   HELPER FUNCTIONS
========================================= */

const formatPrice = (amount) =>
  `৳ ${Number(amount || 0).toLocaleString("bn-BD")}`;

const formatDate = (date) => {
  if (!date) return "তারিখ নেই";

  return new Date(date).toLocaleString("bn-BD", {
    day: "numeric",
    month: "short",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  });
};

const getOrderId = (order) =>
  order?._id
    ? `#PE${String(order._id).slice(-6).toUpperCase()}`
    : "N/A";

/* =========================================
   STAT CARD
========================================= */

function StatusBadge({ status }) {
  return (
    <span
      className={`inline-flex whitespace-nowrap rounded-full px-3 py-1 text-xs font-bold ${
        STATUS_STYLES[status] || "bg-gray-100 text-gray-700"
      }`}
    >
      {STATUS_LABELS[status] || status || "অজানা"}
    </span>
  );
}

/* =========================================
   ORDER DETAILS MODAL
========================================= */

function OrderDetailsModal({
  order,
  onClose,
  onStatusChange,
  updatingId,
}) {
  const [note, setNote] = useState("");

  if (!order) return null;

  const items = Array.isArray(order.cartItems)
    ? order.cartItems
    : [];

  const history = Array.isArray(order.statusHistory)
    ? [...order.statusHistory].reverse()
    : [];

  const handleUpdate = async (status) => {
    const success = await onStatusChange(
      order._id,
      status,
      note
    );

    if (success) setNote("");
  };

  return (
    <div
      className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3 sm:p-5"
      onClick={onClose}
    >
      <div
        className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-3xl bg-[#fffdf8] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="sticky top-0 z-10 flex items-center justify-between border-b border-[#eee1c9] bg-[#fffdf8] p-5">
          <div>
            <h2 className="text-xl font-extrabold text-[#173e2b]">
              অর্ডারের বিস্তারিত
            </h2>

            <p className="mt-1 text-sm text-[#887b65]">
              {getOrderId(order)}
            </p>
          </div>

          <button
            onClick={onClose}
            className="rounded-full p-2 hover:bg-[#f4ead8]"
          >
            <X size={22} />
          </button>
        </div>

        <div className="space-y-5 p-5">
          {/* Customer Information */}

          <section className="rounded-2xl border border-[#eee1c9] bg-white p-4">
            <h3 className="mb-4 font-bold text-[#24432e]">
              গ্রাহকের তথ্য
            </h3>

            <div className="space-y-3 text-sm">
              <div className="flex items-center gap-3">
                <UserRound size={18} className="text-[#9a792f]" />
                <span>{order.customerName || "নাম নেই"}</span>
              </div>

              <div className="flex items-center gap-3">
                <Phone size={18} className="text-[#9a792f]" />
                <span>{order.phone || "ফোন নেই"}</span>
              </div>

              <div className="flex items-start gap-3">
                <MapPin size={18} className="mt-0.5 shrink-0 text-[#9a792f]" />
                <span>{order.address || "ঠিকানা নেই"}</span>
              </div>
            </div>
          </section>

          {/* Order Information */}

          <section className="rounded-2xl border border-[#eee1c9] bg-white p-4">
            <h3 className="mb-4 font-bold text-[#24432e]">
              অর্ডারের তথ্য
            </h3>

            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span className="text-sm text-[#887b65]">
                বর্তমান অবস্থা
              </span>

              <StatusBadge status={order.status} />
            </div>

            <div className="flex justify-between border-t border-[#f0e7d7] pt-3 text-sm">
              <span className="text-[#887b65]">অর্ডারের তারিখ</span>
              <span className="font-semibold">
                {formatDate(order.createdAt)}
              </span>
            </div>

            <div className="mt-3 flex justify-between border-t border-[#f0e7d7] pt-3 text-sm">
              <span className="text-[#887b65]">মোট মূল্য</span>
              <span className="font-extrabold text-[#176239]">
                {formatPrice(order.totalPrice)}
              </span>
            </div>
          </section>

          {/* Products */}

          <section className="rounded-2xl border border-[#eee1c9] bg-white p-4">
            <h3 className="mb-4 font-bold text-[#24432e]">
              অর্ডার করা পণ্য
            </h3>

            {items.length === 0 ? (
              <p className="text-sm text-[#887b65]">
                কোনো পণ্যের তথ্য পাওয়া যায়নি।
              </p>
            ) : (
              <div className="space-y-3">
                {items.map((item, index) => {
                  const name =
                    item.name ||
                    item.title ||
                    item.productName ||
                    "পণ্যের নাম নেই";

                  const quantity =
                    item.quantity || item.qty || 1;

                  const price =
                    item.price || item.salePrice || 0;

                  return (
                    <div
                      key={item._id || item.id || index}
                      className="flex items-center justify-between gap-3 border-b border-[#f0e7d7] pb-3 last:border-0 last:pb-0"
                    >
                      <div>
                        <p className="text-sm font-bold text-[#344332]">
                          {name}
                        </p>

                        <p className="mt-1 text-xs text-[#887b65]">
                          পরিমাণ: {quantity}
                        </p>
                      </div>

                      <p className="whitespace-nowrap text-sm font-bold">
                        {formatPrice(price * quantity)}
                      </p>
                    </div>
                  );
                })}
              </div>
            )}
          </section>
                    {/* Update Status */}

          <section className="rounded-2xl border border-[#eee1c9] bg-white p-4">
            <h3 className="mb-3 font-bold text-[#24432e]">
              অর্ডারের অবস্থা পরিবর্তন
            </h3>

            <textarea
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="নোট লিখুন (ঐচ্ছিক)"
              rows={2}
              className="mb-3 w-full rounded-xl border border-[#ead9b9] bg-[#fffdf8] p-3 text-sm outline-none focus:border-[#b58b37]"
            />

            <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
              {ORDER_STATUSES.map((status) => (
                <button
                  key={status}
                  disabled={
                    updatingId === order._id ||
                    order.status === status
                  }
                  onClick={() => handleUpdate(status)}
                  className={`rounded-xl border px-3 py-2 text-xs font-bold transition disabled:cursor-not-allowed disabled:opacity-40 ${
                    order.status === status
                      ? "border-[#176239] bg-[#e4f0df] text-[#176239]"
                      : "border-[#ead9b9] bg-white text-[#5d533f] hover:bg-[#f8efde]"
                  }`}
                >
                  {STATUS_LABELS[status]}
                </button>
              ))}
            </div>
          </section>

          {/* Status History */}

          <section className="rounded-2xl border border-[#eee1c9] bg-white p-4">
            <div className="mb-4 flex items-center gap-2">
              <History size={19} className="text-[#9a792f]" />

              <h3 className="font-bold text-[#24432e]">
                Status History
              </h3>
            </div>

            {history.length === 0 ? (
              <p className="text-sm text-[#887b65]">
                এখনো কোনো Status History নেই।
              </p>
            ) : (
              <div className="space-y-4">
                {history.map((entry, index) => (
                  <div
                    key={entry._id || index}
                    className="relative border-l-2 border-[#e6d5b4] pb-2 pl-4 last:pb-0"
                  >
                    <div className="absolute -left-[5px] top-1 h-2 w-2 rounded-full bg-[#b58b37]" />

                    <StatusBadge status={entry.status} />

                    <p className="mt-2 text-xs text-[#887b65]">
                      {formatDate(entry.updatedAt)}
                    </p>

                    {entry.note && (
                      <p className="mt-1 text-sm text-[#344332]">
                        {entry.note}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            )}
          </section>
        </div>

        <div className="border-t border-[#eee1c9] p-5">
          <button
            onClick={onClose}
            className="w-full rounded-xl bg-[#103d29] py-3 font-bold text-white hover:bg-[#18583b]"
          >
            বন্ধ করুন
          </button>
        </div>
      </div>
    </div>
  );
}

/* =========================================
   ORDERS MANAGEMENT PAGE
========================================= */

function OrdersManagement({
  orders,
  loading,
  error,
  searchTerm,
  setSearchTerm,
  refreshOrders,
  updateOrderStatus,
  updatingId,
  initialFilter = "All",
}) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState(initialFilter);

  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const search = searchTerm.toLowerCase();

      const matchesSearch =
        (order.customerName || "").toLowerCase().includes(search) ||
        (order.phone || "").toLowerCase().includes(search) ||
        getOrderId(order).toLowerCase().includes(search);

      const matchesStatus =
        statusFilter === "All" ||
        order.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [orders, searchTerm, statusFilter]);

  return (
    <div className="space-y-6 p-4 pb-24 sm:p-6 lg:p-8">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-extrabold text-[#183d2a]">
            অর্ডার ব্যবস্থাপনা
          </h2>

          <p className="mt-1 text-sm text-[#887b65]">
            সকল গ্রাহকের অর্ডার পরিচালনা করুন।
          </p>
        </div>

        <button
          onClick={refreshOrders}
          disabled={loading}
          className="flex items-center gap-2 rounded-xl bg-[#103d29] px-4 py-3 text-sm font-bold text-white hover:bg-[#18583b] disabled:opacity-60"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </section>

      {/* Order Statistics */}

      <section className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <div className="rounded-2xl border border-[#eee1c9] bg-[#fffdf8] p-4">
          <p className="text-xs font-semibold text-[#887b65]">মোট অর্ডার</p>
          <h3 className="mt-2 text-2xl font-extrabold text-[#173e2b]">
            {orders.length.toLocaleString("bn-BD")}
          </h3>
        </div>

        <div className="rounded-2xl border border-[#eee1c9] bg-[#fffdf8] p-4">
          <p className="text-xs font-semibold text-[#887b65]">অপেক্ষমাণ</p>
          <h3 className="mt-2 text-2xl font-extrabold text-amber-700">
            {orders.filter((o) => o.status === "Pending").length.toLocaleString("bn-BD")}
          </h3>
        </div>

        <div className="rounded-2xl border border-[#eee1c9] bg-[#fffdf8] p-4">
          <p className="text-xs font-semibold text-[#887b65]">প্রক্রিয়াধীন</p>
          <h3 className="mt-2 text-2xl font-extrabold text-purple-700">
            {orders.filter((o) => o.status === "Processing").length.toLocaleString("bn-BD")}
          </h3>
        </div>

        <div className="rounded-2xl border border-[#eee1c9] bg-[#fffdf8] p-4">
          <p className="text-xs font-semibold text-[#887b65]">ডেলিভারি সম্পন্ন</p>
          <h3 className="mt-2 text-2xl font-extrabold text-green-700">
            {orders.filter((o) => o.status === "Delivered").length.toLocaleString("bn-BD")}
          </h3>
        </div>
      </section>

      {/* Search and Filter */}

      <section className="flex flex-col gap-3 rounded-2xl border border-[#eee1c9] bg-[#fffdf8] p-4 sm:flex-row">
        <div className="flex flex-1 items-center gap-2 rounded-xl border border-[#ead9b9] bg-white px-4 py-3">
          <Search size={18} className="text-[#9a8b70]" />

          <input
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            placeholder="Order ID, নাম অথবা ফোন নম্বর দিয়ে খুঁজুন..."
            className="w-full bg-transparent text-sm outline-none"
          />
        </div>

        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-[#ead9b9] bg-white px-4 py-3 text-sm font-semibold outline-none"
        >
          <option value="All">সকল Status</option>

          {ORDER_STATUSES.map((status) => (
            <option key={status} value={status}>
              {STATUS_LABELS[status]}
            </option>
          ))}
        </select>
      </section>

      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 p-4 text-sm font-semibold text-rose-700">
          {error}
        </div>
      )}

      {loading && orders.length === 0 && (
        <div className="flex min-h-[250px] items-center justify-center rounded-2xl border border-[#eee1c9] bg-[#fffdf8]">
          <div className="text-center">
            <Loader2 size={35} className="mx-auto animate-spin text-[#176239]" />
            <p className="mt-3 text-sm font-semibold text-[#887b65]">
              অর্ডার লোড হচ্ছে...
            </p>
          </div>
        </div>
      )}

      {(!loading || orders.length > 0) && (
        <section className="overflow-hidden rounded-2xl border border-[#eee1c9] bg-[#fffdf8] shadow-sm">
          <div className="flex items-center justify-between border-b border-[#f0e7d7] p-4">
            <h3 className="font-extrabold text-[#24432e]">
              সকল অর্ডার
            </h3>

            <span className="text-xs font-semibold text-[#887b65]">
              {filteredOrders.length.toLocaleString("bn-BD")} টি পাওয়া গেছে
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full min-w-[850px] text-left text-sm">
              <thead className="bg-[#f8efde] text-xs text-[#6d604a]">
                <tr>
                  <th className="px-4 py-4">অর্ডার ID</th>
                  <th className="px-4 py-4">গ্রাহক</th>
                  <th className="px-4 py-4">ফোন</th>
                  <th className="px-4 py-4">তারিখ</th>
                  <th className="px-4 py-4">মোট মূল্য</th>
                  <th className="px-4 py-4">Status</th>
                  <th className="px-4 py-4">অ্যাকশন</th>
                </tr>
              </thead>

              <tbody>
                {filteredOrders.map((order) => (
                  <tr
                    key={order._id}
                    className="border-b border-[#f2eadc] last:border-0 hover:bg-[#fffaf0]"
                  >
                    <td className="px-4 py-4 font-bold text-[#226039]">
                      {getOrderId(order)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 font-semibold">
                      {order.customerName}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4">
                      {order.phone}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 text-xs text-[#887b65]">
                      {formatDate(order.createdAt)}
                    </td>

                    <td className="whitespace-nowrap px-4 py-4 font-extrabold">
                      {formatPrice(order.totalPrice)}
                    </td>

                    <td className="px-4 py-4">
                      <select
                        value={order.status || "Confirmed"}
                        disabled={updatingId === order._id}
                        onChange={(e) =>
                          updateOrderStatus(
                            order._id,
                            e.target.value,
                            ""
                          )
                        }
                        className="max-w-[145px] rounded-lg border border-[#ead9b9] bg-white px-2 py-2 text-xs font-bold outline-none disabled:opacity-50"
                      >
                        {ORDER_STATUSES.map((status) => (
                          <option key={status} value={status}>
                            {STATUS_LABELS[status]}
                          </option>
                        ))}
                      </select>
                    </td>

                    <td className="px-4 py-4">
                      <button
                        onClick={() => setSelectedOrder(order)}
                        className="flex items-center gap-2 rounded-lg bg-[#e7f0e2] px-3 py-2 text-xs font-bold text-[#176239] hover:bg-[#d7e8d0]"
                      >
                        <Eye size={15} />
                        বিস্তারিত
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          {filteredOrders.length === 0 && !loading && (
            <div className="p-12 text-center">
              <ShoppingBag
                size={40}
                className="mx-auto text-[#c8b995]"
              />

              <p className="mt-3 font-bold text-[#344332]">
                কোনো অর্ডার পাওয়া যায়নি
              </p>

              <p className="mt-1 text-sm text-[#887b65]">
                Search অথবা Status Filter পরিবর্তন করে দেখুন।
              </p>
            </div>
          )}
        </section>
      )}

      {selectedOrder && (
        <OrderDetailsModal
          order={
            orders.find((o) => o._id === selectedOrder._id) ||
            selectedOrder
          }
          onClose={() => setSelectedOrder(null)}
          onStatusChange={updateOrderStatus}
          updatingId={updatingId}
        />
      )}
    </div>
  );
}
/* =========================================
   MAIN ADMIN DASHBOARD
========================================= */


const NAV = [
  ["home", "ড্যাশবোর্ড", Home], ["orders", "অর্ডার", ShoppingBag],
  ["products", "পণ্য", Package], ["categories", "ক্যাটাগরি", Tags],
  ["customers", "কাস্টমার", Users], ["stock", "স্টক ম্যানেজমেন্ট", Warehouse],
  ["reports", "রিপোর্ট ও বিশ্লেষণ", ChartNoAxesCombined], ["settings", "সেটিংস", Settings],
];
// আলাদা পেজে থাকা টুল
const TOOLS = [
  ["/admin/facebook", "ফেসবুক সহকারী", Bell],
  ["/admin/products", "দ্রুত পণ্য যোগ", Package],
];
const card = "rounded-2xl border border-[#e8dcc0] bg-[#fffdf8] p-5";
const field = "rounded-lg border border-[#dccda8] bg-white px-3 py-2 text-sm";
const button = "rounded-lg bg-[#103d29] px-4 py-2 text-sm font-bold text-white disabled:opacity-50";
const dayKey = (d) => new Date(d).toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" });

async function api(path, options = {}) {
  await auth.authStateReady();
  if (!auth.currentUser) throw new Error("আবার লগইন করুন।");
  const token = await auth.currentUser.getIdToken();
  const res = await fetch(`${API_URL}/api/admin/${path}`, {
    ...options,
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data.success) throw new Error(data.error || "ডেটা আনা যায়নি।");
  return data;
}

function SalesChart({ data }) {
  if (!data.length) return <p className="py-12 text-center text-sm">এই সময়ে কোনো বিক্রি নেই।</p>;
  return (
    <ResponsiveContainer width="100%" height={260}>
      <AreaChart data={data}>
        <CartesianGrid stroke="#eee3ca" vertical={false} />
        <XAxis dataKey="day" fontSize={11} />
        <YAxis fontSize={11} width={48} />
        <Tooltip formatter={(v) => [formatPrice(v), "বিক্রি"]} />
        <Area type="monotone" dot={data.length < 45} dataKey="sales" stroke="#103d29" strokeWidth={2.5} fill="#d9ad4d" fillOpacity={0.25} />
      </AreaChart>
    </ResponsiveContainer>
  );
}

const bn = (n) => Number(n || 0).toLocaleString("bn-BD");
const panel = "rounded-2xl border border-[#eee1c9] bg-[#fffdf8] shadow-sm";

function Overview({ orders, stock, openOrders, go }) {
  const [from, setFrom] = useState(dayKey(Date.now()).slice(0, 8) + "01");
  const [to, setTo] = useState(dayKey(Date.now()));
  const inRange = (o, a, b) => { const d = dayKey(o.createdAt); return d >= a && d <= b; };
  const start = Date.parse(from), end = Date.parse(to);
  const length = Math.max(0, Math.round((end - start) / 864e5)) + 1;
  const prevFrom = dayKey(start - length * 864e5), prevTo = dayKey(start - 864e5);

  // কাস্টমার প্রথম কবে অর্ডার করেছে (ফোন নম্বর ধরে)
  const first = {};
  orders.forEach((o) => {
    const d = dayKey(o.createdAt);
    if (o.phone && (!first[o.phone] || d < first[o.phone])) first[o.phone] = d;
  });
  const stats = (a, b) => {
    const list = orders.filter((o) => inRange(o, a, b));
    return {
      sales: list.filter((o) => o.status !== "Cancelled").reduce((t, o) => t + Number(o.totalPrice || 0), 0),
      orders: list.length,
      customers: Object.values(first).filter((d) => d >= a && d <= b).length,
    };
  };
  const now = stats(from, to), before = stats(prevFrom, prevTo);
  const growth = (k) => before[k] ? ((now[k] - before[k]) / before[k]) * 100 : null;

  const chart = Number.isFinite(length) ? [...Array(Math.min(length, 366))].map((_, i) => {
    const d = dayKey(start + i * 864e5);
    return { day: bn(Number(d.slice(8))), sales: orders
      .filter((o) => o.status !== "Cancelled" && dayKey(o.createdAt) === d)
      .reduce((t, o) => t + Number(o.totalPrice || 0), 0) };
  }) : [];

  const cards = [
    ["মোট বিক্রি", formatPrice(now.sales), growth("sales"), Warehouse, () => go("reports")],
    ["মোট অর্ডার", bn(now.orders), growth("orders"), ShoppingBag, () => openOrders("All")],
    ["মোট পণ্য", bn(stock.products.length), null, Package, () => go("products")],
    ["নতুন কাস্টমার", bn(now.customers), growth("customers"), Users, () => go("customers")],
  ];
  const actions = [
    ["নতুন অর্ডার", "অপেক্ষমাণ অর্ডার দেখুন", ShoppingBag, () => openOrders("Pending")],
    ["পণ্য যোগ করুন", "নতুন পণ্য যুক্ত করুন", Package, () => go("products")],
    ["কাস্টমার দেখুন", "গ্রাহক তালিকা", Users, () => go("customers")],
    ["বিক্রয় রিপোর্ট", "বিস্তারিত বিশ্লেষণ", ChartNoAxesCombined, () => go("reports")],
  ];
  const name = auth.currentUser?.displayName || "Admin";

  return (
    <div className="space-y-5">
      <section className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h2 className="text-3xl font-extrabold">স্বাগতম, {name} 👋</h2>
          <p className="mt-1 text-sm text-[#8a6a24]">Pure Enza-এর অ্যাডমিন ড্যাশবোর্ডে আপনাকে স্বাগতম।</p>
        </div>
        <div className={`${panel} flex flex-wrap items-center gap-2 p-3`}>
          <CalendarDays size={18} />
          <input type="date" aria-label="শুরুর তারিখ" value={from} max={to} onChange={(e) => e.target.value && setFrom(e.target.value)} className="bg-transparent text-sm" />
          <span>–</span>
          <input type="date" aria-label="শেষ তারিখ" value={to} min={from} onChange={(e) => e.target.value && setTo(e.target.value)} className="bg-transparent text-sm" />
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map(([label, value, change, Icon, open], i) => (
          <button key={label} onClick={open} className={`${i === 0 ? "rounded-2xl bg-gradient-to-br from-[#16522f] to-[#07291a] text-white shadow-lg" : panel} flex gap-4 p-5 text-left`}>
            <span className="grid h-14 w-14 shrink-0 place-items-center rounded-full bg-[#f8e7bd] text-[#9a6d12]"><Icon /></span>
            <span>
              <span className="block text-sm font-bold">{label}</span>
              <b className="block text-2xl">{value}</b>
              {change !== null && (
                <span className={`mt-2 inline-block rounded-full px-3 py-0.5 text-xs font-bold ${change < 0 ? "bg-rose-100 text-rose-700" : "bg-green-100 text-green-800"}`}>
                  {change < 0 ? "↓ " : "↑ +"}{bn(change.toFixed(1))}%
                </span>
              )}
            </span>
          </button>
        ))}
      </section>

      <div className="grid gap-5 xl:grid-cols-3">
        <section className={`${panel} p-5 xl:col-span-2`}>
          <h3 className="text-lg font-extrabold">বিক্রয়ের সারাংশ</h3>
          <p className="mb-4 text-xs text-[#887b65]">ডেলিভারি হওয়া অর্ডারের বিক্রি</p>
          <SalesChart data={chart} />
        </section>
        <section className={`${panel} flex flex-col p-5`}>
          <h3 className="text-lg font-extrabold">স্টক সতর্কতা</h3>
          <p className="mb-3 text-xs text-[#887b65]">কম স্টকে থাকা পণ্য</p>
          <div className="flex-1 space-y-2">
            {stock.lowStock.slice(0, 3).map((p) => {
              const image = p.image || p.imageUrl || p.images?.[0];
              return (
                <button key={p._id} onClick={() => go("stock")} className="flex w-full items-center gap-3 rounded-xl bg-[#fbf3e2] p-2 text-left text-sm">
                  {typeof image === "string"
                    ? <img src={image} alt="" className="h-12 w-12 rounded-lg object-cover" />
                    : <Package className="m-2 text-[#9a6d12]" />}
                  <b className="flex-1">{p.name}</b>
                  <span className="rounded-full bg-rose-100 px-3 py-1 text-xs font-bold text-rose-700">স্টক: {bn(p.stock)} বাকি</span>
                </button>
              );
            })}
            {!stock.lowStock.length && <p className="text-sm">কোনো পণ্যের স্টক কম নেই।</p>}
          </div>
          <button onClick={() => go("stock")} className="mt-3 self-end text-sm font-bold">সব দেখুন →</button>
        </section>
      </div>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {actions.map(([title, text, Icon, open]) => (
          <button key={title} onClick={open} className={`${panel} flex items-center gap-3 p-4 text-left hover:bg-[#f8efde]`}>
            <span className="grid h-12 w-12 place-items-center rounded-full bg-[#f8e7bd] text-[#9a6d12]"><Icon /></span>
            <span className="flex-1"><b className="block">{title}</b><span className="text-xs text-[#887b65]">{text}</span></span>
            <ChevronRight size={18} />
          </button>
        ))}
      </section>
    </div>
  );
}

function Stock({ stock, reload }) {
  const [busy, setBusy] = useState("");
  const [message, setMessage] = useState("");
  const [q, setQ] = useState("");

  const save = async (e, product) => {
    e.preventDefault();
    const form = e.target;
    setBusy(product._id);
    try {
      if (form.type.value !== "UNTRACK" && form.quantity.value === "") throw new Error("পরিমাণ লিখুন।");
      await api(`stock/${product._id}`, { method: "PATCH", body: JSON.stringify({
        type: form.type.value, quantity: Number(form.quantity.value) }) });
      form.reset();
      setMessage(`${product.name}: মজুদ আপডেট হয়েছে।`);
      await reload();
    } catch (err) { setMessage(err.message); }
    setBusy("");
  };

  const toggle = async (product) => {
    const next = product.inStock === false;
    setBusy(product._id);
    try {
      await api(`stock/${product._id}/availability`, { method: "PATCH", body: JSON.stringify({ inStock: next }) });
      setMessage(`${product.name}: ${next ? "স্টকে আছে" : "স্টক আউট"} করা হয়েছে। সাইটে কয়েক সেকেন্ডে বদলে যাবে।`);
      await reload();
    } catch (err) { setMessage(err.message); }
    setBusy("");
  };

  const list = stock.products.filter((p) => !q.trim() || (p.name || "").toLowerCase().includes(q.trim().toLowerCase()));
  const outCount = stock.products.filter((p) => p.inStock === false).length;

  return (
    <section className={card}>
      <div className="mb-3 flex flex-wrap items-center gap-3">
        <h2 className="text-lg font-black">স্টক ম্যানেজমেন্ট</h2>
        <span className="rounded-full bg-[#f3e4b8] px-3 py-1 text-xs font-bold">
          মোট {stock.products.length.toLocaleString("bn-BD")}টি পণ্য · স্টক আউট {outCount.toLocaleString("bn-BD")}টি
        </span>
        <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="পণ্য খুঁজুন" className={`${field} ml-auto w-48`} />
      </div>
      <p className="mb-3 text-xs">মজুদ (কেজি/লিটার) বসালে অর্ডার এলে নিজে থেকে কমবে, শেষ হলে নিজে থেকে "স্টক আউট" হবে, বাতিল অর্ডারে ফেরত আসবে। চাইলে "স্টক আউট" বাটন দিয়ে হাতেও বন্ধ করা যায়।</p>
      {message && <p role="status" className="mb-3 text-sm font-bold">{message}</p>}
      {!list.length && <p className="text-sm">কোনো পণ্য পাওয়া যায়নি।</p>}
      {list.map((p) => {
        const out = p.inStock === false;
        return (
          <div key={p._id} className="flex flex-wrap items-center gap-2 border-b border-[#f0e7d0] py-3">
            {p.image && <img src={p.image} alt="" loading="lazy" className="h-12 w-12 rounded-lg object-cover" />}
            <span className="min-w-[160px] flex-1 text-sm">
              <b>{p.name}</b>
              <span className="ml-2 text-xs">{p.weight}</span>
              {!p.builtin && <b className="ml-2 text-xs">মজুদ: {Number(p.stock || 0).toLocaleString("bn-BD")}</b>}
              {p.builtin && (
                <b className="ml-2 text-xs">
                  {p.stock === null ? "মজুদ গণনা হচ্ছে না" : `মজুদ: ${Number(p.stock).toLocaleString("bn-BD", { maximumFractionDigits: 2 })} ${p.unitLabel} (${Number(p.packs).toLocaleString("bn-BD")}টি বিক্রি করা যাবে)`}
                </b>
              )}
            </span>
            <span className={`rounded-full px-3 py-1 text-xs font-bold ${out ? "bg-rose-100 text-rose-700" : "bg-emerald-100 text-emerald-800"}`}>
              {out ? "স্টক আউট" : "স্টকে আছে"}
            </span>
            <button type="button" disabled={busy === p._id} onClick={() => toggle(p)}
              className={`rounded-lg px-4 py-2 text-sm font-bold disabled:opacity-50 ${out ? "bg-[#103d29] text-white" : "border border-rose-300 bg-rose-50 text-rose-700"}`}>
              {out ? "স্টকে আনুন" : "স্টক আউট করুন"}
            </button>
            <form onSubmit={(e) => save(e, p)} className="flex items-center gap-2">
              <select name="type" className={field}>
                <option value="IN">যোগ</option><option value="OUT">বাদ</option><option value="ADJUSTMENT">মোট ঠিক করুন</option>
                {p.builtin && <option value="UNTRACK">গণনা বন্ধ</option>}
              </select>
              <input name="quantity" type="number" min="0" step="any" placeholder={p.builtin ? `পরিমাণ (${p.unitLabel})` : "পরিমাণ"} className={`${field} w-32`} />
              <button disabled={busy === p._id} className={button}>সেভ</button>
            </form>
          </div>
        );
      })}
    </section>
  );
}

function Reports() {
  const [from, setFrom] = useState(dayKey(Date.now() - 29 * 864e5));
  const [to, setTo] = useState(dayKey(Date.now()));
  const [report, setReport] = useState(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let live = true;
    setReport(null); setError("");
    api(`sales-report?from=${from}&to=${to}`)
      .then((d) => live && setReport(d.report))
      .catch((e) => live && setError(e.message));
    return () => { live = false; };
  }, [from, to]);
  const rows = (report?.dailySales || []).map((d) => ({ ...d, day: d.date || d._id }));
  const exportCsv = () => {
    const csv = ["date,sales,orders", ...rows.map((r) => `${r.day},${r.sales},${r.orders}`)].join("\n");
    const link = document.createElement("a");
    link.href = URL.createObjectURL(new Blob([csv], { type: "text/csv" }));
    link.download = `sales-${from}-${to}.csv`;
    link.click();
    URL.revokeObjectURL(link.href);
  };
  return (
    <section className={`${card} space-y-4`}>
      <div className="flex flex-wrap items-center gap-2">
        <input aria-label="শুরুর তারিখ" type="date" value={from} onChange={(e) => setFrom(e.target.value)} className={field} />
        <input aria-label="শেষ তারিখ" type="date" value={to} onChange={(e) => setTo(e.target.value)} className={field} />
        <button onClick={exportCsv} disabled={!rows.length} className={button}>CSV ডাউনলোড</button>
      </div>
      {error && <p className="text-sm text-rose-700">{error}</p>}
      {!report && !error && <p className="text-sm">লোড হচ্ছে…</p>}
      {report && <>
        <div className="grid gap-3 sm:grid-cols-4">
          {[["মোট বিক্রি (বাতিল বাদে)", formatPrice(report.totalSales)], ["অর্ডার (বাতিল বাদে)", Number(report.totalOrders).toLocaleString("bn-BD")],
            ["গড় অর্ডার", formatPrice(Math.round(report.averageOrderValue))],
            ["মোট লাভ", report.profitAvailable ? formatPrice(report.grossProfit) : "ক্রয়মূল্য দেওয়া নেই"]].map(([k, v]) => (
            <p key={k} className="rounded-xl bg-[#f6eedb] p-4 text-sm">{k}<b className="mt-1 block text-xl">{v}</b></p>
          ))}
        </div>
        <div className="flex flex-wrap gap-2 text-xs">
          <span className="rounded-full bg-emerald-100 px-3 py-1">ডেলিভারি হয়েছে: {bn(report.deliveredOrders)} টি · {formatPrice(report.deliveredSales || 0)}</span>
          {Object.entries(report.statusCounts || {}).map(([k, v]) => (
            <span key={k} className="rounded-full bg-[#f6eedb] px-3 py-1">{k}: {bn(v)}</span>
          ))}
        </div>
        {!report.profitAvailable && <p className="text-xs text-[#7a6a45]">লাভ দেখাতে প্রতিটি পণ্যে ক্রয়মূল্য (costPrice) দেওয়া লাগবে।</p>}
        <SalesChart data={rows} />
      </>}
    </section>
  );
}

export default function AdminDashboard() {
  const [page, setPage] = useState("home");
  const [menuOpen, setMenuOpen] = useState(false);
  const [filter, setFilter] = useState("All");
  const [orders, setOrders] = useState([]);
  const [stock, setStock] = useState({ products: [], lowStock: [] });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [collapsed, setCollapsed] = useState(false);
  const [query, setQuery] = useState("");
  const [bell, setBell] = useState(false);

  const load = async () => {
    setLoading(true); setError("");
    try {
      const [o, s] = await Promise.all([api("orders"), api("stock")]);
      setOrders(o.orders || []);
      setStock({ products: s.products || [], lowStock: s.lowStock || [] });
    } catch (e) { setError(e.message); }
    setLoading(false);
  };

  // পেজ বদলালে নতুন ডেটা, আর প্রতি ১ মিনিটে নিজে থেকে রিফ্রেশ
  useEffect(() => {
    load();
    const timer = setInterval(load, 60000);
    return () => clearInterval(timer);
  }, [page]);

  const updateOrderStatus = async (id, status, note = "") => {
    setUpdatingId(id);
    try {
      const data = await api(`orders/${id}/status`, { method: "PATCH", body: JSON.stringify({ status, note }) });
      setOrders((list) => list.map((o) => (o._id === id ? data.order : o)));
      return true;
    } catch (e) { setError(e.message); return false; }
    finally { setUpdatingId(null); }
  };

  const pending = orders.filter((o) => o.status === "Pending" || o.status === "Confirmed").length;
  const go = (id) => { setPage(id); setFilter("All"); setMenuOpen(false); };
  const matches = query.trim() ? stock.products.filter((p) => (p.name || "").toLowerCase().includes(query.trim().toLowerCase())).slice(0, 6) : [];
  const alerts = stock.lowStock.length + (pending > 0 ? 1 : 0);
  const toggleMenu = () => window.innerWidth >= 1024 ? setCollapsed((v) => !v) : setMenuOpen(true);
  const openOrders = (status) => { setFilter(status); setPage("orders"); };
  const logout = async () => { await signOut(auth); window.location.replace("/admin"); };

  return (
    <div className={`min-h-screen bg-[#fff8eb] text-[#1f3527] ${collapsed ? "" : "lg:pl-64"}`}>
      {menuOpen && <div className="fixed inset-0 z-40 bg-black/40 lg:hidden" onClick={() => setMenuOpen(false)} />}
      <aside className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto bg-gradient-to-b from-[#123f29] to-[#041c11] p-4 text-white transition-transform ${collapsed ? "" : "lg:translate-x-0"} ${menuOpen ? "" : "-translate-x-full"}`}>
        <div className="pt-2 text-center">
          <Leaf size={40} className="mx-auto text-[#e9c56a]" />
          <h2 className="text-2xl font-black">Pure Enza</h2>
          <p className="text-sm text-[#e9d193]">Premium Natural Foods</p>
        </div>
        <nav className="mt-4 flex-1 space-y-1">
          {NAV.map(([id, label, Icon]) => (
            <button key={id} onClick={() => go(id)} className={`flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-bold ${page === id ? "bg-[#d9ad4d] text-[#103d29]" : "hover:bg-white/10"}`}>
              <Icon size={19} />{label}
              {id === "orders" && pending > 0 && <span className="ml-auto rounded-full bg-white px-2 text-xs text-[#103d29]">{pending.toLocaleString("bn-BD")}</span>}
            </button>
          ))}
        </nav>
        <div className="mb-2 space-y-1 border-t border-white/10 pt-2">
          {TOOLS.map(([href, label, Icon]) => (
            <a key={href} href={href} className="flex items-center gap-3 rounded-xl px-4 py-2.5 text-sm font-bold hover:bg-white/10"><Icon size={18} />{label}</a>
          ))}
        </div>
        <a href="tel:+8801711773290" className="mb-2 flex items-center gap-3 rounded-xl border border-[#d9ad4d]/50 p-3 text-sm">
          <Headset /><span><b className="block">সাপোর্ট প্রয়োজন?</b>+880 1711-773290</span>
        </a>
        <a href="/" className="flex items-center gap-3 px-4 py-3 text-sm"><ExternalLink size={18} />ওয়েবসাইট দেখুন</a>
        <button onClick={logout} className="flex items-center gap-3 px-4 py-3 text-sm"><LogOut size={18} />লগআউট</button>
      </aside>
      <header className="sticky top-0 z-30 flex items-center gap-3 border-b border-[#e8dcc0] bg-[#fff8eb] px-4 py-3 sm:px-8">
        <button aria-label="মেনু" onClick={toggleMenu}><Menu /></button>
        <div className="relative max-w-xl flex-1">
          <form onSubmit={(e) => { e.preventDefault(); if (query.trim()) { go("stock"); } }} className="flex overflow-hidden rounded-xl border border-[#ead9b9] bg-white">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="পণ্য খুঁজুন (যেমন: চাল, আটা...)" className="min-w-0 flex-1 px-4 py-2.5 text-sm outline-none" />
            <button aria-label="খুঁজুন" className="bg-[#b8871f] px-4 text-white"><Search size={18} /></button>
          </form>
          {query.trim() && (
            <div className="absolute inset-x-0 top-full mt-1 rounded-xl border border-[#ead9b9] bg-white p-2 shadow-lg">
              {matches.map((p) => (
                <button key={p._id} onClick={() => { go("stock"); setQuery(""); }} className="flex w-full justify-between p-2 text-left text-sm hover:bg-[#f8efde]">
                  <span>{p.name}</span><span>মজুদ: {bn(p.stock)}</span>
                </button>
              ))}
              {!matches.length && <p className="p-2 text-sm">কোনো পণ্য পাওয়া যায়নি।</p>}
            </div>
          )}
        </div>
        <div className="relative ml-auto">
          <button aria-label="নোটিফিকেশন" onClick={() => setBell((v) => !v)} className="relative rounded-full bg-white p-2.5 shadow-sm">
            <Bell size={20} />
            {alerts > 0 && <span className="absolute -right-1 -top-1 rounded-full bg-rose-600 px-1.5 text-[10px] text-white">{bn(alerts)}</span>}
          </button>
          {bell && (
            <div className="absolute right-0 mt-2 w-64 rounded-xl border border-[#ead9b9] bg-white p-2 text-sm shadow-lg">
              {pending > 0 && <button onClick={() => { setBell(false); openOrders("All"); }} className="block w-full p-2 text-left">{bn(pending)}টি অর্ডার প্রক্রিয়ার অপেক্ষায়</button>}
              {stock.lowStock.slice(0, 5).map((p) => <button key={p._id} onClick={() => { setBell(false); go("stock"); }} className="block w-full p-2 text-left">{p.name}: স্টক কম ({bn(p.stock)})</button>)}
              {!alerts && <p className="p-2">নতুন কোনো নোটিফিকেশন নেই।</p>}
            </div>
          )}
        </div>
        <button aria-label="রিফ্রেশ" onClick={load} disabled={loading} className="rounded-full bg-white p-2.5 shadow-sm"><RefreshCw size={20} className={loading ? "animate-spin" : ""} /></button>
        <button onClick={() => go("settings")} className="flex items-center gap-2 rounded-full bg-white p-1.5 shadow-sm sm:pr-4">
          <UserRound className="rounded-full bg-[#f8e7bd] p-1" size={34} />
          <span className="hidden text-left text-sm sm:block"><b className="block">{auth.currentUser?.displayName || "Admin"}</b>Admin</span>
        </button>
      </header>
      <main className="p-4 sm:p-8">
        {error && <p role="alert" className="mb-4 rounded-xl bg-rose-100 p-3 text-sm text-rose-800">{error}</p>}
        {page === "home" && <Overview orders={orders} stock={stock} openOrders={openOrders} go={go} />}
        {page === "orders" && <OrdersManagement key={filter} initialFilter={filter} orders={orders} loading={loading} error=""
          searchTerm={searchTerm} setSearchTerm={setSearchTerm} refreshOrders={load}
          updateOrderStatus={updateOrderStatus} updatingId={updatingId} />}
        {page === "products" && <ProductManagement />}
        {page === "categories" && <CategoryManagement />}
        {page === "customers" && <CustomerManagement />}
        {page === "stock" && <Stock stock={stock} reload={load} />}
        {page === "reports" && <Reports />}
        {page === "settings" && (
          <section className={`${card} space-y-3`}>
            <p className="text-sm">লগইন ইমেইল: <b>{auth.currentUser?.email || "নেই"}</b></p>
            <button onClick={logout} className={button}>লগআউট</button>
          </section>
        )}
      </main>
    </div>
  );
}

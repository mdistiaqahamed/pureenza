import React, { useEffect, useMemo, useState } from "react";
import { onAuthStateChanged, signOut } from "firebase/auth";
import { auth } from "../firebase";
import { API_URL } from "../api";
import ProductManagement from "./ProductManagement";
import CategoryManagement from "./CategoryManagement";
import CustomerManagement from "./CustomerManagement";

import {
  LayoutDashboard,
  ShoppingBag,
  Package,
  Tags,
  Users,
  Star,
  Warehouse,
  TicketPercent,
  Image,
  ChartNoAxesCombined,
  FileText,
  Settings,
  Menu,
  Search,
  Bell,
  CalendarDays,
  ChevronDown,
  ShoppingCart,
  TrendingUp,
  Box,
  UserRound,
  Leaf,
  MoreHorizontal,
  LogOut,
  X,
  RefreshCw,
  Eye,
  MapPin,
  Phone,
  Loader2,
  History,
  ArrowLeft,
  Truck,
} from "lucide-react";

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

const salesData = [
  { month: "জানু", sales: 20000 },
  { month: "ফেব্রু", sales: 35000 },
  { month: "মার্চ", sales: 35000 },
  { month: "এপ্রিল", sales: 48000 },
  { month: "মে", sales: 42000 },
  { month: "জুন", sales: 55000 },
  { month: "জুলাই", sales: 52000 },
  { month: "আগস্ট", sales: 65000 },
  { month: "সেপ্টে", sales: 63000 },
  { month: "অক্টো", sales: 76000 },
  { month: "নভে", sales: 71000 },
  { month: "ডিসে", sales: 85000 },
];

const bestProducts = [
  {
    name: "খির কাটারি চাল (৫ কেজি)",
    sold: "৪৮টি বিক্রি",
    percent: "82%",
    image: "🍚",
  },
  {
    name: "গাওয়া ঘি (৫০০ গ্রাম)",
    sold: "৩৬টি বিক্রি",
    percent: "68%",
    image: "🫙",
  },
  {
    name: "সরিষার তেল (১ লিটার)",
    sold: "২৮টি বিক্রি",
    percent: "55%",
    image: "🫒",
  },
];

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

const menuItems = [
  { name: "ড্যাশবোর্ড", icon: LayoutDashboard },
  { name: "অর্ডারসমূহ", icon: ShoppingBag },
  { name: "পণ্য ব্যবস্থাপনা", icon: Package },
  { name: "ক্যাটাগরি ব্যবস্থাপনা", icon: Tags },
  { name: "গ্রাহকসমূহ", icon: Users },
  { name: "রিভিউসমূহ", icon: Star },
  { name: "স্টক / মজুদ", icon: Warehouse },
  { name: "কুপন ও অফার", icon: TicketPercent },
  { name: "ব্যানার ব্যবস্থাপনা", icon: Image },
  { name: "বিক্রয় প্রতিবেদন", icon: ChartNoAxesCombined },
  { name: "ওয়েবসাইট কনটেন্ট", icon: FileText },
  { name: "সেটিংস", icon: Settings },
];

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

function StatCard({ title, value, growth, icon: Icon, color }) {
  return (
    <div className="rounded-2xl border border-[#eee1c9] bg-[#fffdf8] p-4 shadow-sm transition hover:-translate-y-1 hover:shadow-md">
      <div className="flex items-center justify-between gap-2">
        <div>
          <p className="text-sm font-semibold text-[#665b47]">
            {title}
          </p>

          <h3 className="mt-2 text-2xl font-extrabold text-[#183d2a]">
            {value}
          </h3>

          {growth && (
            <p className="mt-2 flex items-center gap-1 text-xs font-bold text-green-700">
              <TrendingUp size={14} />
              {growth} এই মাসে
            </p>
          )}
        </div>

        <div className={`flex h-12 w-12 shrink-0 items-center justify-center rounded-full ${color}`}>
          <Icon size={24} />
        </div>
      </div>
    </div>
  );
}

/* =========================================
   STATUS BADGE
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
}) {
  const [selectedOrder, setSelectedOrder] = useState(null);
  const [statusFilter, setStatusFilter] = useState("All");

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

export default function AdminDashboard() {
  const [activeMenu, setActiveMenu] = useState("ড্যাশবোর্ড");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [orders, setOrders] = useState([]);
  const [ordersLoading, setOrdersLoading] = useState(false);
  const [ordersError, setOrdersError] = useState("");
  const [updatingId, setUpdatingId] = useState(null);

  const [searchTerm, setSearchTerm] = useState("");
  const [logoutLoading, setLogoutLoading] = useState(false);

  /* =========================================
     WAIT FOR FIREBASE AUTH SESSION
  ========================================= */

  const getAdminToken = async () => {
    let currentUser = auth.currentUser;

    // Firebase Auth-এর আগের Login Session restore হওয়া পর্যন্ত অপেক্ষা
    if (!currentUser) {
      currentUser = await new Promise((resolve, reject) => {
        let unsubscribe = () => {};

        unsubscribe = onAuthStateChanged(
          auth,
          (user) => {
            unsubscribe();

            if (user) {
              resolve(user);
            } else {
              reject(
                new Error(
                  "Admin login পাওয়া যায়নি। আবার লগইন করুন।"
                )
              );
            }
          },
          (error) => {
            unsubscribe();
            reject(error);
          }
        );
      });
    }

    return await currentUser.getIdToken();
  };

  /* =========================================
     LOAD ORDERS FROM MONGODB
  ========================================= */

  const fetchOrders = async () => {
    setOrdersLoading(true);
    setOrdersError("");

    try {
      const token = await getAdminToken();

      const response = await fetch(
        `${API_URL}/api/admin/orders`,
        {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "অর্ডার লোড করা যায়নি।"
        );
      }

      setOrders(data.orders || []);

    } catch (error) {
      console.error("Fetch orders error:", error);

      setOrdersError(
        error.message || "অর্ডার লোড করতে সমস্যা হয়েছে।"
      );

    } finally {
      setOrdersLoading(false);
    }
  };

  /* =========================================
     UPDATE ORDER STATUS
  ========================================= */

  const updateOrderStatus = async (
    orderId,
    status,
    note = ""
  ) => {
    setUpdatingId(orderId);
    setOrdersError("");

    try {
      const token = await getAdminToken();

      const response = await fetch(
        `${API_URL}/api/admin/orders/${orderId}/status`,
        {
          method: "PATCH",
          headers: {
            "Content-Type": "application/json",
            Authorization: `Bearer ${token}`,
          },
          body: JSON.stringify({
            status,
            note,
          }),
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Status পরিবর্তন করা যায়নি।"
        );
      }

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId
            ? data.order
            : order
        )
      );

      return true;

    } catch (error) {
      console.error("Update status error:", error);

      setOrdersError(
        error.message || "Status পরিবর্তনে সমস্যা হয়েছে।"
      );

      return false;

    } finally {
      setUpdatingId(null);
    }
  };

  /* =========================================
     LOAD ORDERS WHEN OPENING ORDER PAGE
  ========================================= */

  useEffect(() => {
    if (activeMenu === "অর্ডারসমূহ") {
      fetchOrders();
    }
  }, [activeMenu]);

  /* =========================================
     MENU HANDLER
  ========================================= */

  const handleMenuClick = (menu) => {
    setActiveMenu(menu);
    setSidebarOpen(false);
  };

  /* =========================================
     LOGOUT
  ========================================= */

  const handleLogout = async () => {
    try {
      setLogoutLoading(true);

      await signOut(auth);

      // Firebase session sign out হওয়ার পর Login Page-এ যাবে
      window.location.replace("/admin");

    } catch (error) {
      console.error("Logout error:", error);
      alert("Logout করা যায়নি। আবার চেষ্টা করুন।");

    } finally {
      setLogoutLoading(false);
    }
  };

  const isProductPage =
    activeMenu === "পণ্য ব্যবস্থাপনা";

  const isOrdersPage =
    activeMenu === "অর্ডারসমূহ";

  const isCategoryPage =
    activeMenu === "ক্যাটাগরি ব্যবস্থাপনা";

  /* =========================================
     DASHBOARD UI
  ========================================= */

  return (
    <div className="min-h-screen bg-[#fff8eb] text-[#26352b]">

      {/* Mobile Overlay */}

      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-black/40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      <div className="flex min-h-screen">

        {/* SIDEBAR */}

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-[270px] flex-col bg-[#103d29] text-white transition-transform duration-300 lg:static lg:translate-x-0 ${
            sidebarOpen
              ? "translate-x-0"
              : "-translate-x-full"
          }`}
        >

          {/* Brand */}

          <div className="relative flex items-center justify-between border-b border-white/10 px-6 py-6">
            <div className="w-full text-center">
              <div className="mb-1 flex justify-center text-[#e6bd60]">
                <Leaf size={34} />
              </div>

              <h2 className="text-2xl font-black tracking-wider">
                PURE ENZA
              </h2>

              <p className="text-xs tracking-[5px] text-[#e9c66f]">
                MART
              </p>

              <span className="mt-4 inline-block rounded-md bg-[#d9ad4d] px-6 py-1 text-sm font-bold text-[#173a27]">
                প্রশাসনিক প্যানেল
              </span>
            </div>

            <button
              className="absolute right-4 top-4 lg:hidden"
              onClick={() => setSidebarOpen(false)}
            >
              <X size={22} />
            </button>
          </div>

          {/* Navigation */}

          <nav className="flex-1 space-y-1 overflow-y-auto px-3 py-5">
            {menuItems.map((item) => {
              const Icon = item.icon;
              const active = activeMenu === item.name;

              return (
                <button
                  key={item.name}
                  onClick={() => handleMenuClick(item.name)}
                  className={`flex w-full items-center justify-between rounded-xl px-4 py-3 text-left text-sm font-semibold transition ${
                    active
                      ? "bg-gradient-to-r from-[#f3d27c] to-[#d9a93e] text-[#173b29] shadow-md"
                      : "text-white/90 hover:bg-white/10"
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon size={19} />
                    {item.name}
                  </span>

                  {item.name === "অর্ডারসমূহ" && orders.length > 0 && (
                    <span className="rounded-full bg-[#e7b94e] px-2 py-0.5 text-xs text-[#173b29]">
                      {orders.length.toLocaleString("bn-BD")}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Admin Profile */}
                    <div className="border-t border-white/10 p-5">
            <div className="flex items-center gap-3">
              <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#f1d48c] text-[#17432c]">
                <UserRound size={22} />
              </div>

              <div className="min-w-0 flex-1">
                <p className="text-sm font-bold">প্রশাসক</p>
                <p className="text-xs text-[#d9bd79]">
                  সুপার অ্যাডমিন
                </p>
              </div>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              disabled={logoutLoading}
              className="mt-4 flex w-full items-center justify-center gap-2 rounded-xl border border-white/20 bg-white/10 px-4 py-3 text-sm font-bold text-white transition hover:bg-rose-600 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {logoutLoading ? (
                <Loader2 size={19} className="animate-spin" />
              ) : (
                <LogOut size={19} />
              )}

              {logoutLoading ? "Logout হচ্ছে..." : "Logout"}
            </button>
          </div>
        </aside>

        {/* MAIN AREA */}

        <main className="min-w-0 flex-1">

          {/* Topbar */}

          <header className="sticky top-0 z-30 flex h-[76px] items-center justify-between border-b border-[#eee2cd] bg-[#fffdf8]/95 px-4 backdrop-blur-md sm:px-7">
            <div className="flex items-center gap-3">
              <button
                className="rounded-lg p-2 hover:bg-[#f4ead8] lg:hidden"
                onClick={() => setSidebarOpen(true)}
              >
                <Menu size={23} />
              </button>

              <div>
                <h1 className="text-lg font-extrabold text-[#173e2b] sm:text-xl">
                  পিউর এনজা মার্ট
                </h1>

                <p className="hidden text-xs text-[#8b806c] sm:block">
                  প্রশাসনিক ব্যবস্থাপনা ব্যবস্থা
                </p>
              </div>
            </div>

            <div className="hidden w-full max-w-xs items-center gap-2 rounded-full border border-[#ead9b9] bg-white px-4 py-2 md:flex">
              <Search size={17} className="text-[#9a8b70]" />

              <input
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full bg-transparent text-sm outline-none"
                placeholder="পণ্য, অর্ডার বা গ্রাহক খুঁজুন..."
              />
            </div>

            <div className="flex items-center gap-3 sm:gap-5">
              <button className="relative rounded-full p-2 hover:bg-[#f4ead8]">
                <Bell size={21} />
              </button>

              <div className="flex items-center gap-2">
                <div className="flex h-9 w-9 items-center justify-center rounded-full bg-[#17442d] text-[#f4d47e]">
                  <UserRound size={20} />
                </div>

                <span className="hidden text-sm font-bold sm:block">
                  প্রশাসক
                </span>

                <ChevronDown size={15} />
              </div>
            </div>
          </header>

          {/* PAGE CONTENT */}

          {isProductPage ? (

            <ProductManagement />

          ) : isCategoryPage ? (

            <CategoryManagement />

          ) : activeMenu === "গ্রাহকসমূহ" ? (

            <CustomerManagement />

          ) : isOrdersPage ? (

            <OrdersManagement
              orders={orders}
              loading={ordersLoading}
              error={ordersError}
              searchTerm={searchTerm}
              setSearchTerm={setSearchTerm}
              refreshOrders={fetchOrders}
              updateOrderStatus={updateOrderStatus}
              updatingId={updatingId}
            />

          ) : activeMenu === "ড্যাশবোর্ড" ? (

            /* DASHBOARD PAGE */

            <div className="space-y-6 p-4 pb-24 sm:p-6 lg:p-8">

              {/* Welcome */}

              <section className="flex flex-wrap items-center justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-extrabold text-[#183d2a]">
                    সুপ্রভাত, প্রশাসক 👋
                  </h2>

                  <p className="mt-1 text-sm text-[#887b65]">
                    আজ আপনার ব্যবসার সার্বিক অবস্থা এক নজরে দেখুন।
                  </p>
                </div>

                <div className="flex items-center gap-2 rounded-xl border border-[#ead8b6] bg-white px-4 py-2.5 text-sm font-semibold shadow-sm">
                  <CalendarDays size={17} className="text-[#17442d]" />
                  ডিসেম্বর ২০২৬
                </div>
              </section>

              {/* Stats */}

              <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
                <StatCard
                  title="মোট বিক্রয়"
                  value="৳ ৮৫,৪৫০"
                  growth="+১২.৫%"
                  icon={ShoppingCart}
                  color="bg-[#e4f0df] text-[#27733c]"
                />

                <StatCard
                  title="মোট অর্ডার"
                  value={orders.length.toLocaleString("bn-BD")}
                  icon={ShoppingBag}
                  color="bg-[#fff0d1] text-[#c18a18]"
                />

                <StatCard
                  title="মোট গ্রাহক"
                  value="৯৬"
                  growth="+৫.৬%"
                  icon={Users}
                  color="bg-[#e4f0df] text-[#27733c]"
                />

                <StatCard
                  title="মোট পণ্য"
                  value="৪৫"
                  icon={Box}
                  color="bg-[#fff0d1] text-[#c18a18]"
                />
              </section>

              {/* Sales Chart and Brand Card */}

              <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">
                <div className="rounded-2xl border border-[#eee1c9] bg-[#fffdf8] p-4 shadow-sm sm:p-5">
                  <div className="mb-5 flex flex-wrap items-center justify-between gap-2">
                    <div>
                      <h3 className="font-extrabold text-[#24432e]">
                        মাসিক বিক্রয়ের চিত্র
                      </h3>

                      <p className="mt-1 text-xs text-[#95866e]">
                        বছরজুড়ে বিক্রয়ের পরিসংখ্যান
                      </p>
                    </div>

                    <span className="rounded-lg border border-[#ead9b9] px-3 py-1.5 text-xs font-semibold">
                      এই বছর
                    </span>
                  </div>

                  <div className="h-[260px] w-full">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart
                        data={salesData}
                        margin={{
                          top: 10,
                          right: 10,
                          left: -15,
                          bottom: 0,
                        }}
                      >
                        <defs>
                          <linearGradient
                            id="salesGradient"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#32834a"
                              stopOpacity={0.28}
                            />

                            <stop
                              offset="100%"
                              stopColor="#32834a"
                              stopOpacity={0.02}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          stroke="#eee7d9"
                          strokeDasharray="4 4"
                          vertical={false}
                        />

                        <XAxis
                          dataKey="month"
                          tick={{ fontSize: 11, fill: "#887b65" }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <YAxis
                          tick={{ fontSize: 11, fill: "#887b65" }}
                          axisLine={false}
                          tickLine={false}
                        />

                        <Tooltip
                          formatter={(value) => [
                            `৳ ${Number(value).toLocaleString("bn-BD")}`,
                            "বিক্রয়",
                          ]}
                        />

                        <Area
                          type="monotone"
                          dataKey="sales"
                          stroke="#17663b"
                          strokeWidth={3}
                          fill="url(#salesGradient)"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>
                </div>

                {/* Brand Card */}

                <div className="flex min-h-[300px] flex-col justify-between overflow-hidden rounded-2xl border border-[#eee1c9] bg-gradient-to-br from-[#fffdf7] to-[#f8ebd1] p-5 shadow-sm">
                  <div>
                    <span className="rounded-full bg-[#e6f0df] px-3 py-1 text-xs font-bold text-[#24653a]">
                      পিউর এনজা ন্যাচারাল ফুডস
                    </span>

                    <h3 className="mt-4 text-xl font-extrabold text-[#24432e]">
                      প্রকৃতির বিশুদ্ধতা, আপনার প্রতিদিনের খাবারে
                    </h3>

                    <p className="mt-2 text-sm leading-6 text-[#81745d]">
                      বিশুদ্ধ চাল, ঘি, তেল ও প্রাকৃতিক খাবারের বিশ্বস্ত ঠিকানা।
                    </p>
                  </div>

                  <div className="mt-5 flex items-end justify-center gap-3 text-6xl">
                    <span>🌾</span>
                    <span>🫒</span>
                    <span>🍯</span>
                  </div>
                </div>
              </section>
                            {/* Recent Orders and Best Sellers */}

              <section className="grid grid-cols-1 gap-5 xl:grid-cols-[1.7fr_1fr]">

                {/* Recent Orders */}

                <div className="overflow-hidden rounded-2xl border border-[#eee1c9] bg-[#fffdf8] shadow-sm">
                  <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#f0e7d7] p-4 sm:p-5">
                    <h3 className="font-extrabold text-[#24432e]">
                      সাম্প্রতিক অর্ডারসমূহ
                    </h3>

                    <button
                      onClick={() => handleMenuClick("অর্ডারসমূহ")}
                      className="text-sm font-bold text-[#a97920] hover:underline"
                    >
                      সব অর্ডার দেখুন →
                    </button>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full min-w-[600px] text-left text-sm">
                      <thead className="bg-[#f8efde] text-xs text-[#6d604a]">
                        <tr>
                          <th className="px-4 py-3">অর্ডার নং</th>
                          <th className="px-4 py-3">গ্রাহকের নাম</th>
                          <th className="px-4 py-3">মোট মূল্য</th>
                          <th className="px-4 py-3">অবস্থা</th>
                        </tr>
                      </thead>

                      <tbody>
                        {orders.slice(0, 5).map((order) => (
                          <tr
                            key={order._id}
                            className="border-b border-[#f2eadc] last:border-0 hover:bg-[#fffaf0]"
                          >
                            <td className="px-4 py-4 font-bold text-[#226039]">
                              {getOrderId(order)}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4">
                              {order.customerName}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4 font-bold">
                              {formatPrice(order.totalPrice)}
                            </td>

                            <td className="whitespace-nowrap px-4 py-4">
                              <StatusBadge status={order.status} />
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>

                  {orders.length === 0 && (
                    <div className="p-8 text-center text-sm text-[#887b65]">
                      এখনো কোনো অর্ডার পাওয়া যায়নি।

                      <button
                        onClick={fetchOrders}
                        className="ml-2 font-bold text-[#176239] underline"
                      >
                        Refresh করুন
                      </button>
                    </div>
                  )}
                </div>

                {/* Best Selling Products */}

                <div className="rounded-2xl border border-[#eee1c9] bg-[#fffdf8] p-4 shadow-sm sm:p-5">
                  <div className="mb-5 flex items-center justify-between">
                    <h3 className="font-extrabold text-[#24432e]">
                      সর্বাধিক বিক্রিত পণ্য
                    </h3>

                    <MoreHorizontal
                      size={20}
                      className="text-[#887b65]"
                    />
                  </div>

                  <div className="space-y-5">
                    {bestProducts.map((product) => (
                      <div
                        key={product.name}
                        className="flex items-center gap-3"
                      >
                        <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-[#f8efde] text-3xl">
                          {product.image}
                        </div>

                        <div className="min-w-0 flex-1">
                          <div className="flex flex-wrap justify-between gap-1">
                            <p className="text-sm font-bold text-[#344332]">
                              {product.name}
                            </p>

                            <span className="text-xs text-[#8a7d67]">
                              {product.sold}
                            </span>
                          </div>

                          <div className="mt-2 h-2 overflow-hidden rounded-full bg-[#f0e5d0]">
                            <div
                              className="h-full rounded-full bg-[#26733d]"
                              style={{ width: product.percent }}
                            />
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </section>

              <footer className="pb-3 text-center text-xs text-[#998b72]">
                © ২০২৬ পিউর এনজা মার্ট। সর্বস্বত্ব সংরক্ষিত।
              </footer>
            </div>

          ) : (

            /* Other Menu Placeholder */

            <div className="flex min-h-[65vh] flex-col items-center justify-center p-6 text-center">
              <div className="mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-[#e6f0df] text-[#176239]">
                <Settings size={36} />
              </div>

              <h2 className="text-2xl font-extrabold text-[#183d2a]">
                {activeMenu}
              </h2>

              <p className="mt-2 max-w-md text-sm text-[#887b65]">
                এই বিভাগটি এখনো তৈরি করা হয়নি। পরবর্তী ধাপে এই ফিচারটি চালু করা হবে।
              </p>

              <button
                onClick={() => handleMenuClick("ড্যাশবোর্ড")}
                className="mt-6 flex items-center gap-2 rounded-xl bg-[#103d29] px-6 py-3 text-sm font-bold text-white hover:bg-[#18583b]"
              >
                <ArrowLeft size={17} />
                ড্যাশবোর্ডে ফিরে যান
              </button>
            </div>
          )}
        </main>
      </div>

      {/* MOBILE BOTTOM NAVIGATION */}

      <nav className="fixed bottom-0 left-0 right-0 z-30 grid grid-cols-5 border-t border-[#eadfc9] bg-[#fffdf8] px-2 py-2 shadow-[0_-5px_20px_rgba(0,0,0,0.06)] lg:hidden">
        {[
          {
            name: "ড্যাশবোর্ড",
            icon: LayoutDashboard,
            target: "ড্যাশবোর্ড",
          },
          {
            name: "অর্ডার",
            icon: ShoppingBag,
            target: "অর্ডারসমূহ",
          },
          {
            name: "পণ্য",
            icon: Package,
            target: "পণ্য ব্যবস্থাপনা",
          },
          {
            name: "রিপোর্ট",
            icon: ChartNoAxesCombined,
            target: "বিক্রয় প্রতিবেদন",
          },
          {
            name: "আরও",
            icon: MoreHorizontal,
            target: "সেটিংস",
          },
        ].map((item) => {
          const Icon = item.icon;
          const active = activeMenu === item.target;

          return (
            <button
              key={item.name}
              onClick={() => handleMenuClick(item.target)}
              className={`flex flex-col items-center gap-1 text-[10px] font-semibold ${
                active ? "text-[#176239]" : "text-[#827761]"
              }`}
            >
              <Icon size={20} />
              {item.name}
            </button>
          );
        })}
      </nav>
    </div>
  );
}

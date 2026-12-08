
import { useEffect, useState } from "react";
import { auth } from "../firebase";
import { API_URL } from "../api";
import {
  Users,
  Search,
  RefreshCw,
  Eye,
  X,
  Phone,
  MapPin,
  ShoppingBag,
  Loader2,
} from "lucide-react";

const money = (value) =>
  `৳ ${Number(value || 0).toLocaleString("en-BD")}`;

const dateFormat = (value) =>
  value
    ? new Date(value).toLocaleDateString("en-BD", {
        day: "numeric",
        month: "short",
        year: "numeric",
      })
    : "N/A";

const statusStyle = {
  Pending: "bg-amber-100 text-amber-700",
  Confirmed: "bg-blue-100 text-blue-700",
  Processing: "bg-purple-100 text-purple-700",
  Shipped: "bg-indigo-100 text-indigo-700",
  Delivered: "bg-green-100 text-green-700",
  Cancelled: "bg-red-100 text-red-700",
};

export default function CustomerManagement() {
  const [customers, setCustomers] = useState([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [selectedCustomer, setSelectedCustomer] = useState(null);
  const [detailsLoading, setDetailsLoading] = useState(false);

  async function getToken() {
    if (!auth.currentUser) {
      throw new Error("প্রথমে Admin হিসেবে Login করুন।");
    }

    return await auth.currentUser.getIdToken();
  }

  async function loadCustomers() {
    try {
      setLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/admin/customers`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Customer load করা যায়নি।"
        );
      }

      setCustomers(data.customers || []);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  }

  async function viewCustomer(phone) {
    try {
      setDetailsLoading(true);
      setError("");

      const token = await getToken();

      const response = await fetch(
        `${API_URL}/api/admin/customers/${encodeURIComponent(phone)}`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      const data = await response.json();

      if (!response.ok || !data.success) {
        throw new Error(
          data.error || "Customer details পাওয়া যায়নি।"
        );
      }

      setSelectedCustomer(data.customer);
    } catch (err) {
      setError(err.message);
    } finally {
      setDetailsLoading(false);
    }
  }

  useEffect(() => {
    loadCustomers();
  }, []);

  const filteredCustomers = customers.filter((customer) => {
    const term = search.toLowerCase();

    return (
      (customer.name || "").toLowerCase().includes(term) ||
      (customer.phone || "").toLowerCase().includes(term) ||
      (customer.address || "").toLowerCase().includes(term)
    );
  });

  return (
    <div className="space-y-6 p-4 sm:p-6 lg:p-8">

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-2xl font-bold text-[#183d2a]">
            Customer Management
          </h2>
          <p className="mt-1 text-sm text-gray-500">
            Pure Enza Mart-এর সকল গ্রাহকের তথ্য পরিচালনা করুন।
          </p>
        </div>

        <button
          onClick={loadCustomers}
          disabled={loading}
          className="flex items-center gap-2 rounded-lg bg-[#103d29] px-4 py-3 text-sm font-semibold text-white hover:bg-[#18583b]"
        >
          <RefreshCw
            size={17}
            className={loading ? "animate-spin" : ""}
          />
          Refresh
        </button>
      </div>

      {error && (
        <div className="rounded-lg border border-red-200 bg-red-50 p-3 text-sm text-red-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
        <div className="rounded-2xl border border-[#eee1c9] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">মোট গ্রাহক</p>
              <h3 className="mt-2 text-3xl font-bold text-[#183d2a]">
                {customers.length}
              </h3>
            </div>
            <Users size={35} className="text-[#b58b37]" />
          </div>
        </div>

        <div className="rounded-2xl border border-[#eee1c9] bg-white p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-500">মোট অর্ডার</p>
              <h3 className="mt-2 text-3xl font-bold text-[#183d2a]">
                {customers.reduce(
                  (sum, customer) =>
                    sum + Number(customer.totalOrders || 0),
                  0
                )}
              </h3>
            </div>
            <ShoppingBag size={35} className="text-[#b58b37]" />
          </div>
        </div>
      </div>

      <div className="flex items-center gap-3 rounded-xl border border-[#ead9b9] bg-white px-4 py-3">
        <Search size={19} className="text-gray-400" />
        <input
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          placeholder="নাম, ফোন নম্বর অথবা ঠিকানা দিয়ে খুঁজুন..."
          className="w-full outline-none"
        />
      </div>

      <div className="overflow-hidden rounded-2xl border border-[#eee1c9] bg-white">
        <div className="border-b border-gray-100 p-5">
          <h3 className="font-bold text-[#183d2a]">
            All Customers ({filteredCustomers.length})
          </h3>
        </div>

        {loading ? (
          <div className="flex justify-center p-12">
            <Loader2 className="animate-spin text-[#176239]" size={30} />
          </div>
        ) : filteredCustomers.length === 0 ? (
          <div className="p-12 text-center text-gray-500">
            <Users size={40} className="mx-auto mb-3 text-gray-300" />
            কোনো Customer পাওয়া যায়নি।
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full min-w-[750px] text-left text-sm">
              <thead className="bg-[#f8efde] text-gray-600">
                <tr>
                  <th className="px-5 py-4">#</th>
                  <th className="px-5 py-4">Customer Name</th>
                  <th className="px-5 py-4">Phone</th>
                  <th className="px-5 py-4">Total Orders</th>
                  <th className="px-5 py-4">Total Spent</th>
                  <th className="px-5 py-4">Last Order</th>
                  <th className="px-5 py-4">Details</th>
                </tr>
              </thead>

              <tbody className="divide-y divide-gray-100">
                {filteredCustomers.map((customer, index) => (
                  <tr key={customer.phone || index}>
                    <td className="px-5 py-4">{index + 1}</td>

                    <td className="px-5 py-4 font-semibold">
                      {customer.name || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      {customer.phone || "N/A"}
                    </td>

                    <td className="px-5 py-4">
                      {customer.totalOrders || 0}
                    </td>

                    <td className="px-5 py-4 font-bold text-green-700">
                      {money(customer.totalSpent)}
                    </td>

                    <td className="px-5 py-4">
                      {dateFormat(customer.lastOrderDate)}
                    </td>

                    <td className="px-5 py-4">
                      <button
                        onClick={() => viewCustomer(customer.phone)}
                        disabled={detailsLoading}
                        className="flex items-center gap-2 rounded-lg bg-[#e7f0e2] px-3 py-2 font-semibold text-[#176239] hover:bg-[#d7e8d0]"
                      >
                        <Eye size={15} />
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {selectedCustomer && (
        <div
          className="fixed inset-0 z-[100] flex items-center justify-center bg-black/50 p-3"
          onClick={() => setSelectedCustomer(null)}
        >
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-[#fffdf8] p-5 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-5 flex items-center justify-between">
              <h3 className="text-xl font-bold text-[#183d2a]">
                Customer Details
              </h3>
              <button onClick={() => setSelectedCustomer(null)}>
                <X size={23} />
              </button>
            </div>

            <div className="space-y-3 rounded-xl border border-[#eee1c9] bg-white p-4">
              <p className="flex items-center gap-2 font-bold">
                <Users size={18} />
                {selectedCustomer.name}
              </p>
              <p className="flex items-center gap-2 text-sm">
                <Phone size={17} />
                {selectedCustomer.phone}
              </p>
              <p className="flex items-start gap-2 text-sm">
                <MapPin size={17} className="shrink-0" />
                {selectedCustomer.address}
              </p>
              <p className="text-sm">
                মোট অর্ডার: {selectedCustomer.totalOrders}
              </p>
              <p className="font-bold text-green-700">
                মোট কেনাকাটা: {money(selectedCustomer.totalSpent)}
              </p>
            </div>

            <h4 className="mb-3 mt-6 font-bold text-[#183d2a]">
              Order History
            </h4>

            <div className="space-y-3">
              {(selectedCustomer.orders || []).map((order) => (
                <div
                  key={order._id}
                  className="rounded-xl border border-[#eee1c9] bg-white p-4"
                >
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <span className="text-sm font-bold">
                      Order #{String(order._id).slice(-6).toUpperCase()}
                    </span>

                    <span className={`rounded-full px-3 py-1 text-xs font-bold ${
                      statusStyle[order.status] || "bg-gray-100 text-gray-600"
                    }`}>
                      {order.status}
                    </span>
                  </div>

                  <div className="mt-2 flex justify-between text-sm">
                    <span className="text-gray-500">
                      {dateFormat(order.createdAt)}
                    </span>
                    <span className="font-bold">
                      {money(order.totalPrice)}
                    </span>
                  </div>
                </div>
              ))}

              {(!selectedCustomer.orders ||
                selectedCustomer.orders.length === 0) && (
                <p className="text-sm text-gray-500">
                  কোনো Order History পাওয়া যায়নি।
                </p>
              )}
            </div>

            <button
              onClick={() => setSelectedCustomer(null)}
              className="mt-6 w-full rounded-xl bg-[#103d29] py-3 font-bold text-white"
            >
              Close
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

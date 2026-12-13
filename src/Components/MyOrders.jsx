import { useEffect, useState } from "react";
import { PackageCheck, Search, Check, X as XIcon } from "lucide-react";
import { API_URL } from "../api";
import { loadMyOrders, saveMyOrder } from "../myOrders";

const STEPS = [
  { key: "Confirmed", label: "অর্ডার পেয়েছি" },
  { key: "Processing", label: "প্রস্তুত হচ্ছে" },
  { key: "Shipped", label: "পথে আছে" },
  { key: "Delivered", label: "পৌঁছেছে" },
];

const LABELS = {
  Pending: "অপেক্ষমাণ",
  Confirmed: "অর্ডার পেয়েছি",
  Processing: "প্রস্তুত হচ্ছে",
  Shipped: "পথে আছে",
  Delivered: "পৌঁছে গেছে",
  Cancelled: "বাতিল",
};

const stepIndex = (status) => {
  if (status === "Pending") return 0;
  return STEPS.findIndex((step) => step.key === status);
};

const formatDate = (value) => {
  try {
    return new Date(value).toLocaleDateString("bn-BD", { day: "numeric", month: "long", year: "numeric" });
  } catch {
    return "";
  }
};

const money = (value) => `৳${Number(value || 0).toLocaleString("en-US")}`;

export default function MyOrders({ customer }) {
  const uid = customer?.user?.uid;
  const authFetch = customer?.authFetch;
  const [orders, setOrders] = useState(() => loadMyOrders());
  const [loading, setLoading] = useState(false);
  const [failed, setFailed] = useState(false);
  const [phone, setPhone] = useState("");
  const [code, setCode] = useState("");
  const [trackError, setTrackError] = useState("");
  const [tracking, setTracking] = useState(false);
  const [showTrack, setShowTrack] = useState(false);

  // খোলার সময় সার্ভার থেকে সর্বশেষ স্ট্যাটাস আনি
  useEffect(() => {
    const saved = loadMyOrders();
    if (!API_URL || saved.length === 0) return;
    let cancelled = false;
    setLoading(true);
    fetch(`${API_URL}/api/orders/status`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ ids: saved.map((order) => order.id) }),
    })
      .then((response) => response.json())
      .then((data) => {
        if (cancelled || !data.success) return;
        const fresh = new Map(data.orders.map((order) => [order.id, order]));
        const merged = saved.map((order) => ({ ...order, ...(fresh.get(order.id) || {}) }));
        merged.forEach(saveMyOrder);
        setOrders(loadMyOrders());
        setFailed(false);
      })
      .catch(() => !cancelled && setFailed(true))
      .finally(() => !cancelled && setLoading(false));
    return () => {
      cancelled = true;
    };
  }, []);

  // সাইন ইন থাকলে অ্যাকাউন্টের সব অর্ডার আনি, আর এই ফোনের পুরনো অর্ডার অ্যাকাউন্টে জুড়ি
  useEffect(() => {
    if (!uid || !authFetch || !API_URL) return;
    let cancelled = false;
    (async () => {
      try {
        const local = loadMyOrders().map((order) => order.id);
        if (local.length) {
          await authFetch("/api/customer/claim", { method: "POST", body: JSON.stringify({ ids: local }) });
        }
        const data = await authFetch("/api/customer/orders");
        if (cancelled || !data.success) return;
        data.orders.forEach(saveMyOrder);
        setOrders(loadMyOrders().sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt)));
      } catch {
        /* আগের সংরক্ষিত তালিকাই থাকে */
      }
    })();
    return () => {
      cancelled = true;
    };
  }, [uid, authFetch]);

  const handleTrack = async (event) => {
    event.preventDefault();
    setTrackError("");
    setTracking(true);
    try {
      const response = await fetch(`${API_URL}/api/orders/track`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone, code }),
      });
      const data = await response.json();
      if (data.success && data.order) {
        saveMyOrder(data.order);
        setOrders(loadMyOrders());
        setPhone("");
        setCode("");
        setShowTrack(false);
      } else {
        setTrackError("এই নম্বর ও অর্ডার নম্বরে কোনো অর্ডার পাওয়া যায়নি।");
      }
    } catch {
      setTrackError("সার্ভারের সাথে যোগ হচ্ছে না। একটু পরে আবার চেষ্টা করুন।");
    } finally {
      setTracking(false);
    }
  };

  return (
    <section className="pe-myorders">
      <style>{`
        .pe-myorders { margin-bottom: 14px; }
        .pe-myorders h3 { display: flex; align-items: center; gap: 7px; margin: 0 0 9px; color: #ffe9ad; font-size: 14px; font-weight: 800; }
        .pe-myorders-empty { margin: 0; padding: 14px; border: 1px dashed rgba(241,217,156,.3); border-radius: 14px; color: rgba(255,246,223,.7); font-size: 12px; line-height: 1.7; text-align: center; }
        .pe-order { margin-bottom: 10px; padding: 13px; border: 1px solid rgba(241,217,156,.26); border-radius: 16px; background: rgba(255,248,230,.06); }
        .pe-order-top { display: flex; align-items: center; justify-content: space-between; gap: 8px; }
        .pe-order-no { color: #fff6df; font-size: 13px; font-weight: 800; }
        .pe-order-date { margin-top: 2px; color: rgba(255,246,223,.55); font-size: 10.5px; }
        .pe-order-badge { padding: 4px 10px; border-radius: 99px; background: rgba(16,185,129,.18); color: #a7f3d0; font-size: 11px; font-weight: 800; white-space: nowrap; }
        .pe-order-badge.cancel { background: rgba(239,68,68,.18); color: #fca5a5; }
        .pe-order-badge.done { background: rgba(244,206,114,.2); color: #f4ce72; }
        .pe-steps { display: grid; grid-template-columns: repeat(4, 1fr); gap: 4px; margin: 13px 0 6px; }
        .pe-step { position: relative; text-align: center; font-size: 9.5px; font-weight: 700; color: rgba(255,246,223,.45); }
        .pe-step i { display: grid; place-items: center; width: 22px; height: 22px; margin: 0 auto 5px; border-radius: 50%; background: rgba(255,246,223,.12); color: transparent; font-style: normal; position: relative; z-index: 1; }
        .pe-step::before { content: ""; position: absolute; top: 10px; right: 50%; width: 100%; height: 2px; background: rgba(255,246,223,.14); }
        .pe-step:first-child::before { display: none; }
        .pe-step.on { color: #a7f3d0; }
        .pe-step.on i { background: #10b981; color: #fff; }
        .pe-step.on::before { background: #10b981; }
        .pe-step.now { color: #f4ce72; }
        .pe-step.now i { box-shadow: 0 0 0 4px rgba(16,185,129,.25); }
        .pe-order-items { margin-top: 8px; padding-top: 8px; border-top: 1px dashed rgba(241,217,156,.25); }
        .pe-order-items div { display: flex; justify-content: space-between; gap: 10px; padding: 2px 0; color: rgba(255,246,223,.78); font-size: 11.5px; font-weight: 600; }
        .pe-order-total { color: #f4ce72 !important; font-size: 13px !important; font-weight: 800 !important; }
        .pe-myorders-note { margin: 0 0 8px; color: rgba(255,246,223,.55); font-size: 10.5px; }
        .pe-track-toggle { display: flex; align-items: center; justify-content: center; gap: 6px; width: 100%; min-height: 40px; border: 1px solid rgba(241,217,156,.35); border-radius: 12px; background: transparent; color: #ffe9ad; font-size: 12px; font-weight: 700; cursor: pointer; }
        .pe-track-form { display: grid; gap: 8px; margin-top: 9px; }
        .pe-track-form input { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid rgba(241,217,156,.28); border-radius: 12px; background: rgba(3,20,13,.42); color: #fff6df; font: inherit; font-size: 13px; outline: none; }
        .pe-track-form button { min-height: 42px; border: 1px solid #f1d99c; border-radius: 12px; background: linear-gradient(110deg,#d4aa5a,#f1d99c,#d4aa5a); color: #3f2c0d; font-size: 13px; font-weight: 800; cursor: pointer; }
        .pe-track-form button:disabled { opacity: .6; }
        .pe-track-err { margin: 0; color: #fca5a5; font-size: 11.5px; font-weight: 700; }
      `}</style>

      <h3><PackageCheck size={16} /> আমার অর্ডার</h3>

      {loading && orders.length > 0 && <p className="pe-myorders-note">সর্বশেষ অবস্থা আনা হচ্ছে…</p>}
      {failed && <p className="pe-myorders-note">এখন সর্বশেষ অবস্থা আনা যাচ্ছে না — আগের তথ্য দেখানো হচ্ছে।</p>}

      {orders.length === 0 ? (
        <p className="pe-myorders-empty">
          এই ফোনে এখনো কোনো অর্ডার নেই। অর্ডার করলে এখানেই দেখতে পাবেন কী অবস্থায় আছে।
          অন্য ফোনে অর্ডার করে থাকলে নিচে নম্বর দিয়ে খুঁজুন।
        </p>
      ) : (
        orders.map((order) => {
          const cancelled = order.status === "Cancelled";
          const current = stepIndex(order.status);
          return (
            <div className="pe-order" key={order.id}>
              <div className="pe-order-top">
                <div>
                  <div className="pe-order-no">অর্ডার #{order.code}</div>
                  <div className="pe-order-date">{formatDate(order.createdAt)}</div>
                </div>
                <span className={`pe-order-badge${cancelled ? " cancel" : current === 3 ? " done" : ""}`}>
                  {LABELS[order.status] || "অর্ডার পেয়েছি"}
                </span>
              </div>

              {cancelled ? (
                <p className="pe-myorders-note" style={{ marginTop: 10 }}>
                  <XIcon size={12} style={{ verticalAlign: "-2px" }} /> এই অর্ডারটি বাতিল হয়েছে। প্রশ্ন থাকলে আমাদের জানান।
                </p>
              ) : (
                <div className="pe-steps">
                  {STEPS.map((step, index) => (
                    <div key={step.key} className={`pe-step${index <= current ? " on" : ""}${index === current ? " now" : ""}`}>
                      <i><Check size={13} /></i>
                      {step.label}
                    </div>
                  ))}
                </div>
              )}

              <div className="pe-order-items">
                {(order.items || []).map((item, index) => (
                  <div key={index}>
                    <span>{item.name} × {item.quantity}</span>
                    <span>{money(Number(item.price) * Number(item.quantity))}</span>
                  </div>
                ))}
                <div className="pe-order-total">
                  <span>মোট (ডেলিভারি সহ)</span>
                  <span>{money(order.totalPrice)}</span>
                </div>
              </div>
            </div>
          );
        })
      )}

      <button type="button" className="pe-track-toggle" onClick={() => setShowTrack((v) => !v)}>
        <Search size={14} /> অর্ডার নম্বর দিয়ে খুঁজুন
      </button>

      {showTrack && (
        <form className="pe-track-form" onSubmit={handleTrack}>
          <input type="tel" required value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="অর্ডারের মোবাইল নম্বর (017XXXXXXXX)" />
          <input type="text" required maxLength={7} value={code} onChange={(e) => setCode(e.target.value)} placeholder="অর্ডার নম্বর (যেমন: 44EE55)" />
          {trackError && <p role="alert" className="pe-track-err">{trackError}</p>}
          <button type="submit" disabled={tracking}>{tracking ? "খোঁজা হচ্ছে…" : "অর্ডার দেখুন"}</button>
        </form>
      )}
    </section>
  );
}

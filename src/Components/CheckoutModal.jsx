import { useEffect, useState } from "react";
import {
  CheckCircle,
  X,
  ShoppingBag,
  ShieldCheck,
  MessageCircle,
  Truck,
} from "lucide-react";
import { API_URL } from "../api";
import { saveMyOrder } from "../myOrders";

const WHATSAPP_NUMBER = "8801711773290";

export default function CheckoutModal({
  isOpen,
  onClose,
  cartItems = [],
  totalPrice = 0,
  onOrderPlaced,
  customer,
  onOpenAccount,
}) {
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [loading, setLoading] = useState(false);
  const [placed, setPlaced] = useState(null);
  const [errorMsg, setErrorMsg] = useState("");

  const delivery = cartItems.length > 0 ? 60 : 0;
  const grandTotal = Number(totalPrice || 0) + delivery;

  // সাইন ইন করা থাকলে সেভ করা নাম, ফোন ও ঠিকানা নিজে থেকে বসে
  const profile = customer?.profile;
  useEffect(() => {
    if (!isOpen || !profile) return;
    setName((value) => value || profile.name || "");
    setPhone((value) => value || profile.phone || "");
    setAddress((value) => value || profile.address || "");
  }, [isOpen, profile]);

  if (!isOpen) return null;

  const buildOrderMessage = () => {
    const lines = cartItems
      .map(
        (item) =>
          `• ${item.name} × ${item.quantity} — ৳${(
            Number(item.price || 0) * Number(item.quantity || 1)
          ).toLocaleString("en-US")}`
      )
      .join("\n");

    return [
      "আসসালামু আলাইকুম, আমি অর্ডার করতে চাই:",
      "",
      `নাম: ${name}`,
      `মোবাইল: ${phone}`,
      `ঠিকানা: ${address}`,
      "",
      lines,
      "",
      `ডেলিভারি চার্জ: ৳${delivery}`,
      `সর্বমোট: ৳${grandTotal.toLocaleString("en-US")}`,
    ].join("\n");
  };

  const snapshot = (extra = {}) => ({
    name: name.trim(),
    items: cartItems.map((item) => ({
      id: item.id,
      name: item.name,
      quantity: item.quantity,
      price: Number(item.price || 0),
    })),
    productsTotal: Number(totalPrice || 0),
    delivery,
    grandTotal,
    ...extra,
  });

  const resetForm = () => {
    setName("");
    setPhone("");
    setAddress("");
  };

  const finishAndClose = () => {
    setPlaced(null);
    onClose?.();
  };

  const openWhatsAppOrder = () => {
    const url = `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
      buildOrderMessage()
    )}`;
    window.open(url, "_blank", "noopener,noreferrer");
    setPlaced(snapshot({ via: "whatsapp" }));
    resetForm();
    onOrderPlaced?.();
  };

  const handleConfirmOrder = async (e) => {
    e.preventDefault();
    setErrorMsg("");

    if (cartItems.length === 0) {
      setErrorMsg("ব্যাগ খালি। আগে পণ্য যোগ করুন।");
      return;
    }

    if (!/^(\+?88)?01[3-9]\d{8}$/.test(phone.replace(/[\s-]/g, ""))) {
      setErrorMsg("সঠিক মোবাইল নম্বর দিন (ইংরেজি সংখ্যায়, যেমন 017XXXXXXXX)।");
      return;
    }

    // Static hosting-এ আলাদা backend না থাকলে অর্ডারটি সরাসরি WhatsApp-এ যায়।
    if (!API_URL) {
      openWhatsAppOrder();
      return;
    }

    setLoading(true);

    try {
      // সাইন ইন থাকলে অর্ডারটি অ্যাকাউন্টের সাথে জুড়ে যায়
      const token = customer?.user ? await customer.getToken().catch(() => null) : null;
      const response = await fetch(`${API_URL}/api/orders/confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          ...(token ? { Authorization: `Bearer ${token}` } : {}),
        },
        body: JSON.stringify({
          customerName: name,
          phone,
          address,
          cartItems,
          totalPrice: grandTotal,
        }),
      });

      const data = await response.json();

      if (data.success) {
        const shot = snapshot({ via: "site", orderId: String(data.orderId || "").slice(-6).toUpperCase() });
        setPlaced(shot);
        if (data.orderId) {
          // এই ফোনে "আমার অর্ডার"-এ দেখানোর জন্য সংরক্ষণ
          saveMyOrder({
            id: String(data.orderId),
            code: shot.orderId,
            status: "Confirmed",
            createdAt: new Date().toISOString(),
            totalPrice: shot.grandTotal,
            items: shot.items.map(({ name, quantity, price }) => ({ name, quantity, price })),
          });
        }
        if (customer?.user && !customer.profile?.address) {
          // প্রথম অর্ডারের তথ্য প্রোফাইলে সেভ — পরেরবার নিজে থেকে বসবে
          customer
            .authFetch("/api/customer/me", { method: "PUT", body: JSON.stringify({ name, phone, address }) })
            .then((d) => d.success && customer.setProfile(d.customer))
            .catch(() => {});
        }
        resetForm();
        onOrderPlaced?.();
      } else {
        setErrorMsg(response.status === 409 && data.error ? data.error : "অর্ডার সম্পন্ন হয়নি। আবার চেষ্টা করুন।");
      }
    } catch {
      // সার্ভারে সংযোগ না হলে WhatsApp-এ অর্ডার পাঠিয়ে দেওয়া হয়।
      openWhatsAppOrder();
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="pe-checkout-backdrop" onClick={placed ? finishAndClose : onClose}>
      <style>{`
        .pe-checkout-backdrop {
          position: fixed;
          inset: 0;
          z-index: 120;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
          background: rgba(3, 20, 13, .78);
          backdrop-filter: blur(9px);
          animation: peCheckoutFade .25s ease both;
        }

        .pe-checkout-card {
          position: relative;
          width: 100%;
          max-width: 520px;
          max-height: 92vh;
          overflow-y: auto;
          border: 1px solid #c9a04e;
          border-radius: 26px;
          background:
            radial-gradient(circle at 90% 5%, rgba(201, 160, 78, .18), transparent 35%),
            linear-gradient(155deg, #0d3826 0%, #092b1c 60%, #061e14 100%);
          box-shadow: 0 36px 90px -18px rgba(0, 0, 0, .85);
          animation: peCheckoutPop .38s cubic-bezier(.22, 1, .36, 1) both;
          scrollbar-width: thin;
          scrollbar-color: #b58b3b #0b2c1e;
        }

        .pe-checkout-card::-webkit-scrollbar { width: 6px; }
        .pe-checkout-card::-webkit-scrollbar-thumb { background: #b58b3b; border-radius: 99px; }

        .pe-checkout-topline {
          height: 6px;
          background: linear-gradient(90deg, #8a6420, #f1d99c, #c9a04e, #8a6420);
        }

        .pe-checkout-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 22px 22px 14px;
        }

        .pe-checkout-title {
          display: flex;
          align-items: center;
          gap: 11px;
        }

        .pe-checkout-icon {
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(241, 217, 156, .45);
          border-radius: 14px;
          background: rgba(241, 217, 156, .12);
          color: #ffe9ad;
        }

        .pe-checkout-title h2 {
          margin: 0;
          color: #fff6df;
          font-size: 21px;
          font-weight: 800;
        }

        .pe-checkout-title p {
          margin: 4px 0 0;
          color: rgba(255, 246, 223, .62);
          font-size: 11.5px;
          font-weight: 500;
        }

        .pe-checkout-close {
          width: 38px;
          height: 38px;
          display: grid;
          place-items: center;
          flex-shrink: 0;
          border: 1px solid rgba(241, 217, 156, .35);
          border-radius: 50%;
          background: rgba(3, 20, 13, .5);
          color: #ffe9ad;
          cursor: pointer;
          transition: .2s;
        }

        .pe-checkout-close:hover { background: #b51e16; border-color: #ffb4ac; }

        .pe-checkout-body { padding: 0 22px 24px; }

        .pe-checkout-summary {
          padding: 14px 15px;
          margin-bottom: 16px;
          border: 1px solid rgba(241, 217, 156, .24);
          border-radius: 16px;
          background: rgba(255, 248, 230, .055);
        }

        .pe-checkout-summary h3 {
          display: flex;
          align-items: center;
          gap: 6px;
          margin: 0 0 9px;
          color: #ffe9ad;
          font-size: 12px;
          font-weight: 800;
        }

        .pe-checkout-items {
          display: grid;
          gap: 7px;
          max-height: 132px;
          overflow-y: auto;
          padding-right: 4px;
        }

        .pe-checkout-item {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 10px;
          color: rgba(255, 246, 223, .76);
          font-size: 11.5px;
          font-weight: 600;
        }

        .pe-checkout-item span:first-child {
          min-width: 0;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .pe-checkout-item strong { color: #f4ce72; flex-shrink: 0; }

        .pe-checkout-totals {
          display: grid;
          gap: 5px;
          margin-top: 10px;
          padding-top: 9px;
          border-top: 1px dashed rgba(241, 217, 156, .3);
          color: rgba(255, 246, 223, .7);
          font-size: 11.5px;
        }

        .pe-checkout-totals div {
          display: flex;
          justify-content: space-between;
          gap: 10px;
        }

        .pe-checkout-totals .total {
          color: #fff6df;
          font-size: 14px;
          font-weight: 800;
        }

        .pe-checkout-totals .total strong { color: #f4ce72; }

        .pe-checkout-form { display: grid; gap: 11px; }

        .pe-checkout-form label {
          display: block;
          margin-bottom: 5px;
          color: #ffe9ad;
          font-size: 11.5px;
          font-weight: 700;
        }

        .pe-checkout-form input,
        .pe-checkout-form textarea {
          width: 100%;
          box-sizing: border-box;
          padding: 11px 13px;
          border: 1px solid rgba(241, 217, 156, .28);
          border-radius: 12px;
          background: rgba(3, 20, 13, .42);
          color: #fff6df;
          font: inherit;
          font-size: 13px;
          outline: none;
          transition: .2s;
        }

        .pe-checkout-form input::placeholder,
        .pe-checkout-form textarea::placeholder {
          color: rgba(255, 246, 223, .35);
        }

        .pe-checkout-form input:focus,
        .pe-checkout-form textarea:focus {
          border-color: #d7ac39;
          box-shadow: 0 0 0 3px rgba(215, 172, 57, .12);
        }

        .pe-checkout-error {
          margin: 0;
          color: #fca5a5;
          font-size: 11.5px;
          font-weight: 700;
        }

        .pe-checkout-confirm {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          width: 100%;
          min-height: 48px;
          margin-top: 3px;
          border: 1px solid #f1d99c;
          border-radius: 14px;
          background: linear-gradient(110deg, #d4aa5a, #f1d99c, #d4aa5a);
          color: #3f2c0d;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: .25s ease;
        }

        .pe-checkout-confirm:hover {
          background: linear-gradient(110deg, #f1d99c, #ffe9ad, #f1d99c);
          transform: translateY(-2px);
        }

        .pe-checkout-confirm:disabled { opacity: .6; cursor: wait; transform: none; }

        .pe-checkout-note {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          margin: 9px 0 0;
          color: rgba(255, 246, 223, .58);
          font-size: 10.5px;
          font-weight: 600;
        }

        .pe-checkout-success {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 9px;
          padding: 30px 18px;
          text-align: center;
        }

        .pe-checkout-success-icon {
          width: 64px;
          height: 64px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(110, 231, 183, .4);
          border-radius: 50%;
          background: rgba(16, 185, 129, .14);
          color: #a7f3d0;
        }

        .pe-checkout-success p {
          margin: 0;
          color: #fff6df;
          font-size: 13px;
          font-weight: 700;
          line-height: 1.7;
        }

        .pe-checkout-success small {
          display: flex;
          align-items: center;
          gap: 5px;
          color: rgba(255, 246, 223, .58);
          font-size: 11px;
        }

        .pe-checkout-thanks { margin: 0; color: #a7f3d0; font-size: 18px; font-weight: 800; line-height: 1.5; }
        .pe-checkout-receipt { width: 100%; margin-top: 6px; padding: 10px 14px; border: 1px solid rgba(241, 217, 156, .24); border-radius: 14px; background: rgba(255, 248, 230, .055); text-align: left; }
        .pe-checkout-receipt div { display: flex; justify-content: space-between; gap: 10px; padding: 6px 0; color: rgba(255, 246, 223, .8); font-size: 12px; font-weight: 600; border-bottom: 1px solid rgba(241, 217, 156, .12); }
        .pe-checkout-receipt .grand { border-bottom: 0; color: #f4ce72; font-size: 15px; font-weight: 800; }
        .pe-checkout-wa { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 46px; margin-top: 8px; border-radius: 12px; background: #25d366; color: #fff; font-size: 14px; font-weight: 800; text-decoration: none; }
        .pe-checkout-again { width: 100%; min-height: 40px; border: 1px solid rgba(241, 217, 156, .35); border-radius: 12px; background: transparent; color: #ffe9ad; font-size: 13px; font-weight: 700; cursor: pointer; }

        .pe-checkout-signin { padding: 10px 12px; border: 1px dashed rgba(241,217,156,.45); border-radius: 12px; background: rgba(241,217,156,.08); color: #ffe9ad; font-size: 11.5px; font-weight: 700; line-height: 1.5; cursor: pointer; text-align: left; }

        @keyframes peCheckoutFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes peCheckoutPop { from { opacity: 0; transform: scale(.94) translateY(16px); } to { opacity: 1; transform: none; } }

        @media (max-width: 480px) {
          .pe-checkout-backdrop { padding: 8px; }
          .pe-checkout-card { border-radius: 20px; max-height: 94vh; }
          .pe-checkout-head { padding: 18px 16px 12px; }
          .pe-checkout-body { padding: 0 16px 18px; }
          .pe-checkout-title h2 { font-size: 18px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pe-checkout-backdrop, .pe-checkout-card { animation: none; }
        }
      `}</style>

      <div
        className="pe-checkout-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="অর্ডার কনফার্ম করুন"
      >
        <div className="pe-checkout-topline" />

        <div className="pe-checkout-head">
          <div className="pe-checkout-title">
            <div className="pe-checkout-icon">
              <ShoppingBag size={21} />
            </div>
            <div>
              <h2>অর্ডার কনফার্ম করুন</h2>
              <p>আপনার ঠিকানা ও মোবাইল নম্বর দিন</p>
            </div>
          </div>

          <button
            type="button"
            onClick={placed ? finishAndClose : onClose}
            aria-label="বন্ধ করুন"
            className="pe-checkout-close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="pe-checkout-body">
          {placed ? (
            <div className="pe-checkout-success">
              <div className="pe-checkout-success-icon">
                <CheckCircle size={32} />
              </div>
              <h3 className="pe-checkout-thanks">
                ধন্যবাদ {placed.name}, অর্ডার পেয়েছি
              </h3>
              <p>
                {placed.via === "whatsapp"
                  ? "WhatsApp-এ মেসেজটি Send করলে অর্ডার নিশ্চিত হবে।"
                  : "আমাদের লোক কিছুক্ষণের মধ্যে ফোন করে কনফার্ম করবে।"}
              </p>
              {placed.orderId ? (
                <small>অর্ডার নম্বর: #{placed.orderId} — "আমার অ্যাকাউন্ট"-এ অবস্থা দেখতে পাবেন</small>
              ) : null}

              <div className="pe-checkout-receipt">
                {placed.items.map((item) => (
                  <div key={item.id}>
                    <span>{item.name} × {item.quantity}</span>
                    <span>৳{(item.price * item.quantity).toLocaleString("en-US")}</span>
                  </div>
                ))}
                <div>
                  <span>ডেলিভারি</span>
                  <span>৳{placed.delivery}</span>
                </div>
                <div className="grand">
                  <span>মোট</span>
                  <span>৳{placed.grandTotal.toLocaleString("en-US")}</span>
                </div>
              </div>

              <a
                className="pe-checkout-wa"
                href={`https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(
                  `আসসালামু আলাইকুম, আমি ${placed.name}। আমার অর্ডার${
                    placed.orderId ? ` (#${placed.orderId})` : ""
                  } নিয়ে কথা বলতে চাই।`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
              >
                <MessageCircle size={17} /> WhatsApp-এ যোগাযোগ করুন
              </a>
              <button type="button" className="pe-checkout-again" onClick={finishAndClose}>
                আরও কেনাকাটা করুন
              </button>
            </div>
          ) : (
            <>
              <div className="pe-checkout-summary">
                <h3>
                  <ShoppingBag size={13} /> অর্ডার সারাংশ
                </h3>

                <div className="pe-checkout-items">
                  {cartItems.map((item) => (
                    <div className="pe-checkout-item" key={item.id}>
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <strong>
                        ৳
                        {(
                          Number(item.price || 0) * Number(item.quantity || 1)
                        ).toLocaleString("en-US")}
                      </strong>
                    </div>
                  ))}
                </div>

                <div className="pe-checkout-totals">
                  <div>
                    <span>পণ্যের মূল্য</span>
                    <span>৳{Number(totalPrice || 0).toLocaleString("en-US")}</span>
                  </div>
                  <div>
                    <span>ডেলিভারি চার্জ</span>
                    <span>৳{delivery}</span>
                  </div>
                  <div className="total">
                    <span>সর্বমোট</span>
                    <strong>৳{grandTotal.toLocaleString("en-US")}</strong>
                  </div>
                </div>
              </div>

              <form className="pe-checkout-form" onSubmit={handleConfirmOrder}>
                {customer && !customer.user && (
                  <button type="button" className="pe-checkout-signin" onClick={onOpenAccount}>
                    Google দিয়ে সাইন ইন করুন — ঠিকানা সেভ থাকবে ও অর্ডার ট্র্যাক করা যাবে
                  </button>
                )}
                <div>
                  <label>আপনার নাম</label>
                  <input
                    type="text"
                    required
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="যেমন: আব্দুর রহিম"
                  />
                </div>

                <div>
                  <label>মোবাইল নম্বর</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="যেমন: 017XXXXXXXX"
                  />
                </div>

                <div>
                  <label>পূর্ণ ঠিকানা (বাসা, রোড, এলাকা)</label>
                  <textarea
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="যেমন: বাসা ১২, রোড ৫, বসুন্ধরা, ঢাকা"
                    rows={2}
                  />
                </div>

                {errorMsg && (
                  <p role="alert" className="pe-checkout-error">
                    {errorMsg}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="pe-checkout-confirm"
                >
                  <CheckCircle size={17} />
                  {loading ? "অর্ডার প্রসেসিং হচ্ছে..." : "কনফার্ম অর্ডার করুন"}
                </button>

                <p className="pe-checkout-note">
                  <ShieldCheck size={13} /> ক্যাশ অন ডেলিভারি সুবিধা
                  <span>•</span>
                  <Truck size={13} /> ঢাকায় ৬০৳ ডেলিভারি
                </p>
              </form>
            </>
          )}
        </div>
      </div>
    </div>
  );
}

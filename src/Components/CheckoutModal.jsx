import { useEffect, useState } from "react";
import {
  CheckCircle,
  X,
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
        .pe-checkout-backdrop { position: fixed; inset: 0; z-index: 120; display: flex; align-items: center; justify-content: center; padding: 14px; background: rgba(10,25,18,.55); animation: peCheckoutFade .2s ease both; }
        .pe-checkout-card { position: relative; width: 100%; max-width: 480px; max-height: 94vh; overflow-y: auto; border-radius: 22px; background: linear-gradient(165deg,#FFFDF5 0%,#FBF0D0 100%); border: 1px solid #E4D0A0; color: #14261e; box-shadow: 0 30px 80px -20px rgba(0,0,0,.45); animation: peCheckoutPop .3s cubic-bezier(.22,1,.36,1) both; }
        .pe-checkout-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 20px 10px; }
        .pe-checkout-head h2 { margin: 0; color: #103d29; font-size: 20px; font-weight: 800; }
        .pe-checkout-head p { margin: 3px 0 0; color: #6b7a70; font-size: 12px; }
        .pe-checkout-close { width: 38px; height: 38px; display: grid; place-items: center; flex-shrink: 0; border: 0; border-radius: 50%; background: #F3E4B8; color: #103d29; cursor: pointer; }
        .pe-checkout-close:hover { background: #EBD79F; }
        .pe-checkout-body { padding: 0 20px 22px; }

        .pe-checkout-signin { width: 100%; margin-bottom: 12px; padding: 12px 14px; border: 1px solid #E4D0A0; border-radius: 12px; background: #FBF1D8; color: #103d29; font: inherit; font-size: 13px; font-weight: 700; line-height: 1.5; cursor: pointer; text-align: left; }
        .pe-checkout-signin:hover { background: #F3E4B8; }
        .pe-checkout-signin b { text-decoration: underline; }

        .pe-checkout-form { display: grid; gap: 12px; }
        .pe-checkout-form label { display: block; margin-bottom: 5px; color: #3d4d43; font-size: 13px; font-weight: 700; }
        .pe-checkout-form input, .pe-checkout-form textarea { width: 100%; box-sizing: border-box; padding: 12px 13px; border: 1px solid #E4D0A0; border-radius: 12px; background: #FFFBF0; color: #14261e; font: inherit; font-size: 15px; outline: none; resize: none; }
        .pe-checkout-form input::placeholder, .pe-checkout-form textarea::placeholder { color: #9aa59d; }
        .pe-checkout-form input:focus, .pe-checkout-form textarea:focus { border-color: #103d29; box-shadow: 0 0 0 3px rgba(16,61,41,.12); }
        .pe-checkout-error { margin: 0; padding: 10px 12px; border-radius: 10px; background: #fde8e6; color: #b42318; font-size: 13px; font-weight: 700; line-height: 1.6; }

        .pe-checkout-summary { margin-top: 4px; padding: 12px 14px; border-radius: 14px; background: #FBF1D8; }
        .pe-checkout-items { display: grid; gap: 6px; max-height: 130px; overflow-y: auto; margin-bottom: 8px; padding-bottom: 8px; border-bottom: 1px dashed #E4D0A0; }
        .pe-checkout-item { display: flex; justify-content: space-between; gap: 10px; color: #3d4d43; font-size: 13px; font-weight: 600; }
        .pe-checkout-item strong { flex-shrink: 0; color: #14261e; }
        .pe-checkout-totals div { display: flex; justify-content: space-between; padding: 2px 0; color: #5b6b61; font-size: 13px; font-weight: 600; }
        .pe-checkout-totals .total { margin-top: 4px; padding-top: 6px; border-top: 1px solid #E4D0A0; color: #103d29; font-size: 17px; font-weight: 800; }

        .pe-checkout-confirm { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 52px; border: 0; border-radius: 14px; background: #103d29; color: #fff; font: inherit; font-size: 16px; font-weight: 800; cursor: pointer; transition: background .2s; }
        .pe-checkout-confirm:hover { background: #0b2c1e; }
        .pe-checkout-confirm:disabled { opacity: .6; cursor: wait; }
        .pe-checkout-note { display: flex; align-items: center; justify-content: center; flex-wrap: wrap; gap: 5px 8px; margin: 2px 0 0; color: #6b7a70; font-size: 12px; font-weight: 600; }

        .pe-checkout-success { display: flex; flex-direction: column; align-items: center; gap: 9px; padding: 22px 4px 4px; text-align: center; }
        .pe-checkout-success-icon { width: 64px; height: 64px; display: grid; place-items: center; border-radius: 50%; background: #e3f4ea; color: #0f6b3f; }
        .pe-checkout-success p { margin: 0; color: #3d4d43; font-size: 14px; font-weight: 600; line-height: 1.7; }
        .pe-checkout-success small { color: #6b7a70; font-size: 12px; }
        .pe-checkout-thanks { margin: 0; color: #103d29; font-size: 19px; font-weight: 800; line-height: 1.5; }
        .pe-checkout-receipt { width: 100%; margin-top: 6px; padding: 8px 14px; border-radius: 14px; background: #FBF1D8; text-align: left; }
        .pe-checkout-receipt div { display: flex; justify-content: space-between; gap: 10px; padding: 7px 0; color: #3d4d43; font-size: 13px; font-weight: 600; border-bottom: 1px solid #E4D0A0; }
        .pe-checkout-receipt .grand { border-bottom: 0; color: #103d29; font-size: 16px; font-weight: 800; }
        .pe-checkout-wa { display: flex; align-items: center; justify-content: center; gap: 8px; width: 100%; min-height: 48px; margin-top: 8px; border-radius: 12px; background: #25d366; color: #fff; font-size: 14px; font-weight: 800; text-decoration: none; }
        .pe-checkout-again { width: 100%; min-height: 44px; border: 1px solid #E4D0A0; border-radius: 12px; background: #FFFBF0; color: #103d29; font: inherit; font-size: 14px; font-weight: 700; cursor: pointer; }

        @keyframes peCheckoutFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes peCheckoutPop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @media (max-width: 480px) {
          .pe-checkout-backdrop { padding: 0; align-items: flex-end; }
          .pe-checkout-card { max-width: none; border-radius: 22px 22px 0 0; }
        }
        @media (prefers-reduced-motion: reduce) { .pe-checkout-backdrop, .pe-checkout-card { animation: none; } }
      `}</style>

      <div
        className="pe-checkout-card"
        onClick={(e) => e.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="অর্ডার কনফার্ম করুন"
      >
        <div className="pe-checkout-head">
          <div>
            <h2>অর্ডার করুন</h2>
            <p>নাম, মোবাইল নম্বর আর ঠিকানা দিলেই হবে</p>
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
              <form className="pe-checkout-form" onSubmit={handleConfirmOrder}>
                {customer && !customer.user && (
                  <button type="button" className="pe-checkout-signin" onClick={onOpenAccount}>
                    লগইন করলে ঠিকানা সেভ থাকে। <b>ফোন নম্বর বা Google দিয়ে লগইন</b> (ঐচ্ছিক)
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

                <div className="pe-checkout-summary">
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
                  <ShieldCheck size={13} /> ক্যাশ অন ডেলিভারি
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

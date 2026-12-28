import { X, MessageCircle, PhoneCall } from "lucide-react";
import MyOrders from "./MyOrders";
import CustomerAccount from "./CustomerAccount";

const WHATSAPP_NUMBER = "8801711773290";
const SUPPORT_PHONE = "+8801711773290";
const SUPPORT_EMAIL = "info.pureenza@gmail.com";

export default function AccountModal({ isOpen, onClose, customer }) {
  if (!isOpen) return null;

  return (
    <div className="pe-account-backdrop" onClick={onClose}>
      <style>{`
        .pe-account-backdrop {
          position: fixed;
          inset: 0;
          z-index: 120;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
          background: rgba(10, 25, 18, .55);
          animation: peAccFade .2s ease both;
        }
        .pe-account-card {
          position: relative;
          width: 100%;
          max-width: 440px;
          max-height: 92vh;
          overflow-y: auto;
          border-radius: 22px;
          background: linear-gradient(165deg,#FFFDF5 0%,#FBF0D0 100%); border: 1px solid #E4D0A0;
          box-shadow: 0 30px 80px -20px rgba(0, 0, 0, .45);
          animation: peAccPop .3s cubic-bezier(.22, 1, .36, 1) both;
        }
        .pe-account-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 20px 12px; }
        .pe-account-head h2 { margin: 0; color: #103d29; font-size: 20px; font-weight: 800; }
        .pe-account-head p { margin: 3px 0 0; color: #6b7a70; font-size: 12px; }
        .pe-account-close { width: 38px; height: 38px; display: grid; place-items: center; flex-shrink: 0; border: 0; border-radius: 50%; background: #F3E4B8; color: #103d29; cursor: pointer; }
        .pe-account-close:hover { background: #EBD79F; }
        .pe-account-body { padding: 0 20px 22px; }
        .pe-account-help { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; margin-top: 14px; }
        .pe-account-help a { display: flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; border: 1px solid #E4D0A0; border-radius: 12px; color: #103d29; font-size: 13px; font-weight: 800; text-decoration: none; }
        .pe-account-help a:hover { background: #F6E9C4; }
        .pe-account-foot { margin-top: 12px; color: #6b7a70; font-size: 11.5px; text-align: center; line-height: 1.7; }
        @keyframes peAccFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes peAccPop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }
        @media (max-width: 480px) {
          .pe-account-backdrop { padding: 0; align-items: flex-end; }
          .pe-account-card { max-width: none; border-radius: 22px 22px 0 0; max-height: 94vh; }
        }
        @media (prefers-reduced-motion: reduce) {
          .pe-account-backdrop, .pe-account-card { animation: none; }
        }
      `}</style>

      <div
        className="pe-account-card"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="আমার অ্যাকাউন্ট"
      >
        <div className="pe-account-head">
          <div>
            <h2>{customer?.user ? "আমার অ্যাকাউন্ট" : "লগইন করুন"}</h2>
            <p>{customer?.user ? "অর্ডার ও ঠিকানা এক জায়গায়" : "অ্যাকাউন্ট ছাড়াও অর্ডার করা যায়"}</p>
          </div>
          <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="pe-account-close">
            <X size={19} />
          </button>
        </div>

        <div className="pe-account-body">
          <CustomerAccount customer={customer} />
          <MyOrders customer={customer} />

          <div className="pe-account-help">
            <a href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer">
              <MessageCircle size={16} /> WhatsApp
            </a>
            <a href={`tel:${SUPPORT_PHONE}`}>
              <PhoneCall size={16} /> কল করুন
            </a>
          </div>
          <p className="pe-account-foot">সহায়তা: সকাল ৯টা – রাত ৯টা · {SUPPORT_EMAIL}</p>
        </div>
      </div>
    </div>
  );
}

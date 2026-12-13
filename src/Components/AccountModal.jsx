import {
  UserRound,
  X,
  MessageCircle,
  PhoneCall,
  Mail,
  MapPin,
  ShieldCheck,
  PackageCheck,
  Leaf,
} from "lucide-react";
import MyOrders from "./MyOrders";
import CustomerAccount from "./CustomerAccount";

const WHATSAPP_NUMBER = "8801711773290";
const SUPPORT_PHONE = "+8801711773290";
const SUPPORT_EMAIL = "info.pureenza@gmail.com";
const SUPPORT_ADDRESS = "বসুন্ধরা, ঢাকা, বাংলাদেশ";

export default function AccountModal({ isOpen, onClose, customer }) {
  if (!isOpen) return null;

  const openWhatsApp = (message) => {
    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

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
          background: rgba(3, 20, 13, .78);
          backdrop-filter: blur(9px);
          animation: peAccFade .25s ease both;
        }

        .pe-account-card {
          position: relative;
          width: 100%;
          max-width: 440px;
          max-height: 90vh;
          overflow-y: auto;
          border: 1px solid #c9a04e;
          border-radius: 26px;
          background:
            radial-gradient(circle at 90% 5%, rgba(201, 160, 78, .2), transparent 36%),
            radial-gradient(circle at 8% 96%, rgba(28, 104, 68, .35), transparent 42%),
            linear-gradient(155deg, #0d3826 0%, #092b1c 60%, #061e14 100%);
          box-shadow: 0 36px 90px -18px rgba(0, 0, 0, .85);
          animation: peAccPop .38s cubic-bezier(.22, 1, .36, 1) both;
          scrollbar-width: thin;
          scrollbar-color: #b58b3b #0b2c1e;
        }

        .pe-account-card::-webkit-scrollbar { width: 6px; }
        .pe-account-card::-webkit-scrollbar-thumb { background: #b58b3b; border-radius: 99px; }

        .pe-account-topline {
          height: 6px;
          background: linear-gradient(90deg, #8a6420, #f1d99c, #c9a04e, #8a6420);
        }

        .pe-account-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 22px 22px 14px;
        }

        .pe-account-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pe-account-icon {
          width: 50px;
          height: 50px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(241, 217, 156, .45);
          border-radius: 50%;
          background: rgba(241, 217, 156, .12);
          color: #ffe9ad;
        }

        .pe-account-title h2 {
          margin: 0;
          color: #fff6df;
          font-size: 21px;
          font-weight: 800;
        }

        .pe-account-title p {
          margin: 4px 0 0;
          color: rgba(255, 246, 223, .62);
          font-size: 11.5px;
          font-weight: 500;
        }

        .pe-account-close {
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

        .pe-account-close:hover { background: #b51e16; border-color: #ffb4ac; }

        .pe-account-body { padding: 0 22px 24px; }

        .pe-account-note {
          display: flex;
          align-items: flex-start;
          gap: 9px;
          padding: 12px 13px;
          margin-bottom: 14px;
          border: 1px solid rgba(241, 217, 156, .28);
          border-radius: 14px;
          background: rgba(255, 248, 230, .06);
          color: rgba(255, 246, 223, .78);
          font-size: 12px;
          line-height: 1.6;
        }

        .pe-account-note svg { flex-shrink: 0; margin-top: 1px; color: #a7f3d0; }
        .pe-account-note strong { color: #ffe9ad; }

        .pe-account-rows { display: grid; gap: 9px; }

        .pe-account-row {
          display: flex;
          align-items: center;
          gap: 11px;
          padding: 11px 12px;
          border: 1px solid rgba(241, 217, 156, .2);
          border-radius: 13px;
          background: rgba(255, 248, 230, .045);
          text-decoration: none;
          transition: .2s;
        }

        .pe-account-row:hover {
          border-color: rgba(241, 217, 156, .5);
          background: rgba(255, 248, 230, .09);
        }

        .pe-account-row-icon {
          width: 36px;
          height: 36px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          border: 1px solid rgba(201, 160, 78, .4);
          border-radius: 10px;
          background: rgba(241, 217, 156, .1);
          color: #f4ce72;
        }

        .pe-account-row-text { min-width: 0; }

        .pe-account-row-text small {
          display: block;
          color: rgba(255, 246, 223, .5);
          font-size: 10px;
          font-weight: 600;
          letter-spacing: .2px;
        }

        .pe-account-row-text span {
          display: block;
          margin-top: 1px;
          overflow: hidden;
          color: #fff6df;
          font-size: 13px;
          font-weight: 700;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .pe-account-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 9px;
          margin-top: 15px;
        }

        .pe-account-actions button,
        .pe-account-actions a {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          min-height: 46px;
          padding: 9px 10px;
          border-radius: 12px;
          font-size: 12.5px;
          font-weight: 800;
          text-decoration: none;
          cursor: pointer;
          transition: .22s;
        }

        .pe-account-wa {
          border: 1px solid #f1d99c;
          background: linear-gradient(110deg, #d4aa5a, #f1d99c, #d4aa5a);
          color: #3f2c0d;
        }

        .pe-account-wa:hover { background: linear-gradient(110deg, #f1d99c, #ffe9ad); transform: translateY(-2px); }

        .pe-account-call {
          border: 1px solid rgba(241, 217, 156, .5);
          background: rgba(16, 61, 41, .7);
          color: #ffe9ad;
        }

        .pe-account-call:hover { background: #18583b; transform: translateY(-2px); }

        .pe-account-foot {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 5px;
          margin-top: 14px;
          color: rgba(255, 246, 223, .5);
          font-size: 10.5px;
          font-weight: 600;
        }

        @keyframes peAccFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes peAccPop { from { opacity: 0; transform: scale(.94) translateY(16px); } to { opacity: 1; transform: none; } }

        @media (max-width: 480px) {
          .pe-account-backdrop { padding: 8px; }
          .pe-account-card { border-radius: 20px; max-height: 94vh; }
          .pe-account-head { padding: 18px 16px 12px; }
          .pe-account-body { padding: 0 16px 18px; }
          .pe-account-title h2 { font-size: 18px; }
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
        <div className="pe-account-topline" />

        <div className="pe-account-head">
          <div className="pe-account-title">
            <div className="pe-account-icon">
              <UserRound size={24} />
            </div>
            <div>
              <h2>আমার অ্যাকাউন্ট</h2>
              <p>Pure Enza Mart পরিবার</p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="pe-account-close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="pe-account-body">
          <CustomerAccount customer={customer} />

          <MyOrders customer={customer} />

          <div className="pe-account-note">
            <ShieldCheck size={16} />
            <span>
              <strong>অ্যাকাউন্ট ছাড়াও অর্ডার করা যায়</strong> — ক্যাশ অন ডেলিভারিতে
              পণ্য হাতে পেয়ে টাকা দিন। অর্ডারের অবস্থা উপরে দেখুন, আর
              সহায়তার জন্য সরাসরি যোগাযোগ করুন।
            </span>
          </div>

          <div className="pe-account-rows">
            <a
              className="pe-account-row"
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
            >
              <span className="pe-account-row-icon">
                <MessageCircle size={18} />
              </span>
              <span className="pe-account-row-text">
                <small>WhatsApp</small>
                <span>+880 1711-773290</span>
              </span>
            </a>

            <a className="pe-account-row" href={`tel:${SUPPORT_PHONE}`}>
              <span className="pe-account-row-icon">
                <PhoneCall size={18} />
              </span>
              <span className="pe-account-row-text">
                <small>সরাসরি কল</small>
                <span>+880 1711-773290</span>
              </span>
            </a>

            <a className="pe-account-row" href={`mailto:${SUPPORT_EMAIL}`}>
              <span className="pe-account-row-icon">
                <Mail size={18} />
              </span>
              <span className="pe-account-row-text">
                <small>ইমেইল</small>
                <span>{SUPPORT_EMAIL}</span>
              </span>
            </a>

            <div className="pe-account-row">
              <span className="pe-account-row-icon">
                <MapPin size={18} />
              </span>
              <span className="pe-account-row-text">
                <small>ঠিকানা</small>
                <span>{SUPPORT_ADDRESS}</span>
              </span>
            </div>
          </div>

          <div className="pe-account-actions">
            <button
              type="button"
              className="pe-account-wa"
              onClick={() =>
                openWhatsApp(
                  "আসসালামু আলাইকুম, আমি আমার অর্ডার সম্পর্কে সহায়তা চাই।"
                )
              }
            >
              <MessageCircle size={16} /> WhatsApp
            </button>

            <a className="pe-account-call" href={`tel:${SUPPORT_PHONE}`}>
              <PhoneCall size={16} /> কল করুন
            </a>
          </div>

          <div className="pe-account-foot">
            <PackageCheck size={13} /> অর্ডার ট্র্যাকিং ও সহায়তা — সকাল ৯টা থেকে রাত ৯টা
          </div>

          <div className="pe-account-foot">
            <Leaf size={13} /> Pure Enza Mart — প্রকৃতির বিশুদ্ধতা
          </div>
        </div>
      </div>
    </div>
  );
}

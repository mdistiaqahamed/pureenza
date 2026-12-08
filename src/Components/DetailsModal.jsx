import { useState } from "react";
import {
  X,
  ShoppingBag,
  CheckCircle2,
  Zap,
  Plus,
  Minus,
  PhoneCall,
  MessageCircle,
  MapPin,
  ShieldCheck,
  Truck,
  Leaf,
  Sparkles,
} from "lucide-react";

const WHATSAPP_NUMBER = "8801711773290";
const SUPPORT_PHONE = "+8801711773290";

export default function DetailsModal({
  product,
  onClose,
  onAddToCart,
  onDirectOrder,
  onWhatsAppOrder,
}) {
  const [modalQty, setModalQty] = useState(1);

  if (!product) return null;

  const price = Number(product.price || 0);
  const savePercent =
    product.originalPrice && product.originalPrice > price
      ? Math.round(
          ((product.originalPrice - price) / product.originalPrice) * 100
        )
      : 0;
  const total = price * modalQty;

  return (
    <div className="pe-detail-backdrop" onClick={onClose}>
      <style>{`
        .pe-detail-backdrop {
          position: fixed;
          inset: 0;
          z-index: 120;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
          background: rgba(3, 20, 13, .78);
          backdrop-filter: blur(9px);
          animation: peFade .25s ease both;
        }

        .pe-detail-card {
          position: relative;
          width: 100%;
          max-width: 980px;
          max-height: 92vh;
          overflow-y: auto;
          border: 1px solid #c9a04e;
          border-radius: 28px;
          background:
            radial-gradient(circle at 88% 8%, rgba(201, 160, 78, .18), transparent 34%),
            radial-gradient(circle at 8% 96%, rgba(28, 104, 68, .35), transparent 40%),
            linear-gradient(155deg, #0d3826 0%, #092b1c 58%, #061e14 100%);
          box-shadow:
            0 40px 100px -20px rgba(0, 0, 0, .85),
            inset 0 1px 0 rgba(255, 241, 198, .12);
          animation: pePop .4s cubic-bezier(.22, 1, .36, 1) both;
          scrollbar-width: thin;
          scrollbar-color: #b58b3b #0b2c1e;
        }

        .pe-detail-card::-webkit-scrollbar { width: 7px; }
        .pe-detail-card::-webkit-scrollbar-thumb { background: #b58b3b; border-radius: 99px; }
        .pe-detail-card::-webkit-scrollbar-track { background: #0b2c1e; }

        .pe-detail-topline {
          height: 6px;
          width: 100%;
          background: linear-gradient(90deg, #8a6420, #f1d99c, #c9a04e, #8a6420);
        }

        .pe-detail-close {
          position: absolute;
          top: 18px;
          right: 18px;
          z-index: 10;
          width: 42px;
          height: 42px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          border: 1px solid rgba(241, 217, 156, .45);
          background: rgba(3, 20, 13, .72);
          color: #ffe9ad;
          cursor: pointer;
          transition: .25s ease;
        }

        .pe-detail-close:hover {
          background: #b51e16;
          border-color: #ffb4ac;
          transform: rotate(90deg);
        }

        .pe-detail-grid {
          display: grid;
          grid-template-columns: minmax(0, .92fr) minmax(0, 1.08fr);
          gap: 26px;
          padding: 30px 32px 22px;
        }

        .pe-detail-visual {
          position: relative;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          min-height: 430px;
          padding: 22px 18px 16px;
          border: 1px solid rgba(201, 160, 78, .45);
          border-radius: 24px;
          background:
            radial-gradient(circle at 50% 42%, #fffdf6 0%, #fbf1d8 52%, #efd9a7 100%);
          box-shadow:
            inset 0 0 0 6px rgba(255, 255, 255, .35),
            0 18px 38px -20px rgba(0, 0, 0, .6);
          overflow: hidden;
        }

        .pe-detail-visual::before {
          content: "";
          position: absolute;
          width: 280px;
          height: 280px;
          border: 1px solid rgba(181, 139, 59, .38);
          border-radius: 50%;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -48%);
        }

        .pe-detail-visual::after {
          content: "";
          position: absolute;
          width: 220px;
          height: 220px;
          border: 1px dashed rgba(181, 139, 59, .35);
          border-radius: 50%;
          top: 50%;
          left: 50%;
          transform: translate(-50%, -48%);
        }

        .pe-detail-original {
          position: relative;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 6px 12px;
          border: 1px solid #b58b3b;
          border-radius: 999px;
          background: linear-gradient(135deg, #f8e7b7, #e5c477);
          color: #60451c;
          font-size: 10px;
          font-weight: 800;
          letter-spacing: .6px;
        }

        .pe-detail-img-wrap {
          position: relative;
          z-index: 2;
          width: 100%;
          height: 290px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin: 10px 0;
        }

        .pe-detail-img-wrap img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
          filter: drop-shadow(0 24px 18px rgba(70, 46, 12, .28));
          transition: transform .4s cubic-bezier(.22, 1, .36, 1);
        }

        .pe-detail-img-wrap:hover img { transform: scale(1.05) translateY(-3px); }

        .pe-detail-visual-note {
          position: relative;
          z-index: 2;
          display: inline-flex;
          align-items: center;
          gap: 6px;
          padding: 7px 13px;
          border-radius: 999px;
          background: #103d29;
          color: #ffe9ad;
          font-size: 11px;
          font-weight: 700;
        }

        .pe-detail-content {
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding-top: 4px;
        }

        .pe-detail-chips {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-bottom: 14px;
        }

        .pe-detail-chip {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 11px;
          border-radius: 999px;
          font-size: 11px;
          font-weight: 800;
        }

        .pe-detail-chip.gold {
          border: 1px solid rgba(241, 217, 156, .45);
          background: rgba(241, 217, 156, .12);
          color: #ffe9ad;
        }

        .pe-detail-chip.green {
          border: 1px solid rgba(110, 231, 183, .35);
          background: rgba(16, 185, 129, .16);
          color: #a7f3d0;
        }

        .pe-detail-content h2 {
          margin: 0;
          color: #fff6df;
          font-size: clamp(25px, 3.4vw, 37px);
          font-weight: 800;
          line-height: 1.35;
          text-shadow: 0 2px 12px rgba(0, 0, 0, .25);
        }

        .pe-detail-price {
          display: flex;
          flex-wrap: wrap;
          align-items: baseline;
          gap: 10px;
          margin: 12px 0 4px;
        }

        .pe-detail-price strong {
          color: #f4ce72;
          font-size: clamp(30px, 3.4vw, 40px);
          font-weight: 900;
          line-height: 1;
        }

        .pe-detail-price del {
          color: rgba(255, 246, 223, .45);
          font-size: 16px;
          font-weight: 600;
        }

        .pe-detail-unit {
          color: rgba(255, 246, 223, .58);
          font-size: 12px;
          font-weight: 600;
        }

        .pe-detail-desc {
          margin: 8px 0 18px;
          color: rgba(255, 246, 223, .74);
          font-size: 13px;
          line-height: 1.8;
        }

        .pe-detail-qty-row {
          display: flex;
          align-items: center;
          flex-wrap: wrap;
          gap: 12px;
          padding: 12px 14px;
          border: 1px solid rgba(241, 217, 156, .2);
          border-radius: 16px;
          background: rgba(255, 248, 230, .05);
        }

        .pe-detail-qty-row > span:first-child {
          color: #ffe9ad;
          font-size: 13px;
          font-weight: 800;
        }

        .pe-qty-control {
          display: inline-flex;
          align-items: center;
          overflow: hidden;
          border: 1px solid rgba(241, 217, 156, .38);
          border-radius: 12px;
          background: rgba(3, 20, 13, .45);
        }

        .pe-qty-control button {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          background: transparent;
          color: #ffe9ad;
          cursor: pointer;
          transition: .2s;
        }

        .pe-qty-control button:hover { background: rgba(241, 217, 156, .16); }

        .pe-qty-control span {
          min-width: 38px;
          text-align: center;
          color: #fff6df;
          font-size: 15px;
          font-weight: 800;
        }

        .pe-detail-total {
          margin-left: auto;
          color: rgba(255, 246, 223, .72);
          font-size: 12px;
          font-weight: 600;
        }

        .pe-detail-total strong {
          color: #f4ce72;
          font-size: 18px;
          font-weight: 900;
        }

        .pe-detail-actions {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: 10px;
          margin-top: 14px;
        }

        .pe-detail-actions button {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          min-height: 48px;
          padding: 10px 12px;
          border-radius: 14px;
          font-size: 14px;
          font-weight: 800;
          cursor: pointer;
          transition: .25s ease;
        }

        .pe-detail-buy {
          border: 1px solid #f1d99c;
          background: linear-gradient(110deg, #d4aa5a, #f1d99c, #d4aa5a);
          color: #3f2c0d;
          box-shadow: 0 8px 20px -10px rgba(241, 217, 156, .75);
        }

        .pe-detail-buy:hover {
          background: linear-gradient(110deg, #f1d99c, #ffe9ad, #f1d99c);
          transform: translateY(-2px);
        }

        .pe-detail-cart {
          border: 1px solid #d7ac39;
          background: rgba(16, 61, 41, .75);
          color: #ffe9ad;
        }

        .pe-detail-cart:hover {
          background: #18583b;
          transform: translateY(-2px);
        }

        .pe-detail-secondary {
          display: flex;
          align-items: center;
          justify-content: center;
          flex-wrap: wrap;
          gap: 8px 18px;
          margin-top: 12px;
        }

        .pe-detail-secondary a,
        .pe-detail-secondary button {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          background: transparent;
          color: rgba(255, 246, 223, .78);
          font-size: 12px;
          font-weight: 700;
          cursor: pointer;
          transition: .2s;
        }

        .pe-detail-secondary a:hover,
        .pe-detail-secondary button:hover { color: #f4ce72; }

        .pe-detail-trust {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 14px;
        }

        .pe-detail-trust span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 6px 10px;
          border: 1px solid rgba(241, 217, 156, .18);
          border-radius: 999px;
          background: rgba(255, 248, 230, .045);
          color: rgba(255, 246, 223, .72);
          font-size: 10.5px;
          font-weight: 600;
        }

        .pe-detail-meta {
          display: flex;
          flex-wrap: wrap;
          gap: 8px;
          margin-top: 12px;
        }

        .pe-detail-meta span {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          padding: 7px 11px;
          border: 1px solid rgba(201, 160, 78, .35);
          border-radius: 10px;
          background: rgba(255, 248, 230, .06);
          color: rgba(255, 246, 223, .72);
          font-size: 11px;
          font-weight: 600;
        }

        .pe-detail-meta strong { color: #ffe9ad; }

        .pe-detail-lower {
          display: grid;
          grid-template-columns: 1.15fr .85fr;
          gap: 14px;
          padding: 0 32px 30px;
        }

        .pe-detail-panel {
          padding: 18px 20px;
          border: 1px solid rgba(201, 160, 78, .3);
          border-radius: 18px;
          background: rgba(255, 248, 230, .055);
        }

        .pe-detail-panel h3 {
          display: flex;
          align-items: center;
          gap: 7px;
          margin: 0 0 10px;
          color: #ffe9ad;
          font-size: 15px;
          font-weight: 800;
        }

        .pe-detail-panel ul {
          display: grid;
          gap: 7px;
          margin: 0;
          padding: 0;
          list-style: none;
        }

        .pe-detail-panel li {
          position: relative;
          padding-left: 17px;
          color: rgba(255, 246, 223, .74);
          font-size: 12.5px;
          line-height: 1.65;
        }

        .pe-detail-panel li::before {
          content: "";
          position: absolute;
          left: 0;
          top: .58em;
          width: 6px;
          height: 6px;
          border-radius: 50%;
          background: #d7ac39;
          box-shadow: 0 0 8px rgba(215, 172, 57, .8);
        }

        .pe-detail-help p {
          margin: 0 0 8px;
          color: rgba(255, 246, 223, .66);
          font-size: 12px;
          line-height: 1.6;
        }

        .pe-detail-help a,
        .pe-detail-help span {
          display: flex;
          align-items: center;
          gap: 7px;
          margin-top: 7px;
          color: #ffe9ad;
          font-size: 12px;
          font-weight: 700;
          text-decoration: none;
          transition: .2s;
        }

        .pe-detail-help a:hover { color: #fff; }

        @keyframes peFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pePop { from { opacity: 0; transform: scale(.94) translateY(16px); } to { opacity: 1; transform: none; } }

        @media (max-width: 820px) {
          .pe-detail-grid { grid-template-columns: 1fr; gap: 18px; padding: 22px 18px 16px; }
          .pe-detail-visual { min-height: 330px; padding: 16px 14px 13px; }
          .pe-detail-img-wrap { height: 230px; }
          .pe-detail-content h2 { font-size: 26px; }
          .pe-detail-lower { grid-template-columns: 1fr; padding: 0 18px 22px; }
          .pe-detail-close { top: 12px; right: 12px; width: 38px; height: 38px; }
        }

        @media (max-width: 480px) {
          .pe-detail-backdrop { padding: 8px; }
          .pe-detail-card { border-radius: 20px; max-height: 94vh; }
          .pe-detail-grid { padding: 18px 13px 12px; }
          .pe-detail-visual { min-height: 270px; }
          .pe-detail-img-wrap { height: 190px; }
          .pe-detail-content h2 { font-size: 22px; }
          .pe-detail-price strong { font-size: 30px; }
          .pe-detail-actions { grid-template-columns: 1fr; }
          .pe-detail-actions button { min-height: 44px; }
          .pe-detail-qty-row { gap: 9px; }
          .pe-detail-total { margin-left: 0; width: 100%; }
          .pe-detail-lower { padding: 0 13px 18px; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pe-detail-backdrop, .pe-detail-card { animation: none; }
        }
      `}</style>

      <div className="pe-detail-card" onClick={(e) => e.stopPropagation()}>
        <div className="pe-detail-topline" />

        <button
          type="button"
          onClick={onClose}
          aria-label="বন্ধ করুন"
          className="pe-detail-close"
        >
          <X size={20} />
        </button>

        <div className="pe-detail-grid">
          <div className="pe-detail-visual">
            <span className="pe-detail-original">
              <Leaf size={13} /> PURE ENZA ORIGINAL
            </span>

            <div className="pe-detail-img-wrap">
              <img src={product.image} alt={product.name} />
            </div>

            <span className="pe-detail-visual-note">
              <CheckCircle2 size={14} /> ১০০% খাঁটি • {product.weight}
            </span>
          </div>

          <div className="pe-detail-content">
            <div className="pe-detail-chips">
              <span className="pe-detail-chip gold">
                <CheckCircle2 size={13} /> ১০০% খাঁটি • {product.weight}
              </span>
              {savePercent > 0 && (
                <span className="pe-detail-chip green">
                  Save {savePercent}%
                </span>
              )}
            </div>

            <h2>{product.name}</h2>

            <div className="pe-detail-price">
              <strong>৳{price.toLocaleString("en-US")}</strong>
              {product.originalPrice > price && (
                <del>৳{product.originalPrice.toLocaleString("en-US")}</del>
              )}
              <span className="pe-detail-unit">/ {product.weight}</span>
            </div>

            <p className="pe-detail-desc">{product.description}</p>

            <div className="pe-detail-qty-row">
              <span>পরিমাণ</span>

              <div className="pe-qty-control">
                <button
                  type="button"
                  onClick={() => setModalQty((q) => Math.max(1, q - 1))}
                  aria-label="পরিমাণ কমান"
                >
                  <Minus size={15} />
                </button>
                <span>{modalQty}</span>
                <button
                  type="button"
                  onClick={() => setModalQty((q) => q + 1)}
                  aria-label="পরিমাণ বাড়ান"
                >
                  <Plus size={15} />
                </button>
              </div>

              <span className="pe-detail-total">
                মোট: <strong>৳{total.toLocaleString("en-US")}</strong>
              </span>
            </div>

            <div className="pe-detail-actions">
              <button
                type="button"
                className="pe-detail-buy"
                onClick={() => onDirectOrder?.(product, modalQty)}
              >
                <Zap size={17} /> এখনই কিনুন
              </button>

              <button
                type="button"
                className="pe-detail-cart"
                onClick={() => {
                  onAddToCart?.(product, modalQty);
                  onClose?.();
                }}
              >
                <ShoppingBag size={17} /> কার্টে যোগ করুন
              </button>
            </div>

            <div className="pe-detail-secondary">
              <button
                type="button"
                onClick={() => onWhatsAppOrder?.(product, modalQty)}
              >
                <MessageCircle size={15} /> WhatsApp-এ অর্ডার
              </button>

              <a href={`tel:${SUPPORT_PHONE}`}>
                <PhoneCall size={15} /> কল করুন
              </a>
            </div>

            <div className="pe-detail-trust">
              <span>
                <Truck size={13} /> ঢাকায় ৬০৳ ডেলিভারি
              </span>
              <span>
                <ShieldCheck size={13} /> ক্যাশ অন ডেলিভারি
              </span>
            </div>

            <div className="pe-detail-meta">
              <span>
                ব্র্যান্ড: <strong>{product.brand}</strong>
              </span>
              <span>
                <MapPin size={13} /> উৎস: {product.origin}
              </span>
            </div>
          </div>
        </div>

        <div className="pe-detail-lower">
          <div className="pe-detail-panel">
            <h3>
              <Sparkles size={16} /> মূল বৈশিষ্ট্য
            </h3>
            <ul>
              {product.features?.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </div>

          <div className="pe-detail-panel pe-detail-help">
            <h3>
              <MessageCircle size={16} /> অর্ডার সহায়তা
            </h3>
            <p>অর্ডার বা পণ্য সম্পর্কে যেকোনো প্রশ্নে সরাসরি যোগাযোগ করুন।</p>
            <a
              href={`https://wa.me/${WHATSAPP_NUMBER}`}
              target="_blank"
              rel="noreferrer"
            >
              <MessageCircle size={14} /> +880 1711-773290 (WhatsApp)
            </a>
            <a href="mailto:info.pureenza@gmail.com">
              <Leaf size={14} /> info.pureenza@gmail.com
            </a>
            <span>
              <MapPin size={14} /> বসুন্ধরা, ঢাকা, বাংলাদেশ
            </span>
          </div>
        </div>
      </div>
    </div>
  );
}

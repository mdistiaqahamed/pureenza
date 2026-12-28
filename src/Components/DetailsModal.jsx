import { useState } from "react";
import {
  X,
  ShoppingBag,
  Zap,
  Plus,
  Minus,
  PhoneCall,
  MessageCircle,
  ShieldCheck,
  Truck,
  Sparkles,
} from "lucide-react";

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
        .pe-detail-backdrop { position: fixed; inset: 0; z-index: 120; display: flex; align-items: center; justify-content: center; padding: 14px; background: rgba(10,25,18,.55); animation: peFade .2s ease both; }
        .pe-detail-card { position: relative; width: 100%; max-width: 860px; max-height: 92vh; overflow-y: auto; border-radius: 22px; background: linear-gradient(165deg,#FFFDF5 0%,#FBF0D0 100%); border: 1px solid #E4D0A0; color: #14261e; box-shadow: 0 30px 80px -20px rgba(0,0,0,.45); animation: pePop .3s cubic-bezier(.22,1,.36,1) both; }
        .pe-detail-close { position: absolute; top: 12px; right: 12px; z-index: 3; width: 40px; height: 40px; display: grid; place-items: center; border: 0; border-radius: 50%; background: #F3E4B8; color: #103d29; cursor: pointer; }
        .pe-detail-close:hover { background: #EBD79F; }

        .pe-detail-grid { display: grid; grid-template-columns: minmax(0, 5fr) minmax(0, 6fr); gap: 26px; padding: 24px; }
        .pe-detail-visual { display: flex; align-items: center; justify-content: center; padding: 18px; border-radius: 18px; background: #FBF1D8; }
        .pe-detail-visual img { width: 100%; max-height: 380px; object-fit: contain; border-radius: 12px; }
        .pe-detail-content { display: flex; flex-direction: column; gap: 14px; min-width: 0; padding-right: 30px; }

        .pe-detail-content h2 { margin: 0; color: #103d29; font-size: 28px; font-weight: 800; line-height: 1.25; }
        .pe-detail-weight { margin: -6px 0 0; color: #6b7a70; font-size: 14px; font-weight: 600; }
        .pe-detail-price { display: flex; align-items: baseline; flex-wrap: wrap; gap: 8px 12px; }
        .pe-detail-price strong { color: #103d29; font-size: 34px; font-weight: 800; line-height: 1; }
        .pe-detail-price del { color: #8a958d; font-size: 18px; }
        .pe-detail-save { padding: 4px 10px; border-radius: 99px; background: #e3f4ea; color: #0f6b3f; font-size: 13px; font-weight: 800; }
        .pe-detail-desc { margin: 0; color: #3d4d43; font-size: 15px; line-height: 1.8; }

        .pe-detail-qty-row { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 12px 14px; border-radius: 14px; background: #FBF1D8; }
        .pe-detail-qty-row > span:first-child { color: #3d4d43; font-size: 14px; font-weight: 700; }
        .pe-qty-control { display: flex; align-items: center; border: 1px solid #E4D0A0; border-radius: 12px; background: #FFFBF0; }
        .pe-qty-control button { width: 40px; height: 40px; display: grid; place-items: center; border: 0; background: transparent; color: #103d29; cursor: pointer; }
        .pe-qty-control button:hover { background: #F6E9C4; }
        .pe-qty-control span { min-width: 34px; text-align: center; font-size: 16px; font-weight: 800; }
        .pe-detail-total { color: #5b6b61; font-size: 13px; font-weight: 600; }
        .pe-detail-total strong { color: #103d29; font-size: 20px; font-weight: 800; }

        .pe-detail-actions { display: grid; gap: 10px; }
        .pe-detail-buy, .pe-detail-cart { display: flex; align-items: center; justify-content: center; gap: 8px; min-height: 52px; border-radius: 14px; font: inherit; font-size: 16px; font-weight: 800; cursor: pointer; transition: background .2s; }
        .pe-detail-buy { border: 0; background: #103d29; color: #fff; }
        .pe-detail-buy:hover { background: #0b2c1e; }
        .pe-detail-cart { border: 1.5px solid #103d29; background: #FFFBF0; color: #103d29; }
        .pe-detail-cart:hover { background: #F6E9C4; }

        .pe-detail-secondary { display: grid; grid-template-columns: 1fr 1fr; gap: 8px; }
        .pe-detail-secondary button, .pe-detail-secondary a { display: flex; align-items: center; justify-content: center; gap: 7px; min-height: 44px; border: 1px solid #E4D0A0; border-radius: 12px; background: #FFFBF0; color: #103d29; font: inherit; font-size: 14px; font-weight: 700; text-decoration: none; cursor: pointer; }
        .pe-detail-secondary button:hover, .pe-detail-secondary a:hover { background: #F6E9C4; }

        .pe-detail-trust { display: flex; flex-wrap: wrap; gap: 6px 16px; color: #5b6b61; font-size: 13px; font-weight: 600; }
        .pe-detail-trust span { display: inline-flex; align-items: center; gap: 6px; }

        .pe-detail-lower { margin: 0 24px 24px; padding: 16px 18px; border-radius: 16px; background: #FBF1D8; }
        .pe-detail-lower h3 { display: flex; align-items: center; gap: 7px; margin: 0 0 8px; color: #103d29; font-size: 15px; font-weight: 800; }
        .pe-detail-lower ul { margin: 0; padding: 0; list-style: none; display: grid; gap: 6px; }
        .pe-detail-lower li { position: relative; padding-left: 18px; color: #3d4d43; font-size: 14px; line-height: 1.7; }
        .pe-detail-lower li::before { content: ""; position: absolute; left: 2px; top: 10px; width: 7px; height: 7px; border-radius: 50%; background: #103d29; }

        @keyframes peFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pePop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

        @media (max-width: 760px) {
          .pe-detail-backdrop { padding: 0; align-items: flex-end; }
          .pe-detail-card { max-width: none; max-height: 94vh; border-radius: 22px 22px 0 0; }
          .pe-detail-grid { grid-template-columns: 1fr; gap: 16px; padding: 14px 16px 16px; }
          .pe-detail-visual { padding: 12px; }
          .pe-detail-visual img { max-height: 230px; }
          .pe-detail-content { padding-right: 0; gap: 12px; }
          .pe-detail-content h2 { font-size: 23px; padding-right: 40px; }
          .pe-detail-price strong { font-size: 30px; }
          .pe-detail-lower { margin: 0 16px 16px; }
        }
        @media (prefers-reduced-motion: reduce) { .pe-detail-backdrop, .pe-detail-card { animation: none; } }
      `}</style>

      <div className="pe-detail-card" onClick={(e) => e.stopPropagation()}>
        <button type="button" onClick={onClose} aria-label="বন্ধ করুন" className="pe-detail-close">
          <X size={20} />
        </button>

        <div className="pe-detail-grid">
          <div className="pe-detail-visual">
            <img src={product.image} alt={product.name} />
          </div>

          <div className="pe-detail-content">
            <h2>{product.name}</h2>
            {product.weight && <p className="pe-detail-weight">{product.weight}</p>}

            <div className="pe-detail-price">
              <strong>৳{price.toLocaleString("en-US")}</strong>
              {product.originalPrice > price && <del>৳{product.originalPrice.toLocaleString("en-US")}</del>}
              {savePercent > 0 && <span className="pe-detail-save">{savePercent.toLocaleString("bn-BD")}% ছাড়</span>}
            </div>

            <p className="pe-detail-desc">{product.description}</p>

            <div className="pe-detail-qty-row">
              <span>পরিমাণ</span>

              <div className="pe-qty-control">
                <button type="button" onClick={() => setModalQty((q) => Math.max(1, q - 1))} aria-label="পরিমাণ কমান">
                  <Minus size={16} />
                </button>
                <span>{modalQty}</span>
                <button type="button" onClick={() => setModalQty((q) => q + 1)} aria-label="পরিমাণ বাড়ান">
                  <Plus size={16} />
                </button>
              </div>

              <span className="pe-detail-total">
                মোট: <strong>৳{total.toLocaleString("en-US")}</strong>
              </span>
            </div>

            <div className="pe-detail-actions">
              {product.inStock === false ? (
                <button type="button" className="pe-soldout-button pe-soldout-wide" disabled>
                  স্টক আউট — এখন পাওয়া যাচ্ছে না
                </button>
              ) : (
                <>
              <button type="button" className="pe-detail-buy" onClick={() => onDirectOrder?.(product, modalQty)}>
                <Zap size={18} /> এখনই কিনুন
              </button>

              <button
                type="button"
                className="pe-detail-cart"
                onClick={() => {
                  onAddToCart?.(product, modalQty);
                  onClose?.();
                }}
              >
                <ShoppingBag size={18} /> কার্টে যোগ করুন
              </button>
                </>
              )}
            </div>

            <div className="pe-detail-secondary">
              <button type="button" onClick={() => onWhatsAppOrder?.(product, modalQty)}>
                <MessageCircle size={16} /> WhatsApp-এ অর্ডার
              </button>
              <a href={`tel:${SUPPORT_PHONE}`}>
                <PhoneCall size={16} /> কল করুন
              </a>
            </div>

            <div className="pe-detail-trust">
              <span>
                <ShieldCheck size={14} /> ক্যাশ অন ডেলিভারি
              </span>
              <span>
                <Truck size={14} /> ঢাকায় ৬০৳ ডেলিভারি
              </span>
            </div>
          </div>
        </div>

        {product.features?.length > 0 && (
          <div className="pe-detail-lower">
            <h3>
              <Sparkles size={16} /> মূল বৈশিষ্ট্য
            </h3>
            <ul>
              {product.features.map((feature, index) => (
                <li key={index}>{feature}</li>
              ))}
            </ul>
          </div>
        )}
      </div>
    </div>
  );
}

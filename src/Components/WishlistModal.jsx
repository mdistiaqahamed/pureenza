import { Heart, X, ShoppingBag, Zap, Trash2, ArrowRight, Sparkles } from "lucide-react";

export default function WishlistModal({
  isOpen,
  onClose,
  items = [],
  onRemove,
  onAddToCart,
  onBuyNow,
  onBrowse,
}) {
  if (!isOpen) return null;

  return (
    <div className="pe-wish-backdrop" onClick={onClose}>
      <style>{`
        .pe-wish-backdrop { position: fixed; inset: 0; z-index: 120; display: flex; align-items: center; justify-content: center; padding: 14px; background: rgba(10,25,18,.55); animation: peWishFade .2s ease both; }
        .pe-wish-card { position: relative; width: 100%; max-width: 560px; max-height: 90vh; overflow-y: auto; border-radius: 22px; background: linear-gradient(165deg,#FFFDF5 0%,#FBF0D0 100%); border: 1px solid #E4D0A0; color: #14261e; box-shadow: 0 30px 80px -20px rgba(0,0,0,.45); animation: peWishPop .3s cubic-bezier(.22,1,.36,1) both; }
        .pe-wish-head { display: flex; align-items: center; justify-content: space-between; gap: 12px; padding: 18px 20px 12px; }
        .pe-wish-title { display: flex; align-items: center; gap: 12px; }
        .pe-wish-icon { width: 44px; height: 44px; display: grid; place-items: center; border-radius: 50%; background: #F3E4B8; color: #103d29; }
        .pe-wish-title h2 { margin: 0; color: #103d29; font-size: 20px; font-weight: 800; }
        .pe-wish-title p { margin: 3px 0 0; color: #6b7a70; font-size: 12px; font-weight: 500; }
        .pe-wish-close { width: 38px; height: 38px; display: grid; place-items: center; flex-shrink: 0; border: 0; border-radius: 50%; background: #F3E4B8; color: #103d29; cursor: pointer; }
        .pe-wish-close:hover { background: #EBD79F; }
        .pe-wish-body { padding: 0 20px 18px; }

        .pe-wish-empty { display: flex; flex-direction: column; align-items: center; gap: 8px; padding: 26px 12px 14px; text-align: center; }
        .pe-wish-empty-icon { width: 64px; height: 64px; display: grid; place-items: center; border-radius: 50%; background: #F3E4B8; color: #103d29; }
        .pe-wish-empty h3 { margin: 6px 0 0; color: #103d29; font-size: 17px; font-weight: 800; }
        .pe-wish-empty p { margin: 0; max-width: 320px; color: #5b6b61; font-size: 13.5px; line-height: 1.8; }
        .pe-wish-browse { display: inline-flex; align-items: center; gap: 7px; min-height: 46px; margin-top: 8px; padding: 0 22px; border: 0; border-radius: 12px; background: #103d29; color: #fff; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; }
        .pe-wish-browse:hover { background: #0b2c1e; }

        .pe-wish-list { display: grid; gap: 10px; }
        .pe-wish-item { display: grid; grid-template-columns: 64px minmax(0, 1fr) auto; align-items: center; gap: 12px; padding: 10px; border: 1px solid #E4D0A0; border-radius: 16px; background: #FBF1D8; }
        .pe-wish-thumb { width: 64px; height: 64px; overflow: hidden; border-radius: 12px; background: #FFFBF0; }
        .pe-wish-thumb img { width: 100%; height: 100%; object-fit: cover; }
        .pe-wish-info { min-width: 0; display: grid; gap: 2px; }
        .pe-wish-info h3 { margin: 0; color: #14261e; font-size: 15px; font-weight: 800; line-height: 1.4; }
        .pe-wish-info span { color: #6b7a70; font-size: 12px; }
        .pe-wish-info strong { color: #103d29; font-size: 17px; font-weight: 800; }
        .pe-wish-actions { display: flex; align-items: center; gap: 6px; }
        .pe-wish-buy, .pe-wish-add { display: inline-flex; align-items: center; justify-content: center; gap: 5px; min-height: 40px; padding: 0 12px; border-radius: 10px; font: inherit; font-size: 13px; font-weight: 800; cursor: pointer; white-space: nowrap; }
        .pe-wish-buy { border: 0; background: #103d29; color: #fff; }
        .pe-wish-buy:hover { background: #0b2c1e; }
        .pe-wish-add { border: 1.5px solid #103d29; background: #FFFBF0; color: #103d29; }
        .pe-wish-add:hover { background: #F6E9C4; }
        .pe-wish-remove { width: 40px; height: 40px; display: grid; place-items: center; border: 1px solid #E4D0A0; border-radius: 10px; background: #FFFBF0; color: #8a958d; cursor: pointer; }
        .pe-wish-remove:hover { color: #b42318; border-color: #f0c4bf; background: #fff5f4; }

        .pe-wish-foot { display: flex; align-items: center; justify-content: center; gap: 6px; padding: 0 20px 18px; color: #6b7a70; font-size: 12px; font-weight: 600; }

        @keyframes peWishFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes peWishPop { from { opacity: 0; transform: translateY(14px); } to { opacity: 1; transform: none; } }

        @media (max-width: 520px) {
          .pe-wish-backdrop { padding: 0; align-items: flex-end; }
          .pe-wish-card { max-width: none; border-radius: 22px 22px 0 0; max-height: 92vh; }
          .pe-wish-item { grid-template-columns: 56px minmax(0, 1fr); }
          .pe-wish-thumb { width: 56px; height: 56px; }
          .pe-wish-actions { grid-column: 1 / -1; }
          .pe-wish-buy, .pe-wish-add { flex: 1; }
        }
        @media (prefers-reduced-motion: reduce) { .pe-wish-backdrop, .pe-wish-card { animation: none; } }
      `}</style>

      <div
        className="pe-wish-card"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="পছন্দের তালিকা"
      >
        <div className="pe-wish-head">
          <div className="pe-wish-title">
            <div className="pe-wish-icon">
              <Heart size={22} fill="currentColor" />
            </div>
            <div>
              <h2>পছন্দের তালিকা</h2>
              <p>
                {items.length > 0
                  ? `${items.length}টি পণ্য সংরক্ষিত আছে`
                  : "আপনার পছন্দের পণ্য এখানে জমা থাকবে"}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="pe-wish-close"
          >
            <X size={19} />
          </button>
        </div>

        <div className="pe-wish-body">
          {items.length === 0 ? (
            <div className="pe-wish-empty">
              <div className="pe-wish-empty-icon">
                <Heart size={32} />
              </div>
              <h3>পছন্দের তালিকা এখনো খালি</h3>
              <p>
                পণ্যের উপর থাকা ❤️ আইকনে চাপ দিয়ে আপনার পছন্দের পণ্য
                এখানে জমা করুন। পরে সহজেই খুঁজে পাবেন।
              </p>
              <button
                type="button"
                className="pe-wish-browse"
                onClick={onBrowse}
              >
                পণ্য দেখুন <ArrowRight size={15} />
              </button>
            </div>
          ) : (
            <div className="pe-wish-list">
              {items.map((item) => (
                <div className="pe-wish-item" key={item.id}>
                  <div className="pe-wish-thumb">
                    <img src={item.image} alt={item.name} />
                  </div>

                  <div className="pe-wish-info">
                    <h3>{item.name}</h3>
                    <span>{item.weight}</span>
                    <strong>
                      ৳{Number(item.price || 0).toLocaleString("en-US")}
                    </strong>
                  </div>

                  <div className="pe-wish-actions">
                    {item.inStock === false ? (
                      <button type="button" className="pe-soldout-button" disabled>স্টক আউট</button>
                    ) : (<>
                    <button
                      type="button"
                      className="pe-wish-buy"
                      onClick={() => {
                        onBuyNow?.(item, 1);
                        onClose?.();
                      }}
                    >
                      <Zap size={14} /> কিনুন
                    </button>

                    <button
                      type="button"
                      className="pe-wish-add"
                      onClick={() => onAddToCart?.(item, 1)}
                    >
                      <ShoppingBag size={14} /> কার্টে
                    </button>
                    </>)}

                    <button
                      type="button"
                      className="pe-wish-remove"
                      aria-label={`${item.name} পছন্দের তালিকা থেকে সরান`}
                      title="সরান"
                      onClick={() => onRemove?.(item)}
                    >
                      <Trash2 size={16} />
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {items.length > 0 && (
          <div className="pe-wish-foot">
            <Sparkles size={13} /> পছন্দের তালিকা আপনার ব্রাউজারে সংরক্ষিত থাকে
          </div>
        )}
      </div>
    </div>
  );
}

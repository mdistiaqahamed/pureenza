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
        .pe-wish-backdrop {
          position: fixed;
          inset: 0;
          z-index: 120;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 14px;
          background: rgba(3, 20, 13, .78);
          backdrop-filter: blur(9px);
          animation: peWishFade .25s ease both;
        }

        .pe-wish-card {
          position: relative;
          width: 100%;
          max-width: 720px;
          max-height: 90vh;
          display: flex;
          flex-direction: column;
          overflow: hidden;
          border: 1px solid #c9a04e;
          border-radius: 26px;
          background:
            radial-gradient(circle at 90% 5%, rgba(201, 160, 78, .18), transparent 35%),
            linear-gradient(155deg, #0d3826 0%, #092b1c 60%, #061e14 100%);
          box-shadow: 0 36px 90px -18px rgba(0, 0, 0, .85);
          animation: peWishPop .38s cubic-bezier(.22, 1, .36, 1) both;
        }

        .pe-wish-topline {
          height: 6px;
          flex-shrink: 0;
          background: linear-gradient(90deg, #8a6420, #f1d99c, #c9a04e, #8a6420);
        }

        .pe-wish-head {
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          padding: 20px 22px 14px;
        }

        .pe-wish-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pe-wish-icon {
          width: 46px;
          height: 46px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(241, 217, 156, .45);
          border-radius: 14px;
          background: rgba(241, 217, 156, .12);
          color: #ffe9ad;
        }

        .pe-wish-title h2 {
          margin: 0;
          color: #fff6df;
          font-size: 21px;
          font-weight: 800;
        }

        .pe-wish-title p {
          margin: 4px 0 0;
          color: rgba(255, 246, 223, .62);
          font-size: 11.5px;
          font-weight: 500;
        }

        .pe-wish-close {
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

        .pe-wish-close:hover { background: #b51e16; border-color: #ffb4ac; }

        .pe-wish-body {
          flex: 1;
          overflow-y: auto;
          padding: 0 22px 22px;
          scrollbar-width: thin;
          scrollbar-color: #b58b3b #0b2c1e;
        }

        .pe-wish-body::-webkit-scrollbar { width: 6px; }
        .pe-wish-body::-webkit-scrollbar-thumb { background: #b58b3b; border-radius: 99px; }

        .pe-wish-list { display: grid; gap: 10px; }

        .pe-wish-item {
          display: flex;
          align-items: center;
          gap: 13px;
          padding: 11px;
          border: 1px solid rgba(241, 217, 156, .22);
          border-radius: 16px;
          background: rgba(255, 248, 230, .055);
          transition: .2s;
        }

        .pe-wish-item:hover { border-color: rgba(241, 217, 156, .45); }

        .pe-wish-thumb {
          width: 64px;
          height: 64px;
          flex-shrink: 0;
          display: grid;
          place-items: center;
          overflow: hidden;
          border: 1px solid rgba(201, 160, 78, .4);
          border-radius: 12px;
          background: linear-gradient(135deg, #fffdf6, #f3e2b8);
        }

        .pe-wish-thumb img {
          max-width: 100%;
          max-height: 100%;
          object-fit: contain;
        }

        .pe-wish-info { flex: 1; min-width: 0; }

        .pe-wish-info h3 {
          margin: 0;
          overflow: hidden;
          color: #fff6df;
          font-size: 14.5px;
          font-weight: 700;
          text-overflow: ellipsis;
          white-space: nowrap;
        }

        .pe-wish-info span {
          display: block;
          margin-top: 3px;
          color: rgba(255, 246, 223, .55);
          font-size: 11px;
        }

        .pe-wish-info strong {
          display: block;
          margin-top: 5px;
          color: #f4ce72;
          font-size: 15px;
          font-weight: 900;
        }

        .pe-wish-actions {
          display: flex;
          align-items: center;
          gap: 7px;
          flex-shrink: 0;
        }

        .pe-wish-add,
        .pe-wish-buy {
          display: inline-flex;
          align-items: center;
          gap: 5px;
          min-height: 36px;
          padding: 7px 12px;
          border-radius: 10px;
          font-size: 11.5px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .pe-wish-buy {
          border: 1px solid #f1d99c;
          background: linear-gradient(110deg, #d4aa5a, #f1d99c, #d4aa5a);
          color: #3f2c0d;
        }

        .pe-wish-buy:hover { background: linear-gradient(110deg, #f1d99c, #ffe9ad); transform: translateY(-1px); }

        .pe-wish-add {
          border: 1px solid rgba(241, 217, 156, .45);
          background: rgba(16, 61, 41, .7);
          color: #ffe9ad;
        }

        .pe-wish-add:hover { background: #18583b; transform: translateY(-1px); }

        .pe-wish-remove {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border: 1px solid rgba(241, 217, 156, .25);
          border-radius: 10px;
          background: transparent;
          color: rgba(255, 246, 223, .6);
          cursor: pointer;
          transition: .2s;
        }

        .pe-wish-remove:hover { border-color: #ffb4ac; background: rgba(181, 30, 22, .25); color: #ffb4ac; }

        .pe-wish-empty {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 10px;
          padding: 40px 18px;
          text-align: center;
        }

        .pe-wish-empty-icon {
          width: 70px;
          height: 70px;
          display: grid;
          place-items: center;
          border: 1px dashed rgba(241, 217, 156, .5);
          border-radius: 50%;
          background: rgba(241, 217, 156, .08);
          color: #f4ce72;
        }

        .pe-wish-empty h3 {
          margin: 0;
          color: #fff6df;
          font-size: 17px;
          font-weight: 800;
        }

        .pe-wish-empty p {
          margin: 0;
          max-width: 340px;
          color: rgba(255, 246, 223, .6);
          font-size: 12.5px;
          line-height: 1.7;
        }

        .pe-wish-browse {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          margin-top: 6px;
          padding: 11px 20px;
          border: 1px solid #f1d99c;
          border-radius: 12px;
          background: linear-gradient(110deg, #d4aa5a, #f1d99c, #d4aa5a);
          color: #3f2c0d;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
          transition: .2s;
        }

        .pe-wish-browse:hover { background: linear-gradient(110deg, #f1d99c, #ffe9ad); transform: translateY(-1px); }

        .pe-wish-foot {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          padding: 12px 22px 18px;
          color: rgba(255, 246, 223, .5);
          font-size: 11px;
          font-weight: 600;
        }

        @keyframes peWishFade { from { opacity: 0; } to { opacity: 1; } }
        @keyframes peWishPop { from { opacity: 0; transform: scale(.94) translateY(16px); } to { opacity: 1; transform: none; } }

        @media (max-width: 640px) {
          .pe-wish-backdrop { padding: 8px; }
          .pe-wish-card { border-radius: 20px; max-height: 94vh; }
          .pe-wish-head { padding: 16px 14px 12px; }
          .pe-wish-body { padding: 0 14px 16px; }
          .pe-wish-item { flex-wrap: wrap; }
          .pe-wish-info { flex: 1 1 120px; }
          .pe-wish-actions { width: 100%; justify-content: flex-end; }
        }

        @media (prefers-reduced-motion: reduce) {
          .pe-wish-backdrop, .pe-wish-card { animation: none; }
        }
      `}</style>

      <div
        className="pe-wish-card"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
        aria-modal="true"
        aria-label="পছন্দের তালিকা"
      >
        <div className="pe-wish-topline" />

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

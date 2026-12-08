import { ShoppingBag, X, Plus, Minus, Trash2, Sparkles, ShieldCheck } from "lucide-react";

export default function CartDrawer({
  isOpen,
  onClose,
  cartItems = [],
  onUpdateQty,
  onRemoveItem,
  onProceedCheckout,
}) {
  if (!isOpen) return null;

  const subtotal = cartItems.reduce(
    (sum, item) => sum + Number(item.price || 0) * Number(item.quantity || 1),
    0
  );

  const deliveryCharge = cartItems.length > 0 ? 60 : 0;
  const grandTotal = subtotal + deliveryCharge;

  return (
    <div
      className="fixed inset-0 z-[120] flex items-center justify-center p-4 sm:p-6 bg-slate-950/65 backdrop-blur-md transition-opacity"
      onClick={onClose}
    >
      {/* Centered Floating Premium Card */}
      <div
        onClick={(e) => e.stopPropagation()}
        className="cart-center-modal relative w-full max-w-2xl max-h-[88vh] flex flex-col rounded-3xl bg-[#fff8ea] border border-[#c9a04e] shadow-[0_28px_80px_-15px_rgba(2,6,23,0.55)] overflow-hidden"
      >
        {/* Top Accent Line */}
        <div className="h-1.5 w-full bg-gradient-to-r from-emerald-700 via-amber-400 to-emerald-600" />

        {/* Header */}
        <div className="flex items-center justify-between px-6 py-5 bg-gradient-to-r from-slate-950 via-emerald-950 to-slate-900 text-white border-b border-emerald-500/20">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-amber-400/15 border border-amber-400/40 flex items-center justify-center text-amber-300 shadow-inner">
              <ShoppingBag className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-xl sm:text-2xl font-black tracking-tight flex items-center gap-2.5">
                <span>আপনার শপিং ব্যাগ</span>
                <span className="text-xs sm:text-sm font-extrabold px-3 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-400/30">
                  {cartItems.length} টি পণ্য
                </span>
              </h2>
              <p className="text-xs sm:text-sm text-emerald-200/90 mt-1 flex items-center gap-1.5 font-medium">
                <Sparkles className="w-4 h-4 text-amber-400" />
                <span>১০০% খাঁটি ও প্রাকৃতিক অর্গানিক কালেকশন</span>
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="বন্ধ করুন"
            className="w-10 h-10 rounded-full bg-white/10 hover:bg-rose-500/20 text-slate-200 hover:text-rose-300 border border-white/10 flex items-center justify-center transition cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-6 bg-gradient-to-b from-[#fff8ea] to-[#fdf1d7]">
          {cartItems.length === 0 ? (
            <div className="py-12 px-4 text-center flex flex-col items-center justify-center">
              <div className="w-20 h-20 rounded-3xl bg-gradient-to-br from-emerald-100 to-amber-100 border border-emerald-200/80 flex items-center justify-center shadow-md mb-5">
                <ShoppingBag className="w-9 h-9 text-emerald-700" />
              </div>
              <h3 className="text-2xl font-black text-slate-900">
                আপনার ব্যাগটি এখন খালি
              </h3>
              <p className="text-base text-slate-600 max-w-sm mt-2 leading-relaxed">
                খাঁটি মধু, ঘি, চাল বা ডাল অর্ডার করতে পছন্দমতো পণ্য ব্যাগে যোগ করুন।
              </p>
              <button
                type="button"
                onClick={onClose}
                className="mt-6 px-7 py-3 rounded-full bg-gradient-to-r from-emerald-700 to-emerald-600 hover:from-emerald-800 hover:to-emerald-700 text-white font-bold text-base shadow-lg shadow-emerald-700/25 transition cursor-pointer"
              >
                পণ্য দেখুন
              </button>
            </div>
          ) : (
            <div className="space-y-4">
              {cartItems.map((item) => {
                const qty = Number(item.quantity || 1);
                const price = Number(item.price || 0);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-4 sm:p-5 rounded-2xl bg-[#fffdf7] border border-[#e3c783] shadow-sm hover:shadow-md hover:border-[#c49a4b] transition"
                  >
                    <div className="flex items-center gap-4 min-w-0">
                      {item.image ? (
                        <img
                          src={item.image}
                          alt={item.name}
                          className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border border-slate-100 shrink-0"
                        />
                      ) : (
                        <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-emerald-50 border border-emerald-100 flex items-center justify-center text-emerald-700 font-bold shrink-0">
                          PB
                        </div>
                      )}

                      <div className="min-w-0">
                        <h4 className="font-extrabold text-[#173d2b] text-lg sm:text-xl leading-snug truncate">
                          {item.name}
                        </h4>
                        <p className="text-base font-bold text-[#8a6420] mt-1">
                          {price > 0 ? `৳${price}` : "দাম ফোনে জানানো হবে"}{" "}
                          <span className="text-sm text-slate-500 font-semibold">
                            / {item.weight || "১ কেজি"}
                          </span>
                        </p>
                      </div>
                    </div>

                    <div className="flex items-center justify-between sm:justify-end gap-3 shrink-0">
                      <div className="flex items-center bg-slate-100 rounded-2xl p-1 border border-slate-200/80">
                        <button
                          type="button"
                          onClick={() => onUpdateQty?.(item.id, -1)}
                          className="w-8 h-8 rounded-xl bg-white hover:bg-emerald-50 text-slate-800 flex items-center justify-center shadow-2xs transition cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="px-3.5 text-base sm:text-lg font-black text-slate-900">
                          {qty}
                        </span>
                        <button
                          type="button"
                          onClick={() => onUpdateQty?.(item.id, 1)}
                          className="w-8 h-8 rounded-xl bg-white hover:bg-emerald-50 text-slate-800 flex items-center justify-center shadow-2xs transition cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>

                      <button
                        type="button"
                        onClick={() => onRemoveItem?.(item.id)}
                        className="p-2.5 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition cursor-pointer"
                        title="মুছে ফেলুন"
                      >
                        <Trash2 className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        {/* Footer Summary */}
        {cartItems.length > 0 && (
          <div className="px-6 py-5 bg-[#fff8ea] border-t border-[#e3c783]">
            <div className="space-y-2.5 text-base mb-5">
              <div className="flex justify-between text-[#6f5a2c] font-medium">
                <span>পণ্যের মূল্য</span>
                <span className="font-extrabold text-[#173d2b] text-lg">৳{subtotal}</span>
              </div>
              <div className="flex justify-between text-[#6f5a2c] font-medium">
                <span>ডেলিভারি চার্জ</span>
                <span className="font-extrabold text-[#173d2b] text-lg">৳{deliveryCharge}</span>
              </div>
              <div className="flex justify-between items-center pt-3 border-t border-dashed border-[#d9bd83]">
                <span className="font-black text-[#103d29] text-lg sm:text-xl">সর্বমোট</span>
                <span className="font-black text-[#8a6420] text-xl sm:text-2xl">৳{grandTotal}</span>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-2 text-sm font-semibold text-[#6f5a2c]">
                <ShieldCheck className="w-5 h-5 text-[#103d29] shrink-0" />
                <span>ক্যাশ অন ডেলিভারি সুবিধা</span>
              </div>

              <button
                type="button"
                onClick={onProceedCheckout}
                className="px-7 py-3.5 rounded-2xl bg-gradient-to-r from-[#d4aa5a] to-[#f1d99c] hover:from-[#f1d99c] hover:to-[#ffe9ad] text-[#3f2c0d] font-black text-base sm:text-lg shadow-lg shadow-amber-500/20 transition cursor-pointer"
              >
                অর্ডার সম্পন্ন করুন
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

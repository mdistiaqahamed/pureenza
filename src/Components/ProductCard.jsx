import { Plus, Check, ShieldCheck } from "lucide-react";
import { useState } from "react";

export default function ProductCard({ product, onAddToCart }) {
  const [added, setAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product);
    setAdded(true);
    setTimeout(() => setAdded(false), 1200);
  };

  return (
    <div className="group bg-white rounded-3xl border border-slate-100 p-4 hover:shadow-xl hover:shadow-slate-200/50 transition-all duration-300 relative flex flex-col justify-between">

      {/* Organic Badge */}
      <div className="absolute top-6 left-6 z-10 flex items-center gap-1 bg-emerald-50 border border-emerald-200/60 text-emerald-700 text-[11px] font-bold px-2.5 py-1 rounded-full">
        <ShieldCheck className="w-3.5 h-3.5" />
        <span>১০০% খাঁটি</span>
      </div>

      {/* Product Image */}
      <div className="relative w-full h-48 bg-slate-50 rounded-2xl overflow-hidden mb-4 flex items-center justify-center group-hover:scale-105 transition-transform duration-500">
        <img
          src={product.image || "https://placehold.co/400x400/png?text=PureBazar"}
          alt={product.name}
          className="object-cover h-full w-full"
        />
      </div>

      {/* Info */}
      <div>
        <span className="text-xs font-semibold text-slate-400 uppercase tracking-wider">
          {product.weight || "১ কেজি"}
        </span>
        <h3 className="text-base font-bold text-slate-800 mt-1 line-clamp-1 group-hover:text-emerald-700 transition">
          {product.name}
        </h3>

        {/* Price & Add Button */}
        <div className="flex items-center justify-between mt-4">
          <div>
            <span className="text-xl font-extrabold text-slate-900">
              ৳{product.price}
            </span>
            {product.originalPrice && (
              <span className="text-xs text-slate-400 line-through ml-2">
                ৳{product.originalPrice}
              </span>
            )}
          </div>

          <button
            onClick={handleAdd}
            className={`p-3 rounded-2xl transition-all duration-300 flex items-center gap-1 font-semibold text-sm cursor-pointer ${
              added
                ? "bg-emerald-700 text-white shadow-md shadow-emerald-200 scale-95"
                : "bg-slate-900 text-white hover:bg-emerald-700 shadow-md"
            }`}
          >
            {added ? (
              <>
                <Check className="w-4 h-4" />
                <span className="text-xs">যুক্ত হয়েছে</span>
              </>
            ) : (
              <>
                <Plus className="w-4 h-4" />
                <span className="hidden sm:inline">অর্ডার করুন</span>
              </>
            )}
          </button>
        </div>
      </div>
    </div>
  );
}

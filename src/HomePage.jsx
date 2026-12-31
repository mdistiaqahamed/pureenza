
import { useState, useEffect } from "react";
import "./App.css";

import Navbar from "./Components/Navbar";
import CartDrawer from "./Components/CartDrawer";
import CheckoutModal from "./Components/CheckoutModal";
import CardsSection from "./Components/CardsSection";
import useStoreProducts from "./useStoreProducts";
import useCustomer from "./customerAuth";
import DetailsModal from "./Components/DetailsModal";
import WishlistModal from "./Components/WishlistModal";
import AccountModal from "./Components/AccountModal";
import ReviewSection from "./Components/ReviewSection";
import SupportWidget from "./Components/SupportWidget";
import Footer from "./Components/Footer";

import {
  Sparkles,
  ChevronLeft,
  ChevronRight,
  ShoppingBag,
  ArrowRight,
  Leaf,
} from "lucide-react";

const WHATSAPP_NUMBER = "8801711773290";

/* Village House Illustration */
function VillageHouseIllustration() {
  return (
    <svg viewBox="0 0 520 270" className="h-full w-full" fill="none" aria-hidden="true">
      <g stroke="#C49A50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity=".72">
        <path d="M24 66q20-22 42 0q18-20 37 0M355 44q18-19 37 0q18-18 35 0" />
        <path d="M70 194V106m0 20q-44-28-29-64q38 16 29 64m0-10q39-43 57-20q-8 37-57 54" />
        <path d="M426 190V92m0 24q-39-25-25-57q35 15 25 57m0-8q35-39 53-18q-8 34-53 49" />
        <path d="M18 201q64-20 125-2t122 0t120 1t115-1" />
        <path d="M145 180v-91l105-66l110 66v91H145Z" />
        <path d="M124 92L250 7l129 85" />
        <path d="M139 88L250 19l116 69" />
        <path d="M169 83l81-51l83 51" />
        <path d="M178 180v-72h145v72M231 180v-49h39v49" />
        <path d="M240 131v49m20-49v49" />
        <path d="M185 112h14m109 0h14" />
        <path d="M25 218q100-28 200-3t270-2M44 233q110-29 211-4t235-2" />
      </g>
    </svg>
  );
}

/* Farmer and Cart Illustration */
function OxCartIllustration() {
  return (
    <svg viewBox="0 0 520 270" className="h-full w-full" fill="none" aria-hidden="true">
      <g stroke="#C49A50" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" opacity=".72">
        <path d="M10 198q90-22 170-2t165 0t165 0" />
        <path d="M25 217q100-26 190-5t280-1" />
        <path d="M405 160q8-62 2-110m-2 12q-49-41-67-9q28 29 67 9m0 0q-4-49 31-55q15 34-31 55" />
        <path d="M463 164q5-43 3-76m-2 12q-34-28-47-5q20 22 47 5" />
        <circle cx="287" cy="118" r="8" />
        <path d="M287 126l-5 35m4-23l-19 15m20-13l17 12m-22 10l-14 28m14-28l15 27" />
        <path d="M112 157q-5-28 20-34l36 5q16 7 18 29l-10 19h-48Z" />
        <path d="M126 128l-7-16m8 16l11-16m35 19l12-13" />
        <path d="M145 176v22m27-22v22m-51-19v18" />
        <path d="M187 156l33-2h72l-8 34h-61Z" />
        <circle cx="235" cy="193" r="12" />
        <circle cx="277" cy="193" r="12" />
        <path d="M235 181v24m-12-12h24m30-12v24m-12-12h24" />
      </g>
    </svg>
  );
}

/* Botanical Decoration */
function BotanicalBranch({ className = "" }) {
  return (
    <svg viewBox="0 0 180 250" className={className} fill="none" aria-hidden="true">
      <g stroke="#D6A43E" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" opacity=".9">
        <path d="M22 238Q77 160 85 18" />
        <path d="M48 199Q12 185 10 151Q44 151 48 199Z" />
        <path d="M49 198Q91 182 105 149Q69 143 49 198Z" />
        <path d="M62 160Q25 145 28 112Q62 117 62 160Z" />
        <path d="M65 155Q104 136 111 105Q77 103 65 155Z" />
        <path d="M76 111Q42 92 51 61Q83 73 76 111Z" />
        <path d="M78 107Q113 83 111 53Q82 62 78 107Z" />
        <path d="M85 60Q62 42 76 15Q100 32 85 60Z" />
      </g>
    </svg>
  );
}

/* Golden Wave */
function GoldenWaveDivider() {
  return (
    <svg viewBox="0 0 1600 65" preserveAspectRatio="none" className="h-7 w-full sm:h-9" aria-hidden="true">
      <path d="M0 35Q150 2 310 35T630 35Q800 2 970 35T1290 35T1600 32" stroke="#D9AD55" strokeWidth="2" fill="none" />
      <path d="M0 41Q150 8 310 41T630 41Q800 8 970 41T1290 41T1600 38" stroke="#F0D8A7" strokeWidth="1" fill="none" />
    </svg>
  );
}

/* =========================================
   PURE ENZA BRAND PHOTO BANNER
========================================= */

const BRAND_BANNER_CATEGORIES = [
  {
    name: "দেশি চাল",
    english: "PURE ENZA PREMIUM RICE",
    desc: "প্রতিদিনের খাবারে থাকুক বিশুদ্ধতার ছোঁয়া",
    images: [
      "/rice-brand/banner-khirkodom29.jpg",
      "/rice-brand/banner-khirkodom28.jpg",
      "/rice-brand/rice1.png.jpg",
      "/rice-brand/banner-nazirshah.jpg",
    ],
  },
  {
    name: "খাঁটি তেল",
    english: "PURE ENZA PREMIUM OIL",
    desc: "প্রাকৃতিক তেলের বিশুদ্ধতা ও গুণগত মান",
    images: ["/oil/musterdoil2.jpg", "/oil/oliveoil2.jpg"],
  },
  {
    name: "খাঁটি দুধ",
    english: "PURE ENZA MILK",
    desc: "প্রতিদিনের খাবারে পুষ্টির ছোঁয়া",
    images: ["/Milk/Milk.jpg"],
  },
  {
    name: "মহিষের ঘি",
    english: "PURE ENZA BUFFALO GHEE",
    desc: "ঐতিহ্যবাহী স্বাদ ও মনভোলানো সুবাস",
    images: ["/Buffalo/Buffalo..jpg"],
  },
  {
    name: "দেশি মরিচের গুঁড়া",
    english: "PURE ENZA RED CHILI",
    desc: "রান্নায় আনুন প্রাকৃতিক রং ও স্বাদ",
    images: ["/Redchili/redchili2.jpg"],
  },
  {
    name: "খাঁটি হলুদের গুঁড়া",
    english: "PURE ENZA TURMERIC",
    desc: "প্রাকৃতিক হলুদের সুবাস ও গুণ",
    images: ["/Turmeric/turmeric2.jpg"],
  },
  {
    name: "বগুড়ার ঐতিহ্যবাহী দই",
    english: "PURE ENZA BOGURA DOI",
    desc: "ঐতিহ্যের স্বাদ, প্রতিটি চামচে",
    images: ["/Doi/doi2.jpg"],
  },
  {
    name: "সিলেটের প্রিমিয়াম চা",
    english: "PURE ENZA PREMIUM TEA",
    desc: "প্রতিটি কাপে সতেজতার অনুভূতি",
    images: ["/Tea/Tea.png.jpg"],
  },
];

const BRAND_BANNER_SLIDES = BRAND_BANNER_CATEGORIES.flatMap(
  (category, categoryIndex) =>
    category.images.map((image, imageIndex) => ({
      ...category,
      image,
      categoryIndex,
      imageIndex,
    }))
);

/* Brand Photo Banner */
function BrandPhotoBanner() {
  const [active, setActive] = useState(0);
  const [failedImages, setFailedImages] = useState({});
  const slide = BRAND_BANNER_SLIDES[active];

  /* শুধু পরের স্লাইডের ছবি আগে থেকে লোড করি (সব একসাথে নয়, তাহলে শুরুতে ভারী হয়) */
  useEffect(() => {
    const next = BRAND_BANNER_SLIDES[(active + 1) % BRAND_BANNER_SLIDES.length];
    if (!next) return;
    const preload = new Image();
    preload.src = next.image;
    preload.decode?.().catch(() => {});
  }, [active]);

  useEffect(() => {
    const timer = setInterval(() => {
      setActive((current) => (current + 1) % BRAND_BANNER_SLIDES.length);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  const previous = () => {
    setActive((current) => (current - 1 + BRAND_BANNER_SLIDES.length) % BRAND_BANNER_SLIDES.length);
  };

  const next = () => {
    setActive((current) => (current + 1) % BRAND_BANNER_SLIDES.length);
  };

  return (
    <section className="px-3 py-7 sm:px-6 sm:py-10 lg:px-10">
      <div className="mx-auto max-w-[1450px]">
        <div className="mb-5 text-center sm:mb-7">
          <div className="flex items-center justify-center gap-3">
            <span className="h-px w-10 bg-[#C49A43] sm:w-16" />
            <span className="text-[10px] font-bold tracking-[.3em] text-[#A47D36] sm:text-xs">
              PURE ENZA BRAND COLLECTION
            </span>
            <span className="h-px w-10 bg-[#C49A43] sm:w-16" />
          </div>
          <p className="mt-2 text-sm text-[#8C754C] sm:text-base">
            বিশুদ্ধতা ও প্রাকৃতিক স্বাদের বিশ্বস্ত ঠিকানা
          </p>
        </div>

        <div className="relative isolate overflow-hidden rounded-[24px] border border-[#D9BC79] bg-gradient-to-br from-[#FFFDF5] via-[#F8EED8] to-[#EAD6AA] shadow-[0_18px_45px_rgba(73,52,20,.17)] sm:rounded-[32px]">
          <div className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-[#E8C56D]/35 blur-3xl" />
          <div className="pointer-events-none absolute -bottom-28 -left-20 h-72 w-72 rounded-full bg-[#D6B66F]/30 blur-3xl" />

          <div key={active} className="relative z-10 grid min-h-[430px] grid-cols-1 items-center gap-2 px-5 pb-20 pt-5 sm:min-h-[480px] sm:px-8 sm:pb-24 sm:pt-8 lg:min-h-[500px] lg:grid-cols-2 lg:gap-8 lg:px-20 lg:pb-24 lg:pt-12">
            <div className="brand-banner-copy order-2 text-center lg:order-1 lg:text-left">
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D1AD5B] bg-white/75 px-4 py-2 text-[10px] font-bold tracking-wider text-[#9A752F] shadow-sm sm:text-xs">
                <Sparkles size={15} /> PURE ENZA ORIGINAL PRODUCT
              </span>

              <p className="mt-5 text-xs font-bold tracking-[.18em] text-[#7a5a1f] sm:text-sm">
                {slide.english}
              </p>

              <h2 className="mt-3 text-3xl font-extrabold leading-tight text-[#103D29] sm:text-4xl lg:text-5xl">
                {slide.name}
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm text-[#786644] sm:text-lg lg:mx-0">
                {slide.desc}
              </p>

              <a href="#products" className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#103D29] px-7 py-3.5 text-sm font-bold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#18583B] hover:shadow-xl">
                পণ্য দেখুন <ArrowRight size={17} />
              </a>

              <div className="mt-7 flex items-center justify-center gap-2 lg:justify-start">
                <span className="h-[2px] w-8 bg-[#B58B3B]" />
                <span className="text-xs font-bold tracking-widest text-[#7a5a1f]">
                  PURE ENZA
                </span>
              </div>
            </div>

            <div className="brand-banner-image order-1 relative flex min-h-[230px] items-center justify-center lg:order-2 lg:min-h-[350px]">
              <div className="absolute h-[190px] w-[190px] rounded-full bg-white/60 blur-2xl sm:h-[290px] sm:w-[290px]" />

              {!failedImages[slide.image] ? (
                <img
                  key={slide.image}
                  src={slide.image}
                  alt={slide.name}
                  onError={() => setFailedImages((old) => ({ ...old, [slide.image]: true }))}
                  className="brand-banner-product relative z-10 h-[220px] w-[90%] rounded-2xl object-contain drop-shadow-[0_25px_22px_rgba(50,35,12,.30)] sm:h-[330px] lg:h-[370px]"
                />
              ) : (
                <div className="relative z-10 flex h-[220px] w-[90%] items-center justify-center rounded-2xl border border-dashed border-[#B58B3B] bg-white/60 p-5 text-center text-sm font-semibold text-[#103D29] sm:h-[330px]">
                  ছবিটি পাওয়া যায়নি: {slide.image}
                </div>
              )}

              <div className="absolute bottom-2 h-5 w-40 rounded-full bg-[#75521B]/25 blur-xl sm:w-56" />
            </div>
          </div>

          <button type="button" onClick={previous} aria-label="আগের ছবি" className="absolute bottom-3 left-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#D9B95F] bg-[#103D29] text-white shadow-lg transition hover:scale-110 sm:bottom-4 sm:left-6 sm:h-12 sm:w-12">
            <ChevronLeft size={23} />
          </button>

          <button type="button" onClick={next} aria-label="পরের ছবি" className="absolute bottom-3 right-3 z-20 flex h-9 w-9 items-center justify-center rounded-full border border-[#D9B95F] bg-[#103D29] text-white shadow-lg transition hover:scale-110 sm:bottom-4 sm:right-6 sm:h-12 sm:w-12">
            <ChevronRight size={23} />
          </button>

          <div className="absolute bottom-[20px] left-1/2 z-20 flex max-w-[calc(100%-112px)] -translate-x-1/2 items-center overflow-x-auto sm:bottom-[30px] sm:max-w-[calc(100%-170px)]" style={{ scrollbarWidth: "none" }}>
            {BRAND_BANNER_SLIDES.map((item, index) => (
              <button
                key={`${item.image}-${index}`}
                type="button"
                onClick={() => setActive(index)}
                aria-label={`${item.name} ছবি দেখুন`}
                aria-current={active === index ? "true" : undefined}
                className="group flex h-6 shrink-0 items-center justify-center"
                style={{ minWidth: 24 }}
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-300 ${
                    active === index ? "w-7 bg-[#103D29] sm:w-9" : "w-2 bg-[#B58B3B]/60 group-hover:bg-[#B58B3B]"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="text-xs font-semibold text-[#6f5320]">
            {String(active + 1).padStart(2, "0")}
          </span>
          <span className="h-px w-8 bg-[#C9A45D]" />
          <span className="text-xs font-semibold text-[#6f5320]">
            {String(BRAND_BANNER_SLIDES.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      <style>{`
        @keyframes pureBannerFloat {
          0%, 100% { transform: translateY(0) rotateX(0deg) rotateY(0deg); }
          50% { transform: translateY(-13px) rotateX(2deg) rotateY(-2deg); }
        }
        @keyframes pureBannerEnter {
          from { opacity: 0; transform: translateX(42px) scale(.94); filter: blur(5px); }
          to { opacity: 1; transform: translateX(0) scale(1); filter: blur(0); }
        }
        @keyframes pureBannerCopyEnter {
          from { opacity: 0; transform: translateX(-28px); filter: blur(3px); }
          to { opacity: 1; transform: translateX(0); filter: blur(0); }
        }
        .brand-banner-copy { animation: pureBannerCopyEnter .65s cubic-bezier(.22,.61,.36,1) both; }
        .brand-banner-image { animation: pureBannerEnter .75s cubic-bezier(.22,.61,.36,1) both; }
        .brand-banner-product { transform-style: preserve-3d; animation: pureBannerFloat 4s ease-in-out infinite; transition: filter .4s ease, transform .4s ease; }
        .brand-banner-product:hover { transform: scale(1.05); filter: drop-shadow(0 32px 25px rgba(50,35,12,.36)); }
        @media (prefers-reduced-motion: reduce) {
          .brand-banner-product, .brand-banner-copy, .brand-banner-image { animation: none; }
        }
      `}</style>
    </section>
  );
}

/* =========================================
   MAIN APP
========================================= */

export default function App() {
  const [cartItems, setCartItems] = useState([]);
  const [buyNowItems, setBuyNowItems] = useState(null);
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isCheckoutOpen, setIsCheckoutOpen] = useState(false);
  const [selectedCategory, setSelectedCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [toast, setToast] = useState(null);
  const products = useStoreProducts();
  const [wishlist, setWishlist] = useState([]);
  const [isWishlistOpen, setIsWishlistOpen] = useState(false);
  const [isAccountOpen, setIsAccountOpen] = useState(false);
  const customer = useCustomer(isAccountOpen || isCheckoutOpen);

  // অ্যাকাউন্ট ডিলিটের পর ফিরে এলে নিশ্চিতকরণ বার্তা
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get("accountDeleted") === "1") {
      setToast({ id: Date.now(), text: "আপনার অ্যাকাউন্ট ডিলিট হয়েছে" });
      window.history.replaceState(null, "", window.location.pathname);
    }
  }, []);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("peWishlist") || "[]");
      if (Array.isArray(saved)) {
        setWishlist(
          saved.filter((id) => typeof id === "number" || typeof id === "string")
        );
      }
    } catch {
      // ignore corrupt storage
    }
  }, []);

  useEffect(() => {
    try {
      localStorage.setItem("peWishlist", JSON.stringify(wishlist));
    } catch {
      // storage unavailable — wishlist still works for this visit
    }
  }, [wishlist]);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 2200);
    return () => clearTimeout(timer);
  }, [toast]);
  const [selectedProduct, setSelectedProduct] = useState(null);

  const addItemToState = (product, qty = 1) => {
    const safeQty = Math.max(1, Number(qty || 1));

    setCartItems((prev) => {
      const existing = prev.find((item) => item.id === product.id);

      if (existing) {
        return prev.map((item) =>
          item.id === product.id
            ? { ...item, quantity: item.quantity + safeQty }
            : item
        );
      }

      return [...prev, { ...product, quantity: safeQty }];
    });
  };

  const handleAddToCart = (product, qty = 1) => {
    if (product.inStock === false) {
      setToast({ id: Date.now(), text: `${product.name} এখন স্টক আউট` });
      return;
    }
    addItemToState(product, qty);
    setToast({ id: Date.now(), text: `${product.name} ব্যাগে যোগ হয়েছে` });
  };

  const handleDirectOrder = (product, qty = 1) => {
    if (product.inStock === false) {
      setToast({ id: Date.now(), text: `${product.name} এখন স্টক আউট` });
      return;
    }
    setBuyNowItems([{ ...product, quantity: Math.max(1, Number(qty || 1)) }]);
    setSelectedProduct(null);
    setIsCheckoutOpen(true);
  };

  const handleWhatsAppOrder = (product, qty = 1) => {
    const total = Number(product.price || 0) * Number(qty || 1);

    const message = `আসসালামু আলাইকুম, আমি অর্ডার করতে চাচ্ছি:
পণ্য: ${product.name}
পরিমাণ: ${qty} (${product.weight})
মোট মূল্য: ${total > 0 ? `৳${total}` : "জানাবেন"}`;

    window.open(
      `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`,
      "_blank",
      "noopener,noreferrer"
    );
  };

  const handleUpdateQty = (id, delta) => {
    setCartItems((prev) =>
      prev
        .map((item) =>
          item.id === id
            ? { ...item, quantity: item.quantity + delta }
            : item
        )
        .filter((item) => item.quantity > 0)
    );
  };

  const handleRemoveItem = (id) => {
    setCartItems((prev) => prev.filter((item) => item.id !== id));
  };

  const toggleWishlist = (product) => {
    const exists = wishlist.includes(product.id);

    setWishlist((prev) =>
      prev.includes(product.id)
        ? prev.filter((id) => id !== product.id)
        : [...prev, product.id]
    );

    setToast({
      id: Date.now(),
      text: exists
        ? `${product.name} পছন্দের তালিকা থেকে সরানো হয়েছে`
        : `${product.name} পছন্দের তালিকায় যোগ হয়েছে`,
    });
  };

  const wishlistProducts = products.filter((product) =>
    wishlist.includes(product.id)
  );

  const handleProceedCheckout = () => {
    setBuyNowItems(null);
    setIsCartOpen(false);
    setIsCheckoutOpen(true);
  };

  // অর্ডার হয়ে গেলে ব্যাগ খালি করি, কিন্তু রসিদ দেখাতে modal খোলা থাকে
  const handleOrderPlaced = () => {
    if (buyNowItems) setBuyNowItems(null);
    else setCartItems([]);
  };

  const closeCheckout = () => {
    setIsCheckoutOpen(false);
    setBuyNowItems(null);
  };

  const totalCartCount = cartItems.reduce(
    (sum, item) => sum + item.quantity,
    0
  );

  return (
    <div className="relative flex min-h-screen flex-col justify-between overflow-x-clip text-[#14261E]">
      <div
        className="pointer-events-none fixed inset-0 overflow-hidden"
        style={{
          background: "linear-gradient(180deg, #FFF9ED 0%, #FFF4E1 52%, #FFF8EB 100%)",
        }}
      >
        <div className="ambient-gold-orb absolute -top-24 left-1/4 h-96 w-96 rounded-full bg-[#C8A96A]/12 blur-3xl" />
        <div
          className="ambient-gold-orb absolute right-1/4 top-1/3 h-96 w-96 rounded-full bg-[#14261E]/8 blur-3xl"
          style={{ animationDelay: "2.2s" }}
        />
      </div>

      <div className="relative z-10 flex min-h-screen flex-col justify-between">
        <div>
          <Navbar
            products={products}
            cartCount={totalCartCount}
            onOpenCart={() => setIsCartOpen(true)}
            wishlistCount={wishlist.length}
            onOpenWishlist={() => setIsWishlistOpen(true)}
            onOpenAccount={() => setIsAccountOpen(true)}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            searchQuery={searchQuery}
            setSearchQuery={setSearchQuery}
          />

          <BrandPhotoBanner />

          <CartDrawer
            isOpen={isCartOpen}
            onClose={() => setIsCartOpen(false)}
            cartItems={cartItems}
            onUpdateQty={handleUpdateQty}
            onRemoveItem={handleRemoveItem}
            onProceedCheckout={handleProceedCheckout}
          />

          <CheckoutModal
            isOpen={isCheckoutOpen}
            onClose={closeCheckout}
            cartItems={buyNowItems || cartItems}
            totalPrice={(buyNowItems || cartItems).reduce(
              (sum, item) => sum + Number(item.price || 0) * item.quantity,
              0
            )}
            onOrderPlaced={handleOrderPlaced}
            customer={customer}
            onOpenAccount={() => {
              closeCheckout();
              setIsAccountOpen(true);
            }}
          />

          <DetailsModal
            key={selectedProduct?.id || "closed"}
            product={selectedProduct}
            onClose={() => setSelectedProduct(null)}
            onAddToCart={handleAddToCart}
            onDirectOrder={handleDirectOrder}
            onWhatsAppOrder={handleWhatsAppOrder}
          />

          <WishlistModal
            isOpen={isWishlistOpen}
            onClose={() => setIsWishlistOpen(false)}
            items={wishlistProducts}
            onRemove={toggleWishlist}
            onAddToCart={handleAddToCart}
            onBuyNow={handleDirectOrder}
            onBrowse={() => {
              setIsWishlistOpen(false);
              document.getElementById("products")?.scrollIntoView({
                behavior: "smooth",
                block: "start",
              });
            }}
          />

          <AccountModal
            isOpen={isAccountOpen}
            onClose={() => setIsAccountOpen(false)}
            customer={customer}
          />

          {/* =========================================
              PURE ENZA COMPACT HERO SECTION
          ========================================= */}

          <section
            id="home"
            className="pure-reference-hero relative isolate w-full overflow-hidden"
          >
            {/* Left Botanical Decoration */}
            <div className="pure-reference-corner-leaves pointer-events-none absolute -left-8 -top-5 z-0 h-24 w-32 opacity-70 sm:h-32 sm:w-40">
              <BotanicalBranch className="h-full w-full" />
            </div>

            {/* Right Botanical Decoration */}
            <div className="pure-reference-corner-leaves pointer-events-none absolute -right-8 -top-5 z-0 h-24 w-32 scale-x-[-1] opacity-70 sm:h-32 sm:w-40">
              <BotanicalBranch className="h-full w-full" />
            </div>

            <div className="relative mx-auto min-h-[230px] max-w-[1600px] px-4 pb-0 pt-3 sm:min-h-[255px] sm:px-6 sm:pt-4 lg:min-h-[265px]">

              {/* Left House */}
              <div className="pure-reference-illustration pointer-events-none absolute left-0 top-5 hidden h-[155px] w-[24%] lg:block">
                <VillageHouseIllustration />
              </div>

              {/* Right Farmer Cart */}
              <div className="pure-reference-illustration pointer-events-none absolute right-0 top-5 hidden h-[155px] w-[24%] lg:block">
                <OxCartIllustration />
              </div>

              {/* Center Content */}
              <div className="relative z-10 mx-auto max-w-[720px] text-center">

                {/* Label */}
                <div className="mx-auto inline-flex items-center gap-2 rounded-full border border-[#D7A83E] bg-[#FFF9EC] px-3 py-1">
                  <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[#B98B25] text-white">
                    <Leaf size={13} />
                  </span>

                  <span className="text-[10px] font-semibold text-[#302717] sm:text-xs">
                    ঘরোয়া ও প্রিমিয়াম কালেকশন
                  </span>
                </div>

                {/* Small Main Heading */}

<h1 className="mt-2 text-[20px] font-normal leading-[1.4] tracking-[0.2px] text-[#173D2B] sm:text-[27px] lg:text-[34px]">
  খাঁটি ও স্বাস্থ্যকর খাবার সরাসরি
  <br />
  <span className="font-normal">আপনার ঘরে</span>
</h1>


                {/* Small Description */}
                <p className="mx-auto mt-2 max-w-[620px] text-[10px] font-medium leading-[1.6] text-[#8B702F] sm:text-xs lg:text-[13px]">
                  খাঁটি চাল, তেল, ঘি, দুধ, মসলা ও দেশি দইসহ নিত্যপ্রয়োজনীয় প্রিমিয়াম পণ্য
                </p>

                <p className="mt-1 text-[10px] text-[#62543B] sm:text-xs">
                  অর্ডারের সেরা জায়গা।
                </p>

                {/* Gold Order Button */}
                <a
                  href="#products"
                  className="pure-reference-order-button mx-auto mt-3 inline-flex items-center gap-2 rounded-full border border-[#D7B45E] bg-gradient-to-r from-[#C99B3C] to-[#9B6D20] px-5 py-2 text-[11px] font-semibold text-white shadow-md transition duration-300 hover:-translate-y-0.5 hover:shadow-lg sm:px-6 sm:py-2.5 sm:text-xs"
                >
                  <ShoppingBag size={14} />
                  অর্ডার করুন এখনই
                  <ArrowRight size={14} />
                </a>
              </div>
            </div>

            {/* Compact Wave */}
            <div className="relative mx-auto max-w-[1600px] px-3">
              <GoldenWaveDivider />

              <div className="relative -mt-1 pb-1 text-center">
                <div className="flex items-center justify-center gap-1 text-[#71932C]">
                  <Leaf size={15} fill="#71932C" />
                </div>
              </div>
            </div>
          </section>

          {/* Product Section */}
          <CardsSection
            products={products}
            selectedCategory={selectedCategory}
            setSelectedCategory={setSelectedCategory}
            searchQuery={searchQuery}
            onSelectProduct={(prod) => setSelectedProduct(prod)}
            onQuickAdd={handleAddToCart}
            onBuyNow={handleDirectOrder}
            wishlist={wishlist}
            onToggleWishlist={toggleWishlist}
          />

          {/* Customer Reviews */}
          <ReviewSection />
        </div>

        {toast && (
          <div key={toast.id} role="status" className="pe-toast">✓ {toast.text}</div>
        )}

        {/* Support and Footer */}
        <SupportWidget />
        <Footer />
      </div>
    </div>
  );
}

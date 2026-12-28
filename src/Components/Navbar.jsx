
import { useEffect, useState } from "react";
import { DUMMY_PRODUCTS } from "./CardsSection";
import { scoreProducts } from "../searchUtils";
import {
  ArrowRight,
  Search,
  X,
  ShoppingBag,
  Home,
  Grid2X2,
  Phone,
  Star,
  Heart,
  Menu,
  UserRound,
} from "lucide-react";

// ==========================================
// PURE ENZA CATEGORY DATA
// ==========================================

const categories = [
  { name: "চাল", en: "Rice", id: "rice", art: "rice" },
  { name: "তেল", en: "Oil", id: "oil", art: "oil" },
  { name: "মরিচ", en: "Chili", id: "chili", art: "chili" },
  { name: "হলুদ", en: "Turmeric", id: "turmeric", art: "turmeric" },
  { name: "ঘি", en: "Ghee", id: "ghee", art: "ghee" },
  { name: "দুধ", en: "Milk", id: "milk", art: "milk" },
  { name: "দই", en: "Yogurt", id: "doi", art: "yogurt" },
  { name: "চা", en: "Tea", id: "tea", art: "tea" },
];

// ==========================================
// 3D PRODUCT ILLUSTRATIONS
// ==========================================

function ProductArt({ type }) {
  return (
    <svg
      viewBox="0 0 140 120"
      className="enza-product-art"
      role="img"
      aria-label={`${type} product illustration`}
      xmlns="http://www.w3.org/2000/svg"
    >
      <defs>
        <linearGradient id="gold" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF0A8" />
          <stop offset="45%" stopColor="#D9A52D" />
          <stop offset="100%" stopColor="#986313" />
        </linearGradient>

        <linearGradient id="cream" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFF9E8" />
          <stop offset="100%" stopColor="#D8B976" />
        </linearGradient>

        <linearGradient id="red" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FF8A65" />
          <stop offset="100%" stopColor="#A91F12" />
        </linearGradient>

        <linearGradient id="white" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#FFFFFF" />
          <stop offset="100%" stopColor="#D9E6D7" />
        </linearGradient>

        <filter id="shadow" x="-45%" y="-45%" width="190%" height="200%">
          <feGaussianBlur
            in="SourceAlpha"
            stdDeviation="2.8"
            result="blur"
          />
          <feOffset in="blur" dx="1" dy="6" result="offsetBlur" />
          <feComponentTransfer in="offsetBlur" result="softShadow">
            <feFuncA type="linear" slope=".24" />
          </feComponentTransfer>
          <feMerge>
            <feMergeNode in="softShadow" />
            <feMergeNode in="SourceGraphic" />
          </feMerge>
        </filter>
      </defs>

      {/* RICE */}
      {type === "rice" && (
        <g filter="url(#shadow)">
          <path
            d="M39 35 Q70 22 101 35 L109 99 Q70 116 31 99 Z"
            fill="url(#cream)"
            stroke="#AD8640"
            strokeWidth="2"
          />
          <path
            d="M39 35 Q70 45 101 35 L98 27 Q70 36 42 27 Z"
            fill="#D7B36E"
            stroke="#AD8640"
            strokeWidth="2"
          />
          <path
            d="M43 55 Q70 63 98 55"
            stroke="#B58B3B"
            strokeWidth="2"
          />
          <path
            d="M42 99 Q70 108 98 99"
            stroke="#B58B3B"
            strokeWidth="2"
          />
          <path
            d="M52 21 Q70 11 88 21 L99 29 Q70 40 41 29 Z"
            fill="#E7CC92"
            stroke="#AD8640"
            strokeWidth="2"
          />
          {[0, 1, 2, 3, 4, 5, 6].map((n) => (
            <ellipse
              key={n}
              cx={50 + n * 6}
              cy={25 + (n % 2) * 4}
              rx="3"
              ry="5"
              fill="#FFF7D8"
            />
          ))}
        </g>
      )}

      {/* OIL */}
      {type === "oil" && (
        <g filter="url(#shadow)">
          <path
            d="M57 24 H83 V35 L91 45 V99 Q70 110 49 99 V45 L57 35 Z"
            fill="url(#gold)"
            stroke="#A47720"
            strokeWidth="2"
          />
          <rect
            x="57"
            y="15"
            width="26"
            height="12"
            rx="3"
            fill="#B57B1B"
            stroke="#835414"
            strokeWidth="2"
          />
          <rect
            x="53"
            y="61"
            width="34"
            height="24"
            rx="5"
            fill="#FFF5D7"
            stroke="#B58B3B"
            strokeWidth="2"
          />
          <path
            d="M60 69 H80 M60 76 H76"
            stroke="#A57B30"
            strokeWidth="2"
          />
          <path
            d="M58 43 Q64 40 66 49 V95"
            stroke="#FFF5C5"
            strokeWidth="4"
            opacity=".8"
          />
        </g>
      )}

      {/* CHILI */}
      {type === "chili" && (
        <g filter="url(#shadow)">
          <path
            d="M42 32 Q30 52 44 77 Q59 103 79 91 Q102 77 88 49 Q76 29 58 35 Q54 19 45 22"
            fill="url(#red)"
            stroke="#A92315"
            strokeWidth="2"
          />
          <path
            d="M45 28 Q53 21 60 29"
            stroke="#246D35"
            strokeWidth="6"
          />
          <path
            d="M76 28 Q68 47 88 70 Q105 88 115 67 Q120 47 97 33"
            fill="#D93A20"
            stroke="#9E2417"
            strokeWidth="2"
          />
          <path
            d="M76 29 Q86 18 92 26"
            stroke="#246D35"
            strokeWidth="5"
          />
          <ellipse
            cx="65"
            cy="58"
            rx="4"
            ry="13"
            fill="#FFB19A"
            opacity=".5"
          />
        </g>
      )}

      {/* TURMERIC */}
      {type === "turmeric" && (
        <g filter="url(#shadow)">
          <path
            d="M29 89 Q35 67 50 79 L58 56 Q70 47 75 69 L91 58 Q105 61 98 82 L116 91 Q105 108 85 99 L70 109 L50 101 Z"
            fill="url(#gold)"
            stroke="#B47A19"
            strokeWidth="2"
          />
          <path
            d="M61 63 Q57 38 44 26 M70 63 Q82 33 98 26"
            stroke="#287443"
            strokeWidth="5"
          />
          <path
            d="M44 26 Q24 16 28 37 Q43 44 44 26 Z"
            fill="#70A66C"
          />
          <path
            d="M98 26 Q116 13 119 33 Q107 45 98 26 Z"
            fill="#70A66C"
          />
          <circle cx="108" cy="91" r="4" fill="#F9D45B" />
        </g>
      )}

      {/* SPICES */}
      {type === "spices" && (
        <g filter="url(#shadow)">
          <path
            d="M25 65 Q70 48 115 65 L104 103 Q70 117 36 103 Z"
            fill="url(#cream)"
            stroke="#A87B36"
            strokeWidth="2"
          />
          <path
            d="M25 65 Q70 78 115 65"
            fill="#D4A54D"
            stroke="#A87B36"
            strokeWidth="2"
          />
          <circle cx="51" cy="56" r="12" fill="#B83E21" />
          <circle cx="76" cy="48" r="13" fill="#D7A42E" />
          <circle cx="96" cy="58" r="12" fill="#54743C" />
          {[0, 1, 2, 3, 4, 5].map((n) => (
            <circle
              key={n}
              cx={46 + n * 9}
              cy={69 + (n % 2) * 5}
              r="3"
              fill="#6C3D1D"
            />
          ))}
        </g>
      )}

      {/* GHEE */}
      {type === "ghee" && (
        <g filter="url(#shadow)">
          <path
            d="M44 43 Q70 34 96 43 L100 91 Q70 109 40 91 Z"
            fill="url(#gold)"
            stroke="#A47720"
            strokeWidth="2"
          />
          <path
            d="M42 42 Q70 34 98 42 L95 32 Q70 25 45 32 Z"
            fill="#E6CA91"
            stroke="#A47720"
            strokeWidth="2"
          />
          <path
            d="M49 53 Q70 46 91 53"
            stroke="#FFF4B4"
            strokeWidth="5"
          />
          <rect
            x="49"
            y="17"
            width="42"
            height="13"
            rx="4"
            fill="#B58B3B"
            stroke="#8B651C"
            strokeWidth="2"
          />
        </g>
      )}

      {/* MILK */}
      {type === "milk" && (
        <g filter="url(#shadow)">
          <path
            d="M54 30 H86 V42 L95 53 V99 Q70 110 45 99 V53 L54 42 Z"
            fill="url(#white)"
            stroke="#A4B5A4"
            strokeWidth="2"
          />
          <rect
            x="56"
            y="17"
            width="28"
            height="14"
            rx="3"
            fill="#D8B56A"
            stroke="#A47720"
            strokeWidth="2"
          />
          <path
            d="M50 65 Q70 56 90 65 V85 Q70 93 50 85 Z"
            fill="#FFFDF0"
            stroke="#C8B77E"
            strokeWidth="2"
          />
          <path d="M57 73 H83" stroke="#A58A4F" strokeWidth="2" />
        </g>
      )}

      {/* HONEY */}
      {type === "honey" && (
        <g filter="url(#shadow)">
          <path
            d="M42 42 Q70 34 98 42 L102 91 Q70 110 38 91 Z"
            fill="url(#gold)"
            stroke="#9D671B"
            strokeWidth="2"
          />
          <rect
            x="43"
            y="29"
            width="54"
            height="14"
            rx="4"
            fill="#A56B19"
            stroke="#744713"
            strokeWidth="2"
          />
          <path
            d="M47 56 Q70 48 93 56"
            stroke="#FFF0A0"
            strokeWidth="5"
          />
          <path
            d="M109 25 Q116 37 109 43 Q102 37 109 25"
            fill="#E9AC25"
          />
        </g>
      )}

      {/* YOGURT */}
      {type === "yogurt" && (
        <g filter="url(#shadow)">
          <path
            d="M22 62 Q70 80 118 62 L104 99 Q70 117 36 99 Z"
            fill="url(#gold)"
            stroke="#A47720"
            strokeWidth="2"
          />
          <ellipse
            cx="70"
            cy="62"
            rx="48"
            ry="17"
            fill="#FFFDF1"
            stroke="#C9A45D"
            strokeWidth="2"
          />
          <path
            d="M39 59 Q70 48 101 59"
            stroke="#FFFFFF"
            strokeWidth="5"
          />
          <path
            d="M57 57 Q70 44 83 57"
            stroke="#E4D6B6"
            strokeWidth="3"
          />
          <path
            d="M91 45 Q103 32 109 45"
            stroke="#4B854B"
            strokeWidth="4"
          />
        </g>
      )}

      {/* TEA */}
      {type === "tea" && (
        <g filter="url(#shadow)">
          <path
            d="M29 58 H99 V85 Q95 106 64 106 Q33 106 29 85 Z"
            fill="url(#cream)"
            stroke="#A47720"
            strokeWidth="2"
          />
          <path
            d="M99 65 Q125 56 120 79 Q116 94 99 88"
            fill="none"
            stroke="#B58B3B"
            strokeWidth="7"
          />
          <ellipse
            cx="64"
            cy="58"
            rx="35"
            ry="10"
            fill="#8B4A1D"
            stroke="#A47720"
            strokeWidth="2"
          />
          <path
            d="M49 38 Q38 25 51 13 M70 38 Q58 22 72 8 M87 39 Q80 25 91 16"
            stroke="#D0B98B"
            strokeWidth="3"
            opacity=".8"
          />
          <path d="M38 110 H104" stroke="#B58B3B" strokeWidth="4" />
        </g>
      )}
    </svg>
  );
}

const CATEGORY_PHOTOS = {
  rice: "/category-cut/rice.webp",
  oil: "/category-cut/oil.webp",
  chili: "/category-cut/chili.webp",
  turmeric: "/category-cut/turmeric.webp",
  spices: "/category-cut/spices.webp",
  ghee: "/category-cut/ghee.webp",
  milk: "/category-cut/milk.webp",
  doi: "/category-cut/doi.webp",
  tea: "/category-cut/tea.webp",
};

// ==========================================
// MAIN NAVBAR
// ==========================================

const navItems = [
  { name: "হোম", href: "#home", icon: Home },
  { name: "দোকান", href: "#products", icon: Grid2X2 },
  { name: "রিভিউ", href: "#reviews", icon: Star },
  { name: "যোগাযোগ", href: "#contact", icon: Phone },
];

export default function Navbar({
  products = DUMMY_PRODUCTS,
  cartCount = 0,
  onOpenCart,
  wishlistCount = 0,
  onOpenWishlist,
  onOpenAccount,
  searchQuery = "",
  setSearchQuery,
  selectedCategory = "all",
  setSelectedCategory,
}) {
  const [suggestOpen, setSuggestOpen] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  // এখন কোন অংশে আছি — উপরের menu-তে সেটা হাইলাইট হয়
  const [activeNav, setActiveNav] = useState("#home");
  useEffect(() => {
    const spy = () => {
      let current = "#home";
      navItems.forEach((item) => {
        const el = document.getElementById(item.href.slice(1));
        if (el && el.getBoundingClientRect().top <= 170) current = item.href;
      });
      setActiveNav(current);
    };
    window.addEventListener("scroll", spy, { passive: true });
    spy();
    return () => window.removeEventListener("scroll", spy);
  }, []);

  const suggestions = (() => {
    const scores = scoreProducts(products, searchQuery);
    if (!scores) return null;
    return products.filter((p) => scores.has(p.id)).sort(
      (a, b) => scores.get(b.id) - scores.get(a.id)
    );
  })();

  const goToProducts = () => {
    setSuggestOpen(false);
    document.getElementById("products")?.scrollIntoView({ behavior: "smooth", block: "start" });
  };

  const handleCategoryClick = (category) => {
    setSelectedCategory?.(category);

    document.getElementById("products")?.scrollIntoView({
      behavior: "smooth",
      block: "start",
    });
  };

  return (
    <>
      <style>{`
        .enza-category-card {
          position: relative;
          transform-style: preserve-3d;
          transition:
            transform .45s cubic-bezier(.2,.8,.2,1),
            box-shadow .4s ease,
            border-color .4s ease;
        }

        .enza-category-card:hover {
          transform: translateY(-7px) rotateX(5deg) scale(1.025);
          box-shadow:
            0 16px 25px rgba(100,70,25,.22),
            inset 0 1px 0 rgba(255,255,255,.85);
          z-index: 5;
        }

        .enza-product-art {
          width: 100%;
          height: 110px;
          max-width: 128px;
          overflow: visible;
          filter:
            drop-shadow(0 10px 7px rgba(75,48,12,.22))
            saturate(1.08);
          animation: enzaProductFloat 3.8s ease-in-out infinite;
          transition:
            transform .45s cubic-bezier(.2,.8,.2,1),
            filter .45s ease;
        }

        .enza-category-card:hover .enza-product-art {
          transform: translateY(-3px) scale(1.13) rotate(-3deg);
          filter:
            drop-shadow(0 13px 9px rgba(65,42,12,.28))
            saturate(1.18);
        }

        .enza-category-card:nth-child(even) .enza-product-art {
          animation-delay: .7s;
        }

        .enza-category-card:nth-child(3n) .enza-product-art {
          animation-delay: 1.2s;
        }

        @keyframes enzaProductFloat {
          0%, 100% {
            transform: translateY(0);
          }
          50% {
            transform: translateY(-5px);
          }
        }

        .enza-category-card.active {
          background: linear-gradient(145deg,#174D35,#092E1E);
          border: 2px solid #D7AC39;
          box-shadow:
            0 8px 24px rgba(16,61,41,.22),
            inset 0 0 18px rgba(255,220,130,.12);
        }

        .enza-category-card.active::after {
          content: "";
          position: absolute;
          bottom: -6px;
          left: 35%;
          width: 30%;
          height: 5px;
          border-radius: 50%;
          background: #E4BD51;
          box-shadow: 0 0 12px #D9AC32;
        }

        .enza-scroll::-webkit-scrollbar {
          display: none;
        }

        .enza-scroll {
          scrollbar-width: none;
        }

        @media (prefers-reduced-motion: reduce) {
          .enza-product-art {
            animation: none;
          }

          .enza-category-card {
            transition: none;
          }
        }
      `}</style>

      {/* HEADER — OHSOGO স্টাইল: বাঁয়ে মেনু, মাঝে লোগো, ডানে সার্চ ও ব্যাগ */}
      <header className="sticky top-0 z-[95] w-full border-b border-[#E8D7A8] bg-[#FFF8E6]">
        <div className="relative mx-auto flex h-14 sm:h-[68px] max-w-[1400px] items-center justify-between px-2 sm:px-6">
          <div className="flex items-center gap-1">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="মেনু খুলুন"
              className="flex h-10 w-10 items-center justify-center rounded-full text-[#103D29] transition hover:bg-[#F3E4B8]"
            >
              <Menu className="h-6 w-6" />
            </button>

            {/* বাংলা / English (controls.js এখানে বসায়) */}
            <div className="pe-lang-slot flex items-center" />
          </div>

          <a
            href="#home"
            aria-label="Pure Enza হোম"
            className="absolute left-1/2 flex -translate-x-1/2 items-center gap-2"
          >
            <img
              src="/pure-enza-golden-logo-transparent.png"
              alt=""
              className="hidden min-[400px]:block h-7 w-auto sm:h-10 object-contain"
            />
            <span className="font-serif text-[18px] sm:text-[28px] font-bold leading-none tracking-tight text-[#103D29]">
              PURE Enza
            </span>
          </a>

          <div className="flex items-center gap-0.5 sm:gap-1.5">
            <button
              type="button"
              onClick={() => setSearchOpen((open) => !open)}
              aria-label="পণ্য খুঁজুন"
              aria-expanded={searchOpen}
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#103D29] transition hover:bg-[#F3E4B8]"
            >
              {searchOpen ? <X className="h-[22px] w-[22px]" /> : <Search className="h-[22px] w-[22px]" />}
            </button>

            <button
              type="button"
              onClick={onOpenAccount}
              aria-label="আমার অ্যাকাউন্ট"
              className="flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#103D29] transition hover:bg-[#F3E4B8]"
            >
              <UserRound className="h-[22px] w-[22px]" />
            </button>

            <button
              type="button"
              onClick={onOpenCart}
              aria-label={`ব্যাগ (${cartCount})`}
              className="relative flex h-9 w-9 sm:h-10 sm:w-10 items-center justify-center rounded-full text-[#103D29] transition hover:bg-[#F3E4B8]"
            >
              <ShoppingBag className="h-[22px] w-[22px]" />
              <span
                key={cartCount}
                aria-hidden="true"
                className="absolute right-0 top-0 flex h-[18px] min-w-[18px] items-center justify-center rounded-full bg-[#103D29] px-1 text-[10px] font-bold text-white"
              >
                {cartCount}
              </span>
            </button>
          </div>
        </div>

        {/* সার্চ — আইকনে চাপলে নামে */}
        {searchOpen && (
          <div className="border-t border-[#ECE8DC] bg-[#FFF8E6] px-3 pb-3 pt-2 sm:px-6">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                setSearchOpen(false);
                goToProducts();
              }}
              className="relative mx-auto w-full max-w-[640px]"
            >
              <div className="flex items-center rounded-full border border-[#E4D0A0] bg-[#FBF1D8] pl-4 pr-1.5 focus-within:border-[#103D29] focus-within:bg-[#FFFDF5]">
                <Search className="h-4 w-4 shrink-0 text-[#6b7a70]" />
                <input
                  type="text"
                  autoFocus
                  value={searchQuery}
                  onChange={(e) => {
                    setSearchQuery?.(e.target.value);
                    setSuggestOpen(true);
                  }}
                  onFocus={() => setSuggestOpen(true)}
                  onBlur={() => setTimeout(() => setSuggestOpen(false), 150)}
                  autoComplete="off"
                  placeholder="পণ্য খুঁজুন..."
                  className="min-w-0 flex-1 bg-transparent px-3 py-2.5 text-sm font-medium text-[#14261E] outline-none placeholder:text-[#8a958d]"
                />
                {searchQuery && (
                  <button
                    type="button"
                    onClick={() => setSearchQuery?.("")}
                    aria-label="মুছুন"
                    className="mr-1 rounded-full p-1.5 text-[#6b7a70] hover:bg-[#EBD79F]"
                  >
                    <X className="h-4 w-4" />
                  </button>
                )}
                <button
                  type="submit"
                  className="shrink-0 rounded-full bg-[#103D29] px-4 py-2 text-xs font-bold text-white transition hover:bg-[#0b2c1e]"
                >
                  খুঁজুন
                </button>
              </div>

              {/* লাইভ সাজেশন — Banglish / বানান ভুল / সম্পর্কিত শব্দেও কাজ করে */}
              {suggestOpen && suggestions && (
                <div
                  className="absolute left-0 right-0 top-full z-[120] mt-2 overflow-hidden rounded-2xl border border-[#E4D0A0] bg-[#FFF8E6] shadow-[0_18px_40px_-16px_rgba(16,61,41,0.35)]"
                  onMouseDown={(e) => e.preventDefault()}
                >
                  {suggestions.length > 0 ? (
                    <>
                      <ul className="max-h-[320px] overflow-y-auto py-1">
                        {suggestions.slice(0, 6).map((product) => (
                          <li key={product.id}>
                            <button
                              type="button"
                              onClick={() => {
                                setSearchQuery?.(product.name);
                                setSearchOpen(false);
                                goToProducts();
                              }}
                              className="flex w-full items-center gap-3 px-3 py-2 text-left transition-colors hover:bg-[#F3E4B8]"
                            >
                              <img
                                src={product.image}
                                alt=""
                                className="h-10 w-10 shrink-0 rounded-lg border border-[#E4D0A0] object-cover"
                              />
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm font-bold text-[#103D29]">{product.name}</span>
                                <span className="block text-[11px] font-medium text-[#6b7a70]">{product.weight}</span>
                              </span>
                              <ArrowRight className="h-4 w-4 shrink-0 text-[#6b7a70]" />
                            </button>
                          </li>
                        ))}
                      </ul>
                      <button
                        type="button"
                        onClick={() => {
                          setSearchOpen(false);
                          goToProducts();
                        }}
                        className="w-full border-t border-[#E4D0A0] bg-[#FBF1D8] px-3 py-2 text-xs font-bold text-[#103D29] hover:bg-[#EBD79F]"
                      >
                        সব ফলাফল দেখুন ({suggestions.length})
                      </button>
                    </>
                  ) : (
                    <div className="px-4 py-4 text-center text-sm text-[#6b7a70]">
                      কোনো পণ্য পাওয়া যায়নি। অন্য নামে চেষ্টা করুন, যেমন: chal, tel, morich, holud, ghee
                    </div>
                  )}
                </div>
              )}
            </form>
          </div>
        )}
      </header>

      {/* মেনু ড্রয়ার (বাঁ দিক থেকে) */}
      {menuOpen && (
        <div className="fixed inset-0 z-[130]" role="dialog" aria-modal="true" aria-label="মেনু">
          <button
            type="button"
            aria-label="মেনু বন্ধ করুন"
            onClick={() => setMenuOpen(false)}
            className="absolute inset-0 bg-black/45"
          />
          <aside className="absolute left-0 top-0 flex h-full w-[84%] max-w-[320px] flex-col overflow-y-auto bg-gradient-to-b from-[#FFFDF5] to-[#FBF0D0] shadow-2xl">
            <div className="flex items-center justify-between border-b border-[#E4D0A0] px-4 py-3">
              <span className="font-serif text-xl font-bold text-[#103D29]">PURE Enza</span>
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="বন্ধ করুন"
                className="flex h-9 w-9 items-center justify-center rounded-full text-[#103D29] hover:bg-[#F3E4B8]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav aria-label="Main menu" className="px-2 py-2">
              {navItems.map((item) => {
                const Icon = item.icon;
                const active = activeNav === item.href;
                return (
                  <a
                    key={item.name}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    aria-current={active ? "page" : undefined}
                    className={`flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-bold transition ${
                      active ? "bg-[#103D29] text-white" : "text-[#14261E] hover:bg-[#F3E4B8]"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                    {item.name}
                  </a>
                );
              })}
            </nav>

            <div className="border-t border-[#E4D0A0] px-4 pb-1 pt-3 text-[11px] font-bold uppercase tracking-widest text-[#6b7a70]">
              পণ্যের ধরন
            </div>
            <div className="grid grid-cols-2 gap-2 px-3 py-2">
              {categories.map((category) => (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => {
                    setMenuOpen(false);
                    handleCategoryClick(category.id);
                  }}
                  className="rounded-xl border border-[#E4D0A0] px-3 py-2.5 text-left text-sm font-bold text-[#103D29] transition hover:border-[#103D29] hover:bg-[#F3E4B8]"
                >
                  {category.name}
                </button>
              ))}
            </div>

            <div className="mt-auto space-y-1 border-t border-[#E4D0A0] px-2 py-3">
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenAccount?.();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-bold text-[#14261E] hover:bg-[#F3E4B8]"
              >
                <UserRound className="h-5 w-5" /> লগইন / আমার অ্যাকাউন্ট
              </button>
              <button
                type="button"
                onClick={() => {
                  setMenuOpen(false);
                  onOpenWishlist?.();
                }}
                className="flex w-full items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-bold text-[#14261E] hover:bg-[#F3E4B8]"
              >
                <Heart className="h-5 w-5" /> পছন্দের তালিকা
                {wishlistCount > 0 && (
                  <span className="ml-auto rounded-full bg-[#103D29] px-2 py-0.5 text-[11px] text-white">{wishlistCount}</span>
                )}
              </button>
              <a
                href="tel:+8801711773290"
                className="flex items-center gap-3 rounded-xl px-3 py-3 text-[15px] font-bold text-[#14261E] hover:bg-[#F3E4B8]"
              >
                <Phone className="h-5 w-5" /> +880 1711-773290
              </a>
            </div>
          </aside>
        </div>
      )}

      {/* COMPACT 3D CATEGORY MENU */}
      <section className="relative z-30 bg-gradient-to-b from-[#FFF8E6] to-[#FBEFD0] border-b border-[#E8D7A8]">
        <div className="max-w-[1600px] mx-auto px-3 sm:px-6 py-2 sm:py-3">
          <div className="text-center mb-2 sm:mb-3">
            <div className="inline-flex items-center gap-3">
              <span className="h-px w-8 sm:w-16 bg-[#C9A45D]" />

              <span className="text-[#7a5a1f] text-xs font-bold tracking-[.25em]">
                PURE ENZA COLLECTION
              </span>

              <span className="h-px w-8 sm:w-16 bg-[#C9A45D]" />
            </div>

            <h2 className="text-[#103D29] text-xl sm:text-2xl font-bold mt-2">
              আমাদের পণ্যের সম্ভার
            </h2>
          </div>

          <nav
            aria-label="Product categories"
            className="enza-scroll flex lg:grid lg:grid-cols-8 gap-2 sm:gap-2.5 overflow-x-auto items-stretch pb-1 lg:pb-0"
          >
            {categories.map((category) => {
              const active = selectedCategory === category.id;

              return (
                <button
                  key={category.id}
                  type="button"
                  onClick={() => handleCategoryClick(category.id)}
                  aria-pressed={active}
                  aria-label={`${category.name} (${category.en})`}
                  title={`${category.name} · ${category.en}`}
                  className={`enza-category-card enza-cut-card shrink-0 w-[104px] sm:w-full flex items-center justify-center ${
                    active ? "active" : ""
                  }`}
                >
                  <div className="w-full flex items-center justify-center">
                    {CATEGORY_PHOTOS[category.id] ? (
                      <img
                        src={CATEGORY_PHOTOS[category.id]}
                        alt=""
                        width="116"
                        height="116"
                        fetchPriority="high"
                        className={`enza-product-photo enza-photo-${category.id}`}
                      />
                    ) : (
                      <ProductArt type={category.art} />
                    )}
                  </div>
                </button>
              );
            })}
          </nav>
        </div>
      </section>

      {/* BOTTOM NAVIGATION (আগের মতোই নিচে ফিক্সড) */}
      <div className="md:hidden fixed bottom-0 left-0 right-0 z-[100] bg-[#FFF8E6] border-t border-[#E8D7A8] shadow-[0_-5px_20px_rgba(16,61,41,0.08)]">
        <div className="max-w-[1600px] mx-auto px-2 sm:px-5 py-2">
          <nav className="flex items-center justify-between gap-1 sm:gap-2 overflow-x-auto">
            {navItems.map((item) => {
              const Icon = item.icon;

              return (
                <a
                  key={item.name}
                  href={item.href}
                  className={`flex flex-col sm:flex-row items-center justify-center gap-1 sm:gap-2 px-2 sm:px-4 py-2 sm:py-2.5 rounded-xl whitespace-nowrap text-[12px] sm:text-sm font-bold transition-all ${
                    "text-[#14261E] hover:bg-[#103D29] hover:text-white"
                  }`}
                >
                  <Icon className="w-5 h-5 sm:w-6 sm:h-6 shrink-0" />
                  {item.name}
                </a>
              );
            })}
          </nav>
        </div>
      </div>
    </>
  );
}

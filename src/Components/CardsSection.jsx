
import { useMemo, useState } from "react";
import { scoreProducts } from "../searchUtils";
import {
  ShoppingBag,
  Star,
  Leaf,
  Search,
  Wheat,
  Milk,
  Droplets,
  Coffee,
  Flame,
  Zap,
  Heart,
} from "lucide-react";

/* =========================================
   PRODUCT DATABASE
========================================= */

const IMAGE_PRODUCTS = [
  { id: 1, name: "খির কাটারি চাল", category: "rice", image: "/card/singlerice3.jpg", weight: "১ কেজি", price: 150, originalPrice: 180, inStock: false },
  { id: 2, name: "মালাই নাজির শাহ চাল", category: "rice", image: "/card/nazirshah.jpg", weight: "১ কেজি", price: 135, originalPrice: 160, inStock: false },
  { id: 3, name: "খির কদম ২৯ চাল", category: "rice", image: "/card/khirkodom29.jpg", weight: "১ কেজি", price: 145, originalPrice: 175, inStock: false },
  { id: 4, name: "খির কদম ২৮ চাল", category: "rice", image: "/card/khirkodom28.jpg", weight: "১ কেজি", price: 145, originalPrice: 175, inStock: false },
  { id: 5, name: "সরিষার তেল", category: "oil", image: "/card/cardoil.jpg", weight: "১ লিটার", price: 360, originalPrice: 420, inStock: false },
  { id: 6, name: "অলিভ অয়েল", category: "oil", image: "/card/oliveoil.jpg", weight: "১ লিটার", price: 1250, originalPrice: 1450, inStock: false },
  { id: 7, name: "কাশ্মীরি মরিচের গুঁড়া", category: "chili", image: "/card/singlechilli.jpg", weight: "৫০০ গ্রাম", price: 450, originalPrice: 500, inStock: false },
  { id: 8, name: "হলুদের গুঁড়া", category: "turmeric", image: "/card/singleturmeric.jpg", weight: "৫০০ গ্রাম", price: 280, originalPrice: 320, inStock: false },
  { id: 9, name: "মহিষের দুধের ঘি", category: "ghee", image: "/card/singleghee.jpg", weight: "১ লিটার", price: 1850, originalPrice: 2100 },
  { id: 10, name: "মহিষের দুধ", category: "milk", image: "/card/bufalomilk.jpg", weight: "৫০০ মিলি", price: 120, originalPrice: 140, inStock: false },
  { id: 11, name: "বগুড়ার দই", category: "doi", image: "/card/singledoi.jpg", weight: "১ লিটার", price: 320, originalPrice: 360 },
  { id: 12, name: "প্রিমিয়াম চা", category: "tea", image: "/card/singletea.jpg", weight: "৫০০ গ্রাম", price: 380, originalPrice: 430, inStock: false },
];

// একটি পণ্যকে সাইটের কার্ড/ডিটেইলস-এর পূর্ণ রূপে সাজায় (কোডের তালিকা ও ডাটাবেস — দুই জায়গার পণ্যের জন্যই)
export const buildStoreProduct = (product) => ({
  ...product,
  rating: "4.8",
  reviewCount: 0,
  brand: "Pure Enza",
  origin: "বাংলাদেশ",
  images: [product.image],
  description: `${product.name} — Pure Enza Natural Foods-এর বাছাই করা খাঁটি পণ্য।`,
  features: [
    "বাছাইকৃত মানসম্মত উপাদান",
    "যত্নসহকারে প্যাকেজিং",
    "কোনো কৃত্রিম রং বা প্রিজারভেটিভ নেই",
  ],
  usageTable: [],
  storageTips: ["শুকনো ও পরিষ্কার স্থানে সংরক্ষণ করুন।"],
  keywords: [product.category, product.name],
});

export const DUMMY_PRODUCTS = IMAGE_PRODUCTS.map(buildStoreProduct);

/* =========================================
   CATEGORIES
========================================= */

const CATEGORIES = [
  { id: "all", name: "সব পণ্য", Icon: Leaf },
  { id: "rice", name: "চাল", Icon: Wheat },
  { id: "ghee", name: "ঘি", Icon: Milk },
  { id: "spices", name: "মসলা", Icon: Flame },
  { id: "oil", name: "তেল", Icon: Droplets },
  { id: "milk", name: "দুধ", Icon: Milk },
  { id: "doi", name: "দই", Icon: Milk },
  { id: "tea", name: "চা", Icon: Coffee },
];

/* =========================================
   PRODUCT CARD
========================================= */

function ProductCard({
  product,
  onSelectProduct,
  onQuickAdd,
  onBuyNow,
  isWishlisted = false,
  onToggleWishlist,
}) {
  const [imageError, setImageError] = useState(false);
  const savePercent =
    product.originalPrice > product.price
      ? Math.round(
          ((product.originalPrice - product.price) / product.originalPrice) * 100
        )
      : 0;

  return (
    <article
      className={`pe-product-card${product.inStock === false ? " pe-soldout" : ""}`}
      onClick={() => onSelectProduct?.(product)}
    >
      <div className="pe-product-badge">
        <Leaf size={13} />
        <span>PURE ENZA</span>
      </div>

      <div className="pe-image-area">
        {product.inStock === false && <span className="pe-soldout-badge">স্টক আউট</span>}
        {!imageError ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            decoding="async"
            className="pe-product-image"
            onError={() => setImageError(true)}
          />
        ) : (
          <div className="pe-image-error">
            <Leaf size={30} />
            <span>Image not found</span>
            <small>{product.image}</small>
          </div>
        )}

        <button
          type="button"
          className={`pe-wish-btn${isWishlisted ? " active" : ""}`}
          aria-label={
            isWishlisted
              ? "পছন্দের তালিকা থেকে সরান"
              : "পছন্দের তালিকায় যোগ করুন"
          }
          aria-pressed={isWishlisted}
          title={isWishlisted ? "পছন্দের তালিকায় আছে" : "পছন্দের তালিকায় যোগ করুন"}
          onClick={(event) => {
            event.stopPropagation();
            onToggleWishlist?.(product);
          }}
        >
          <Heart size={17} fill={isWishlisted ? "currentColor" : "none"} />
        </button>
      </div>

      <div className="pe-product-info">
        <h3>{product.name}</h3>

        <p className="pe-product-weight">{product.weight}</p>

        <div className="pe-product-rating">
          <div className="pe-stars">
            {[1, 2, 3, 4, 5].map((number) => (
              <Star key={number} size={13} fill="currentColor" />
            ))}
          </div>
          <span>{product.rating}</span>
        </div>

        <div className="pe-product-price">
          {product.price > 0 ? (
            <>
              <strong>৳{product.price.toLocaleString("en-US")}</strong>
              {product.originalPrice > product.price && (
                <del>৳{product.originalPrice.toLocaleString("en-US")}</del>
              )}
              {savePercent > 0 && (
                <span className="pe-save-badge">-{savePercent}%</span>
              )}
            </>
          ) : (
            <span className="pe-price-contact">
              দাম জানতে যোগাযোগ করুন
            </span>
          )}
        </div>

        <div className="pe-card-actions">
          {product.inStock === false ? (
            <button type="button" className="pe-soldout-button" disabled onClick={(event) => event.stopPropagation()}>
              <span>স্টক আউট</span>
            </button>
          ) : (
            <>
              <button
                type="button"
                className="pe-buy-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onBuyNow?.(product, 1);
                }}
              >
                <Zap size={15} />
                <span>এখনই কিনুন</span>
              </button>

              <button
                type="button"
                className="pe-cart-button"
                onClick={(event) => {
                  event.stopPropagation();
                  onQuickAdd?.(product, 1);
                }}
              >
                <ShoppingBag size={15} />
                <span>কার্টে যোগ করুন</span>
              </button>
            </>
          )}
        </div>
      </div>
    </article>
  );
}

/* =========================================
   MAIN COMPONENT
========================================= */

export default function CardsSection({
  products = DUMMY_PRODUCTS,
  searchQuery = "",
  selectedCategory = "all",
  setSelectedCategory,
  onSelectProduct,
  onQuickAdd,
  onBuyNow,
  wishlist = [],
  onToggleWishlist,
}) {
  const [localCategory, setLocalCategory] = useState("all");

  const activeCategory = setSelectedCategory
    ? selectedCategory
    : localCategory;

  const activeSearch = searchQuery || "";

  const updateCategory = (value) => {
    if (setSelectedCategory) {
      setSelectedCategory(value);
    } else {
      setLocalCategory(value);
    }
  };

  const filteredProducts = useMemo(() => {
    // বাংলা / Banglish / বানান ভুল / সম্পর্কিত শব্দ — সবই ধরে
    const scores = scoreProducts(products, activeSearch);

    const list = products.filter((product) => {
      const matchesCategory =
        !!scores || // সার্চ করলে ক্যাটাগরি ফিল্টার বাদ — সব পণ্যের মধ্যে খোঁজে
        activeCategory === "all" ||
        product.category === activeCategory ||
        (activeCategory === "spices" && ["chili", "turmeric"].includes(product.category));

      const matchesSearch = !scores || scores.has(product.id);

      return matchesCategory && matchesSearch;
    });

    // সবচেয়ে মিল থাকা পণ্য আগে
    return scores
      ? [...list].sort((a, b) => (scores.get(b.id) || 0) - (scores.get(a.id) || 0))
      : list;
  }, [products, activeCategory, activeSearch]);

  return (
    <section className="pe-products-section" id="products">
      <style>{`

        .pe-products-section {
          width: 100%;
          padding: 38px 0 65px;
          background: linear-gradient(180deg, #fffaf0, #fff1d9);
        }

        .pe-container {
          max-width: 1600px;
          width: 100%;
          padding: 0 28px;
          margin: auto;
        }

        /* SECTION HEADING */

        .pe-section-heading {
          text-align: center;
          margin-bottom: 28px;
        }

        .pe-heading-decoration {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 15px;
          color: #b88a31;
          margin-bottom: 10px;
        }

        .pe-heading-decoration span {
          width: 70px;
          height: 1px;
          background: #d9b66e;
        }

        .pe-section-heading h2 {
          color: #073d28;
          font-size: clamp(21px, 2.2vw, 29px);
          font-weight: 500;
          letter-spacing: .3px;
        }

        .pe-section-heading h2 span {
          color: #b68a31;
          font-weight: 500;
        }

        .pe-section-heading p {
          margin-top: 7px;
          color: #817052;
          font-size: 12px;
          font-weight: 400;
        }

        /* CATEGORY FILTER */

        .pe-category-list {
          display: flex;
          justify-content: center;
          flex-wrap: wrap;
          gap: 10px;
          margin: 25px 0 32px;
        }

        .pe-category-button {
          display: flex;
          align-items: center;
          gap: 7px;
          padding: 10px 17px;
          border: 1px solid #dfc27e;
          border-radius: 30px;
          background: #fffdf8;
          color: #725b31;
          font-size: 13px;
          font-weight: 600;
          cursor: pointer;
          transition: .25s ease;
        }

        .pe-category-button:hover,
        .pe-category-button.active {
          background: #103d29;
          color: #fff;
          border-color: #103d29;
        }

        /* PRODUCT GRID */

        .pe-product-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 20px;
          align-items: stretch;
        }

        /* PRODUCT CARD */

        .pe-product-card {
          position: relative;
          display: flex;
          flex-direction: column;
          min-width: 0;
          padding: 11px;
          background: transparent;
          border: none;
          border-radius: 0;
          box-shadow: none;
          cursor: pointer;
          transition: transform .3s ease;
        }

        .pe-product-card:hover {
          transform: translateY(-3px);
          box-shadow: none;
        }

        /* GOLDEN BRAND BADGE */

        .pe-product-badge {
          display: flex;
          align-items: center;
          gap: 5px;
          width: fit-content;
          padding: 6px 12px;
          margin-bottom: 9px;
          border: 1px solid #c49a4b;
          border-radius: 30px;
          background: linear-gradient(
            135deg,
            #f8e7b7,
            #e5c477
          );
          color: #60451c;
          font-size: 12px;
          font-weight: 700;
          letter-spacing: .5px;
          box-shadow: 0 2px 7px rgba(145, 103, 36, .10);
        }

        .pe-product-badge svg {
          color: #8c672b;
        }

        /* PRODUCT IMAGE */

        .pe-image-area {
          position: relative;
          width: 100%;
          height: 270px;
          display: flex;
          align-items: center;
          justify-content: center;
          padding: 0;
          background: transparent;
          border-radius: 0;
          overflow: hidden;
        }

        .pe-wish-btn {
          position: absolute;
          top: 8px;
          right: 8px;
          z-index: 3;
          width: 36px;
          height: 36px;
          display: grid;
          place-items: center;
          border: 1px solid #d9bd83;
          border-radius: 50%;
          background: rgba(255, 253, 247, .94);
          color: #a47d3b;
          cursor: pointer;
          box-shadow: 0 6px 14px -8px rgba(70, 46, 12, .55);
          backdrop-filter: blur(4px);
          transition: transform .2s ease, background .2s ease, border-color .2s ease, color .2s ease;
        }

        .pe-wish-btn:hover {
          border-color: #b58b3b;
          color: #b51e16;
          transform: scale(1.1);
        }

        .pe-wish-btn.active {
          border-color: #b51e16;
          background: linear-gradient(135deg, #c62a22, #9c1712);
          color: #fff6df;
          box-shadow: 0 8px 16px -8px rgba(181, 30, 22, .8);
        }

        .pe-product-image {
          display: block;
          width: 100%;
          height: 100%;
          object-fit: contain;
          object-position: center;
          transform: scale(1.10);
          transition: transform .35s ease;
        }

        .pe-product-card:hover .pe-product-image {
          transform: scale(1.14);
        }

        .pe-image-error {
          width: 100%;
          height: 100%;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 8px;
          color: #a47d3b;
          text-align: center;
          font-size: 12px;
          overflow-wrap: anywhere;
        }

        .pe-image-error small {
          padding: 0 5px;
          font-size: 12px;
        }

        /* PRODUCT INFO */

        .pe-product-info {
          display: flex;
          flex-direction: column;
          flex: 1;
          text-align: center;
        }

        .pe-product-info h3 {
          min-height: 43px;
          display: flex;
          align-items: center;
          justify-content: center;
          margin-top: 9px;
          color: #49391f;
          font-size: 17px;
          font-weight: 600;
          line-height: 1.4;
        }

        .pe-product-weight {
          color: #92794e;
          font-size: 12px;
          margin-top: 2px;
        }

        .pe-product-rating {
          display: flex;
          justify-content: center;
          align-items: center;
          gap: 6px;
          margin: 8px 0;
          color: #817052;
          font-size: 12px;
        }

        .pe-stars {
          display: flex;
          gap: 1px;
          color: #d6a52e;
        }

        .pe-product-price {
          min-height: 39px;
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 7px;
          border-top: 1px solid #e7c77e;
          padding-top: 7px;
        }

        .pe-product-price strong {
          color: #75531f;
          font-size: 23px;
          font-weight: 800;
        }

        .pe-product-price del {
          color: #9c988b;
          font-size: 12px;
        }

        .pe-price-contact {
          color: #8a6c37;
          font-size: 12px;
          font-weight: 600;
        }

        /* PRICE + CARD ACTIONS */

        .pe-save-badge {
          display: inline-flex;
          align-items: center;
          padding: 2px 7px;
          border-radius: 999px;
          background: #0f4a2e;
          color: #ffe9ad;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: .2px;
        }

        .pe-card-actions {
          display: grid;
          gap: 6px;
          margin-top: 9px;
        }

        .pe-buy-button,
        .pe-cart-button {
          display: flex;
          align-items: center;
          justify-content: center;
          gap: 6px;
          width: 100%;
          min-height: 38px;
          padding: 7px 5px;
          border-radius: 30px;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
          transition: .25s ease;
        }

        .pe-buy-button {
          border: 1px solid #103d29;
          background: #103d29;
          color: #fff;
        }

        .pe-buy-button:hover {
          background: #0b2c1e;
          transform: translateY(-1px);
        }

        .pe-cart-button {
          border: 1.5px solid #103d29;
          background: #fff;
          color: #103d29;
        }

        .pe-cart-button:hover {
          background: #f2f5f1;
          transform: translateY(-1px);
        }

        .pe-buy-button:active,
        .pe-cart-button:active {
          transform: scale(.98);
        }

        /* EMPTY STATE */

        .pe-empty-state {
          padding: 55px 20px;
          text-align: center;
          border: 1px solid #e3c783;
          border-radius: 18px;
          background: #fffaf0;
          color: #60451c;
        }

        /* TABLET */

        @media (max-width: 1200px) {
          .pe-product-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .pe-image-area {
            height: 235px;
          }
        }

        @media (max-width: 900px) {
          .pe-product-grid {
            grid-template-columns: repeat(3, minmax(0, 1fr));
          }

          .pe-container {
            padding: 0 17px;
          }
        }

        /* MOBILE */

        @media (max-width: 600px) {
          .pe-products-section {
            padding: 27px 0 45px;
          }

          .pe-container {
            padding: 0 10px;
          }

          .pe-product-grid {
            grid-template-columns: repeat(2, minmax(0, 1fr));
            gap: 10px;
          }

          .pe-product-card {
            padding: 8px;
          }

          .pe-product-badge {
            font-size: 12px;
            padding: 5px 7px;
          }

          .pe-image-area {
            height: 190px;
          }

          .pe-product-info h3 {
            min-height: 39px;
            font-size: 14px;
          }

          .pe-product-weight {
            font-size: 12px;
          }

          .pe-product-rating {
            gap: 4px;
            font-size: 12px;
            margin: 6px 0;
          }

          .pe-stars svg {
            width: 11px;
            height: 11px;
          }

          .pe-product-price {
            gap: 4px;
            min-height: 34px;
          }

          .pe-product-price strong {
            font-size: 19px;
          }

          .pe-product-price del {
            font-size: 12px;
          }

          .pe-price-contact {
            font-size: 12px;
          }

          .pe-card-actions {
            gap: 5px;
            margin-top: 7px;
          }

          .pe-buy-button,
          .pe-cart-button {
            min-height: 34px;
            font-size: 12px;
            gap: 4px;
          }

          .pe-save-badge {
            font-size: 12px;
            padding: 2px 5px;
          }

          .pe-category-list {
            justify-content: flex-start;
            flex-wrap: nowrap;
            overflow-x: auto;
            padding: 3px 1px 10px;
            margin: 18px 0 22px;
            scrollbar-width: none;
          }

          .pe-category-list::-webkit-scrollbar {
            display: none;
          }

          .pe-category-button {
            flex-shrink: 0;
            padding: 9px 13px;
            font-size: 12px;
          }

          .pe-section-heading h2 {
            font-size: 25px;
          }

          .pe-section-heading p {
            font-size: 12px;
          }

          .pe-heading-decoration span {
            width: 42px;
          }
        }

        @media (max-width: 360px) {
          .pe-image-area {
            height: 165px;
          }

          .pe-product-info h3 {
            font-size: 12px;
          }
        }

      `}</style>

      <div className="pe-container">

        {/* SECTION HEADING */}

        <div className="pe-section-heading">
          <div className="pe-heading-decoration">
            <span />
            <Leaf size={25} />
            <span />
          </div>

          <h2>
            PURE ENZA <span>COLLECTION</span>
          </h2>

          <p>
            প্রাকৃতিক স্বাদ ও গুণগত মানের বিশ্বস্ত ঠিকানা
          </p>
        </div>

        {/* CATEGORY FILTER */}

        <div className="pe-category-list">
          {CATEGORIES.map(({ id, name, Icon }) => (
            <button
              type="button"
              key={id}
              className={`pe-category-button ${
                activeCategory === id ? "active" : ""
              }`}
              onClick={() => updateCategory(id)}
            >
              <Icon size={15} />
              {name}
            </button>
          ))}
        </div>

        {/* PRODUCT COUNT */}

        <p className="mb-4 text-sm text-[#725b31] font-medium">
          মোট {filteredProducts.length}টি পণ্য
        </p>

        {/* PRODUCT GRID */}

        {filteredProducts.length > 0 ? (
          <div className="pe-product-grid">
            {filteredProducts.map((product) => (
              <ProductCard
                key={product.id}
                product={product}
                onSelectProduct={onSelectProduct}
                onQuickAdd={onQuickAdd}
                onBuyNow={onBuyNow}
                isWishlisted={wishlist.includes(product.id)}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        ) : (
          <div className="pe-empty-state">
            <Search size={35} className="mx-auto mb-3" />

            <h3 className="text-lg font-bold">
              কোনো পণ্য পাওয়া যায়নি
            </h3>

            <p className="mt-2 text-sm">
              অন্য ক্যাটাগরি দিয়ে চেষ্টা করুন।
            </p>

            <button
              type="button"
              className="mt-5 rounded-full bg-[#d4aa5a] px-6 py-2 text-[#513916]"
              onClick={() => updateCategory("all")}
            >
              সব পণ্য দেখুন
            </button>
          </div>
        )}

      </div>
    </section>
  );
}

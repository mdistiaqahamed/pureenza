
import { useEffect, useState } from "react";
import {
  ChevronLeft,
  ChevronRight,
  Sparkles,
  ArrowRight,
} from "lucide-react";

/* =========================================
   PURE ENZA BRAND COLLECTION
   Correct image names from public folder
========================================= */

const categories = [
  {
    name: "দেশি চাল",
    english: "PURE ENZA PREMIUM RICE",
    description: "প্রতিদিনের খাবারে থাকুক বিশুদ্ধতার ছোঁয়া",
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
    description: "প্রাকৃতিক তেলের বিশুদ্ধতা ও গুণগত মান",
    images: [
      "/oil/musterdol2.jpg",
      "/oil/oliveoil2.jpg",
    ],
  },
  {
    name: "খাঁটি দুধ",
    english: "PURE ENZA MILK",
    description: "প্রতিদিনের খাবারে পুষ্টির ছোঁয়া",
    images: [
      "/Milk/Milk.jpg",
    ],
  },
  {
    name: "মহিষের ঘি",
    english: "PURE ENZA BUFFALO GHEE",
    description: "ঐতিহ্যবাহী স্বাদ ও মনভোলানো সুবাস",
    images: [
      "/Buffalo/Buffalo.jpg",
    ],
  },
  {
    name: "বগুড়ার ঐতিহ্যবাহী দই",
    english: "PURE ENZA BOGURA DOI",
    description: "ঐতিহ্যের স্বাদ, প্রতিটি চামচে",
    images: [
      "/Doi/doi2.jpg",
    ],
  },
  {
    name: "দেশি মরিচের গুঁড়া",
    english: "PURE ENZA RED CHILI",
    description: "রান্নায় আনুন প্রাকৃতিক রং ও স্বাদ",
    images: [
      "/Redchili/redchili2.jpg",
    ],
  },
  {
    name: "সিলেটের প্রিমিয়াম চা",
    english: "PURE ENZA PREMIUM TEA",
    description: "প্রতিটি কাপে সতেজতার অনুভূতি",
    images: [
      "/Tea/Tea.png.jpg",
    ],
  },
  {
    name: "খাঁটি হলুদের গুঁড়া",
    english: "PURE ENZA TURMERIC",
    description: "প্রাকৃতিক হলুদের সুবাস ও গুণ",
    images: [
      "/Turmeric/turmeric2.jpg",
    ],
  },
];

/* Convert all product images into individual slides */
const allSlides = categories.flatMap((category, categoryIndex) =>
  category.images.map((image, imageIndex) => ({
    name: category.name,
    english: category.english,
    description: category.description,
    image,
    categoryIndex,
    imageIndex,
  }))
);

/* =========================================
   BRAND BANNER SLIDER
========================================= */

export default function BrandBannerSlider() {
  const [active, setActive] = useState(0);
  const [direction, setDirection] = useState("next");
  const [failedImages, setFailedImages] = useState({});

  const current = allSlides[active];

  /* Next image */
  const next = () => {
    setDirection("next");
    setActive((prev) => (prev + 1) % allSlides.length);
  };

  /* Previous image */
  const previous = () => {
    setDirection("prev");
    setActive(
      (prev) => (prev - 1 + allSlides.length) % allSlides.length
    );
  };

  /* Select image using dots */
  const goTo = (index) => {
    if (index === active) return;

    setDirection(index > active ? "next" : "prev");
    setActive(index);
  };

  /* Automatic image slider */
  useEffect(() => {
    const timer = setInterval(() => {
      setDirection("next");
      setActive((prev) => (prev + 1) % allSlides.length);
    }, 3500);

    return () => clearInterval(timer);
  }, []);

  return (
    <section className="bg-[#FBF7ED] px-3 py-7 sm:px-6 sm:py-10 lg:px-10">
      <div className="pe-slider-wrap mx-auto">

        {/* Section Heading */}
        <div className="mb-6 text-center sm:mb-8">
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

        {/* Main Banner */}
        <div className="relative isolate overflow-hidden rounded-[24px] border border-[#D9BC79] bg-gradient-to-br from-[#FFFDF5] via-[#F8EED8] to-[#EAD6AA] shadow-[0_18px_45px_rgba(73,52,20,.17)] sm:rounded-[32px]">

          {/* Background Decoration */}
          <div className="pointer-events-none absolute inset-0 overflow-hidden">
            <div className="absolute -right-20 -top-28 h-80 w-80 rounded-full bg-[#E8C56D]/30 blur-3xl" />

            <div className="absolute -bottom-32 -left-20 h-80 w-80 rounded-full bg-[#D6B66F]/30 blur-3xl" />
          </div>

          {/* Slide Content */}
          <div
            key={active}
            className="pe-slide-grid relative z-10 grid min-h-[430px] grid-cols-1 items-center gap-3 sm:min-h-[470px] md:grid-cols-2 md:gap-5 lg:min-h-[500px]"
          >

            {/* Left Side Text */}
            <div
              className={`order-2 text-center md:order-1 md:text-left ${
                direction === "next"
                  ? "pe-text-next"
                  : "pe-text-prev"
              }`}
            >
              <span className="inline-flex items-center gap-2 rounded-full border border-[#D1AD5B] bg-white/75 px-4 py-2 text-[10px] font-semibold tracking-wider text-[#9A752F] shadow-sm sm:text-xs">
                <Sparkles size={15} />
                PURE ENZA ORIGINAL PRODUCT
              </span>

              <p className="mt-6 text-xs font-semibold tracking-[.18em] text-[#7a5a1f] sm:text-sm">
                {current.english}
              </p>

              <h2 className="mt-3 text-3xl font-semibold leading-tight text-[#103D29] sm:text-4xl lg:text-5xl">
                {current.name}
              </h2>

              <p className="mx-auto mt-4 max-w-lg text-sm font-normal text-[#786644] sm:text-lg md:mx-0">
                {current.description}
              </p>

              <a
                href="#products"
                className="mt-7 inline-flex items-center gap-2 rounded-full bg-[#103D29] px-7 py-3.5 text-sm font-semibold text-white shadow-lg transition-all duration-300 hover:-translate-y-1 hover:bg-[#18583B] hover:shadow-xl"
              >
                পণ্য দেখুন
                <ArrowRight size={17} />
              </a>

              <div className="mt-8 flex items-center justify-center gap-2 md:justify-start">
                <span className="h-[2px] w-8 bg-[#B58B3B]" />

                <span className="text-xs font-semibold tracking-widest text-[#7a5a1f]">
                  PURE ENZA
                </span>
              </div>
            </div>

            {/* Right Side Product Image */}
            <div
              className={`relative order-1 flex min-h-[280px] items-center justify-center md:order-2 sm:min-h-[380px] lg:min-h-[430px] ${
                direction === "next"
                  ? "pe-image-next"
                  : "pe-image-prev"
              }`}
            >

              {/* Circle Decorations */}
              <div className="absolute h-[230px] w-[230px] rounded-full border border-[#C9A45D]/40 sm:h-[370px] sm:w-[370px] lg:h-[440px] lg:w-[440px]" />

              <div className="absolute h-[190px] w-[190px] rounded-full border border-dashed border-[#C9A45D]/50 sm:h-[320px] sm:w-[320px] lg:h-[390px] lg:w-[390px]" />

              <div className="absolute h-[180px] w-[180px] rounded-full bg-white/60 blur-2xl sm:h-[300px] sm:w-[300px] lg:h-[390px] lg:w-[390px]" />

              {/* Product Image */}
              {!failedImages[current.image] ? (
                <img
                  key={current.image}
                  src={current.image}
                  alt={current.name}
                  onError={() =>
                    setFailedImages((prev) => ({
                      ...prev,
                      [current.image]: true,
                    }))
                  }
                  className="relative z-10 h-[270px] w-[90%] rounded-2xl object-contain drop-shadow-[0_25px_22px_rgba(50,35,12,.30)] transition-transform duration-500 hover:scale-105 sm:h-[390px] lg:h-[460px]"
                />
              ) : (
                <div className="relative z-10 flex h-[250px] w-[90%] flex-col items-center justify-center rounded-2xl border border-dashed border-[#B58B3B] bg-white/70 p-5 text-center">
                  <span className="font-semibold text-[#103D29]">
                    ছবিটি পাওয়া যায়নি
                  </span>

                  <span className="mt-2 break-all text-xs text-[#8C754C]">
                    {current.image}
                  </span>
                </div>
              )}

              <div className="absolute bottom-3 h-6 w-40 rounded-full bg-[#75521B]/20 blur-xl sm:bottom-5 sm:w-64" />
            </div>
          </div>

          {/* Previous Button */}
          <button
            type="button"
            onClick={previous}
            aria-label="আগের ছবি"
            className="pe-arrow pe-arrow-prev z-20 flex items-center justify-center rounded-full border border-[#D9B95F] bg-[#103D29] text-white shadow-lg transition hover:scale-110"
          >
            <ChevronLeft size={23} />
          </button>

          {/* Next Button */}
          <button
            type="button"
            onClick={next}
            aria-label="পরের ছবি"
            className="pe-arrow pe-arrow-next z-20 flex items-center justify-center rounded-full border border-[#D9B95F] bg-[#103D29] text-white shadow-lg transition hover:scale-110"
          >
            <ChevronRight size={23} />
          </button>

          {/* Slide Indicators */}
          <div className="pe-dots absolute left-1/2 z-20 flex -translate-x-1/2 items-center gap-1 overflow-x-auto sm:gap-1.5">
            {allSlides.map((slide, index) => (
              <button
                key={`${slide.image}-${index}`}
                type="button"
                onClick={() => goTo(index)}
                aria-label={`${slide.name} ছবি দেখুন`}
                className="group flex h-6 shrink-0 items-center justify-center px-0.5"
                style={{ minWidth: 24 }}
              >
                <span
                  className={`block h-2 rounded-full transition-all duration-500 ${
                    active === index
                      ? "w-8 bg-[#103D29] sm:w-10"
                      : "w-2 bg-[#B58B3B]/60 group-hover:bg-[#B58B3B]"
                  }`}
                />
              </button>
            ))}
          </div>
        </div>

        {/* Slide Counter */}
        <div className="mt-4 flex items-center justify-center gap-2">
          <span className="text-xs font-semibold text-[#6f5320]">
            {String(active + 1).padStart(2, "0")}
          </span>

          <span className="h-px w-8 bg-[#C9A45D]" />

          <span className="text-xs font-semibold text-[#6f5320]">
            {String(allSlides.length).padStart(2, "0")}
          </span>
        </div>
      </div>

      {/* Animation CSS */}
      <style>{`
        /* লেখা যেন দুই পাশের তীর বাটনের নিচে ঢাকা না পড়ে — সরাসরি CSS, যাতে সব জায়গায় একই কাজ করে */
        /* তীর বাটন এখন নিচের সারিতে (ডট-এর দুই পাশে) — লেখার উপর কখনো বসে না */
        .pe-slider-wrap { max-width: 1450px; margin-left: auto; margin-right: auto; }
        .pe-slide-grid { padding: 20px 24px 76px !important; }
        @media (min-width: 640px) { .pe-slide-grid { padding: 32px 56px 88px !important; } }
        @media (min-width: 1024px) { .pe-slide-grid { padding: 48px 88px 92px !important; } }

        .pe-arrow { position: absolute; bottom: 14px; width: 38px; height: 38px; }
        .pe-arrow-prev { left: 18px; }
        .pe-arrow-next { right: 18px; }
        .pe-dots { bottom: 29px !important; max-width: calc(100% - 150px); }
        @media (min-width: 640px) {
          .pe-arrow { bottom: 18px; width: 44px; height: 44px; }
          .pe-arrow-prev { left: 28px; }
          .pe-arrow-next { right: 28px; }
          .pe-dots { bottom: 36px !important; max-width: calc(100% - 200px); }
        }

        .pe-text-next {
          animation: peTextNext 850ms cubic-bezier(.22,.61,.36,1) both;
        }

        .pe-text-prev {
          animation: peTextPrev 850ms cubic-bezier(.22,.61,.36,1) both;
        }

        .pe-image-next {
          animation: peImageNext 1000ms cubic-bezier(.22,.61,.36,1) both;
        }

        .pe-image-prev {
          animation: peImagePrev 1000ms cubic-bezier(.22,.61,.36,1) both;
        }

        @keyframes peTextNext {
          from {
            opacity: 0;
            transform: translateX(45px);
            filter: blur(4px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
            filter: blur(0);
          }
        }

        @keyframes peTextPrev {
          from {
            opacity: 0;
            transform: translateX(-45px);
            filter: blur(4px);
          }
          to {
            opacity: 1;
            transform: translateX(0);
            filter: blur(0);
          }
        }

        @keyframes peImageNext {
          from {
            opacity: 0;
            transform: translateX(75px) scale(.88);
            filter: blur(6px);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
            filter: blur(0);
          }
        }

        @keyframes peImagePrev {
          from {
            opacity: 0;
            transform: translateX(-75px) scale(.88);
            filter: blur(6px);
          }
          to {
            opacity: 1;
            transform: translateX(0) scale(1);
            filter: blur(0);
          }
        }

        @media (prefers-reduced-motion: reduce) {
          .pe-text-next,
          .pe-text-prev,
          .pe-image-next,
          .pe-image-prev {
            animation: none;
          }
        }
      `}</style>
    </section>
  );
}

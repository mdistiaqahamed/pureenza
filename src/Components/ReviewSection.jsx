
import { useEffect, useMemo, useState } from "react";
import {
  Star,
  MessageCircle,
  MessageSquareWarning,
  Phone,
  Mail,
  X,
  Send,
  Leaf,
  ChevronLeft,
  ChevronRight,
  BadgeCheck,
  MapPin,
  UserRound,
} from "lucide-react";

const CONTACT = {
  whatsapp: "8801711773290",
  phone: "+8801711773290",
  email: "info.pureenza@gmail.com",
  facebook: "",
};

const PRODUCTS = [
  "খির কাটারি চাল",
  "মহিষের দুধের ঘি",
  "মহিষের দুধ",
  "বগুড়ার দই",
  "প্রিমিয়াম চা",
  "সরিষার তেল",
  "হলুদের গুঁড়া",
  "কাশ্মীরি মরিচের গুঁড়া",
];

const STORAGE_KEY = "pure-enza-customer-reviews-v1";

const DEMO_REVIEWS = [
  {
    id: "demo-1",
    name: "তানভীর আহমেদ",
    location: "ঢাকা",
    product: "খির কাটারি চাল",
    rating: 5,
    text: "চালের ঘ্রাণ ও মান বেশ ভালো লেগেছে।",
    verified: true,
  },
  {
    id: "demo-2",
    name: "সাবরিনা আক্তার",
    location: "বগুড়া",
    product: "মহিষের দুধের ঘি",
    rating: 5,
    text: "ঘিয়ের স্বাদ ও ঘ্রাণ দারুণ।",
    verified: true,
  },
];

const loadReviews = () => {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : DEMO_REVIEWS;
  } catch {
    return DEMO_REVIEWS;
  }
};

function Stars({ rating = 5, size = 14 }) {
  return (
    <div className="pe3-stars">
      {[1, 2, 3, 4, 5].map((n) => (
        <Star
          key={n}
          size={size}
          fill={n <= rating ? "currentColor" : "none"}
        />
      ))}
    </div>
  );
}

function ReviewCard({ review }) {
  return (
    <article className="pe3-review-card">
      <div className="pe3-review-top">
        <Stars rating={review.rating} />
      </div>

      <p className="pe3-review-text">“{review.text}”</p>

      <div className="pe3-review-product">
        <Leaf size={13} />
        {review.product}
      </div>

      <div className="pe3-review-user">
        <span className="pe3-avatar">
          <UserRound size={17} />
        </span>
        <div>
          <strong>{review.name}</strong>
          <small>
            {review.verified ? (
              <>
                <BadgeCheck size={12} /> Verified Buyer
              </>
            ) : (
              <>
                <MapPin size={11} /> {review.location}
              </>
            )}
          </small>
        </div>
      </div>
    </article>
  );
}

export default function ReviewSection() {
  const [reviews, setReviews] = useState(loadReviews);
  const [index, setIndex] = useState(0);
  const [filter, setFilter] = useState("all");
  const [showComplaint, setShowComplaint] = useState(false);
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [notice, setNotice] = useState("");

  const [reviewForm, setReviewForm] = useState({
    name: "",
    location: "",
    product: PRODUCTS[0],
    rating: 5,
    text: "",
  });

  const [complaint, setComplaint] = useState({
    name: "",
    phone: "",
    orderId: "",
    type: "পণ্যের মান",
    message: "",
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(reviews));
    } catch (error) {
      console.warn("Review storage error:", error);
    }
  }, [reviews]);

  const average = reviews.length
    ? (
        reviews.reduce(
          (sum, item) => sum + Number(item.rating || 0),
          0
        ) / reviews.length
      ).toFixed(1)
    : "0.0";

  const filtered = useMemo(
    () =>
      filter === "all"
        ? reviews
        : reviews.filter(
            (item) => Number(item.rating) === Number(filter)
          ),
    [reviews, filter]
  );

  const visible = filtered.length
    ? Array.from(
        { length: Math.min(2, filtered.length) },
        (_, i) => filtered[(index + i) % filtered.length]
      )
    : [];

  const submitReview = (e) => {
    e.preventDefault();

    const newReview = {
      id: Date.now(),
      ...reviewForm,
      name: reviewForm.name.trim(),
      text: reviewForm.text.trim(),
      date: new Date().toLocaleDateString("bn-BD"),
      verified: false,
      demo: false,
    };

    setReviews((old) => [newReview, ...old]);

    setReviewForm({
      name: "",
      location: "",
      product: PRODUCTS[0],
      rating: 5,
      text: "",
    });

    setFilter("all");
    setIndex(0);
    setNotice("আপনার রিভিউ এই ব্রাউজারে সংরক্ষিত হয়েছে।");
    setShowReviewForm(false);
  };

  const complaintText = [
    "PURE ENZA - Customer Complaint",
    `Name: ${complaint.name}`,
    `Phone: ${complaint.phone}`,
    `Order ID: ${complaint.orderId || "Not provided"}`,
    `Issue: ${complaint.type}`,
    `Details: ${complaint.message}`,
  ].join("\n");

  const submitComplaint = (e) => {
    if (e) e.preventDefault();

    if (!CONTACT.whatsapp) {
      alert("প্রথমে CONTACT অংশে আপনার WhatsApp নম্বর বসান।");
      return;
    }

    const url =
      `https://wa.me/${CONTACT.whatsapp}?text=` +
      encodeURIComponent(complaintText);

    window.open(url, "_blank", "noopener,noreferrer");
  };

  const openEmail = () => {
    if (!CONTACT.email) {
      alert("প্রথমে CONTACT অংশে আপনার Email বসান।");
      return;
    }

    window.location.href =
      `mailto:${CONTACT.email}?subject=` +
      encodeURIComponent("PURE ENZA - Customer Complaint") +
      `&body=${encodeURIComponent(complaintText)}`;
  };

  const openPhone = () => {
    if (!CONTACT.phone) {
      alert("প্রথমে CONTACT অংশে আপনার ফোন নম্বর বসান।");
      return;
    }

    window.location.href = `tel:${CONTACT.phone}`;
  };

  return (
    <section className="pe3-section" id="reviews">
      <style>{`
        .pe3-section {
          padding: 34px 0 42px;
          background:
            radial-gradient(circle at 15% 15%,rgba(221,190,126,.14),transparent 30%),
            linear-gradient(135deg,#fffaf0,#f8f0e2);
          font-family: inherit;
        }

        .pe3-container {
          width: min(1120px,calc(100% - 30px));
          margin: auto;
        }

        .pe3-panel {
          position: relative;
          padding: 25px;
          overflow: hidden;
          border: 1px solid #e9d9b5;
          border-radius: 23px;
          background: rgba(255,255,255,.82);
          box-shadow: 0 12px 32px rgba(68,52,25,.06);
        }

        .pe3-panel::before {
          content: "";
          position: absolute;
          width: 220px;
          height: 220px;
          right: -90px;
          top: -125px;
          border-radius: 50%;
          background: rgba(213,177,103,.10);
          pointer-events: none;
        }

        .pe3-header {
          position: relative;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 20px;
          flex-wrap: wrap;
        }

        .pe3-heading {
          display: flex;
          align-items: center;
          gap: 13px;
        }

        .pe3-heading-icon {
          width: 44px;
          height: 44px;
          display: grid;
          place-items: center;
          border-radius: 14px;
          background: #edf5ed;
          color: #174a32;
        }

        .pe3-heading h2 {
          margin: 0;
          color: #143e2c;
          font-size: 22px;
          font-weight: 850;
        }

        .pe3-heading p {
          margin: 5px 0 0;
          color: #8a795c;
          font-size: 12px;
        }

        .pe3-actions {
          display: flex;
          gap: 10px;
          flex-wrap: wrap;
        }

        .pe3-complaint-btn {
          display: inline-flex;
          align-items: center;
          justify-content: center;
          gap: 8px;
          padding: 11px 18px;
          border: 1px solid #c5a05b;
          border-radius: 40px;
          background: linear-gradient(135deg,#f0dfb5,#d4b36e);
          color: #17452f;
          font-size: 12px;
          font-weight: 850;
          cursor: pointer;
          box-shadow: 0 5px 14px rgba(172,132,54,.13);
          transition: .25s ease;
        }

        .pe3-complaint-btn:hover {
          transform: translateY(-2px);
          box-shadow: 0 8px 18px rgba(172,132,54,.22);
          background: linear-gradient(135deg,#f8eac9,#dfc17f);
        }

        .pe3-rating-summary {
          display: flex;
          align-items: center;
          gap: 12px;
          margin-top: 22px;
          padding: 13px 16px;
          border: 1px solid #eee3ce;
          border-radius: 15px;
          background: #fffdf8;
        }

        .pe3-rating-number {
          color: #17452f;
          font-size: 30px;
          font-weight: 850;
        }

        .pe3-rating-copy {
          display: flex;
          flex-direction: column;
          gap: 4px;
        }

        .pe3-rating-copy small {
          color: #897957;
          font-size: 12px;
        }

        .pe3-stars {
          display: flex;
          align-items: center;
          gap: 3px;
          color: #d8a63e;
        }

        .pe3-review-area {
          display: grid;
          grid-template-columns: 1fr auto;
          align-items: center;
          gap: 16px;
          margin-top: 19px;
        }

        .pe3-review-list {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 12px;
        }

        .pe3-review-card {
          padding: 15px;
          border: 1px solid #eee5d5;
          border-radius: 16px;
          background: #fff;
        }

        .pe3-review-top {
          display: flex;
          align-items: center;
          justify-content: space-between;
        }

        .pe3-demo {
          color: #9a762e;
          font-size: 12px;
          font-weight: 800;
          letter-spacing: 1px;
        }

        .pe3-review-text {
          margin: 10px 0;
          color: #526052;
          font-size: 12px;
          line-height: 1.7;
        }

        .pe3-review-product {
          display: flex;
          align-items: center;
          gap: 6px;
          color: #34704b;
          font-size: 12px;
          font-weight: 700;
        }

        .pe3-review-user {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-top: 12px;
          padding-top: 10px;
          border-top: 1px solid #f0eadf;
        }

        .pe3-avatar {
          width: 32px;
          height: 32px;
          display: grid;
          place-items: center;
          border-radius: 50%;
          background: #f3ead8;
          color: #17452f;
        }

        .pe3-review-user strong {
          display: block;
          color: #244632;
          font-size: 12px;
        }

        .pe3-review-user small {
          display: flex;
          align-items: center;
          gap: 3px;
          margin-top: 3px;
          color: #968568;
          font-size: 12px;
        }

        .pe3-filter-box {
          display: flex;
          flex-direction: column;
          gap: 6px;
        }

        .pe3-filter {
          min-width: 54px;
          padding: 8px 12px;
          border: 1px solid #e5d6b6;
          border-radius: 30px;
          background: #fffaf0;
          color: #806d4b;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          transition: .2s;
        }

        .pe3-filter:hover {
          border-color: #c7a25e;
          background: #f7ebd0;
          color: #17452f;
        }

        .pe3-filter.active {
          border-color: #c5a05b;
          background: linear-gradient(135deg,#f1dfb4,#d7b66f);
          color: #17452f;
          box-shadow: 0 4px 12px rgba(172,132,54,.15);
        }

        .pe3-add-review {
          margin-top: 18px;
          padding-top: 15px;
          border-top: 1px solid #eee5d5;
          display: flex;
          align-items: center;
          justify-content: space-between;
          gap: 12px;
          flex-wrap: wrap;
        }

        .pe3-add-review span {
          color: #897957;
          font-size: 12px;
        }

        .pe3-write-btn {
          padding: 9px 15px;
          border: 1px solid #d6c08f;
          border-radius: 30px;
          background: #fffdf8;
          color: #17452f;
          font-size: 12px;
          font-weight: 800;
          cursor: pointer;
        }

        .pe3-write-btn:hover {
          background: #edf5ed;
        }

        .pe3-review-form {
          display: grid;
          grid-template-columns: repeat(2,minmax(0,1fr));
          gap: 11px;
          margin-top: 14px;
          padding: 16px;
          border-radius: 16px;
          background: #fffdf8;
          border: 1px solid #eee2c9;
        }

        .pe3-review-form input,
        .pe3-review-form select,
        .pe3-review-form textarea,
        .pe3-modal input,
        .pe3-modal select,
        .pe3-modal textarea {
          box-sizing: border-box;
          width: 100%;
          min-height: 42px;
          padding: 10px 12px;
          border: 1px solid #e5dfd2;
          border-radius: 10px;
          background: #fff;
          color: #294334;
          font: inherit;
          font-size: 12px;
          outline: none;
        }

        .pe3-review-form textarea {
          min-height: 75px;
          resize: vertical;
          grid-column: 1/-1;
        }

        .pe3-review-form button {
          grid-column: 1/-1;
        }

        .pe3-submit {
          min-height: 43px;
          padding: 10px 17px;
          border: 1px solid #c5a05b;
          border-radius: 30px;
          background: linear-gradient(135deg,#f0dfb5,#d4b36e);
          color: #17452f;
          font-size: 12px;
          font-weight: 850;
          cursor: pointer;
        }

        .pe3-empty {
          padding: 20px;
          border: 1px dashed #d9c28e;
          border-radius: 14px;
          color: #897957;
          font-size: 12px;
          text-align: center;
        }

        .pe3-modal-backdrop {
          position: fixed;
          inset: 0;
          z-index: 9999;
          display: grid;
          place-items: center;
          padding: 16px;
          background: rgba(12,35,25,.65);
          backdrop-filter: blur(5px);
        }

        .pe3-modal {
          position: relative;
          width: min(560px,100%);
          max-height: 90vh;
          overflow-y: auto;
          padding: 25px;
          border: 1px solid #e4cf9f;
          border-radius: 22px;
          background: #fffaf0;
          box-shadow: 0 25px 70px rgba(0,0,0,.25);
        }

        .pe3-modal-head {
          display: flex;
          align-items: flex-start;
          justify-content: space-between;
          gap: 15px;
          margin-bottom: 20px;
        }

        .pe3-modal-title {
          display: flex;
          align-items: center;
          gap: 12px;
        }

        .pe3-modal-icon {
          width: 43px;
          height: 43px;
          display: grid;
          place-items: center;
          border-radius: 13px;
          background: #edf4e9;
          color: #174a32;
        }

        .pe3-modal h3 {
          margin: 0;
          color: #153e2c;
          font-size: 20px;
          font-weight: 850;
        }

        .pe3-modal-head p {
          margin: 5px 0 0;
          color: #8c7a5b;
          font-size: 12px;
          line-height: 1.6;
        }

        .pe3-close {
          width: 34px;
          height: 34px;
          display: grid;
          place-items: center;
          border: 1px solid #e6d8b9;
          border-radius: 50%;
          background: #fff;
          color: #31513b;
          cursor: pointer;
        }

        .pe3-complaint-form {
          display: flex;
          flex-direction: column;
          gap: 12px;
        }

        .pe3-complaint-form label {
          display: block;
          margin-bottom: 6px;
          color: #39543e;
          font-size: 12px;
          font-weight: 800;
        }

        .pe3-complaint-form textarea {
          min-height: 105px;
          resize: vertical;
        }

        .pe3-contact-title {
          margin: 18px 0 10px;
          color: #31513b;
          font-size: 12px;
          font-weight: 800;
        }

        .pe3-contact-grid {
          display: grid;
          grid-template-columns: repeat(3,minmax(0,1fr));
          gap: 8px;
        }

        .pe3-contact {
          min-width: 0;
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          gap: 7px;
          padding: 12px 5px;
          border: 1px solid #e8dabb;
          border-radius: 13px;
          background: #fff;
          color: #17452f;
          text-decoration: none;
          font-size: 12px;
          font-weight: 750;
          cursor: pointer;
          transition: .2s;
        }

        .pe3-contact:hover {
          border-color: #c5a05b;
          background: #f8efd9;
          transform: translateY(-2px);
        }

        .pe3-contact.whatsapp { color: #26754a; }
        .pe3-contact.facebook { color: #315c9b; }

        .pe3-facebook-mark {
          width: 20px;
          height: 20px;
          display: inline-flex;
          align-items: center;
          justify-content: center;
          border-radius: 50%;
          background: #1877f2;
          color: #fff;
          font-family: Arial, sans-serif;
          font-size: 16px;
          font-weight: 800;
        }

        .pe3-modal-note {
          margin: 13px 0 0;
          color: #96866b;
          font-size: 12px;
          line-height: 1.7;
        }

        @media(max-width:760px) {
          .pe3-review-area {
            grid-template-columns: 1fr;
          }

          .pe3-filter-box {
            flex-direction: row;
            flex-wrap: wrap;
          }

          .pe3-review-list {
            grid-template-columns: 1fr;
          }
        }

        @media(max-width:520px) {
          .pe3-section { padding: 24px 0 30px; }
          .pe3-container { width: calc(100% - 22px); }
          .pe3-panel { padding: 17px 13px; border-radius: 18px; }
          .pe3-heading h2 { font-size: 18px; }
          .pe3-heading p { font-size: 12px; }
          .pe3-heading-icon { width: 38px; height: 38px; }
          .pe3-header { align-items: flex-start; }
          .pe3-complaint-btn { padding: 10px 13px; font-size: 12px; }
          .pe3-rating-summary { margin-top: 16px; }
          .pe3-review-form { grid-template-columns: 1fr; }
          .pe3-review-form textarea,
          .pe3-review-form button { grid-column: auto; }
          .pe3-modal { padding: 19px 14px; }
          .pe3-modal h3 { font-size: 17px; }
          .pe3-contact-grid { grid-template-columns: repeat(2,minmax(0,1fr)); }
        }
      `}</style>

      <div className="pe3-container">
        <div className="pe3-panel">
          <div className="pe3-header">
            <div className="pe3-heading">
              <div className="pe3-heading-icon">
                <Leaf size={22} />
              </div>
              <div>
                <h2>ক্রেতাদের অভিজ্ঞতা</h2>
                <p>আপনাদের বিশ্বাসই আমাদের অনুপ্রেরণা</p>
              </div>
            </div>

            <div className="pe3-actions">
              <button
                type="button"
                className="pe3-complaint-btn"
                onClick={() => setShowComplaint(true)}
              >
                <MessageSquareWarning size={16} />
                অভিযোগ ও পরামর্শ
              </button>
            </div>
          </div>

          <div className="pe3-rating-summary">
            <strong className="pe3-rating-number">{average}</strong>
            <div className="pe3-rating-copy">
              <Stars rating={Number(average)} size={16} />
              <small>{reviews.length} টি রিভিউ</small>
            </div>
          </div>

          <div className="pe3-review-area">
            <div className="pe3-review-list">
              {visible.length ? (
                visible.map((review) => (
                  <ReviewCard key={review.id} review={review} />
                ))
              ) : (
                <div className="pe3-empty">
                  এই রেটিংয়ে এখনো কোনো রিভিউ নেই।
                </div>
              )}
            </div>

            <div className="pe3-filter-box">
              {["all", 5, 4, 3, 2, 1].map((value) => (
                <button
                  type="button"
                  key={value}
                  className={`pe3-filter ${
                    filter === String(value) ||
                    (filter === "all" && value === "all")
                      ? "active"
                      : ""
                  }`}
                  onClick={() => {
                    setFilter(String(value));
                    setIndex(0);
                  }}
                >
                  {value === "all" ? "সব" : `${value} ★`}
                </button>
              ))}
            </div>
          </div>

          {filtered.length > 2 && (
            <div className="pe3-navigation">
              <button
                type="button"
                className="pe3-filter"
                onClick={() =>
                  setIndex((old) =>
                    old === 0 ? filtered.length - 1 : old - 1
                  )
                }
                aria-label="আগের রিভিউ"
              >
                <ChevronLeft size={15} />
              </button>

              <button
                type="button"
                className="pe3-filter"
                onClick={() =>
                  setIndex((old) => (old + 1) % filtered.length)
                }
                aria-label="পরের রিভিউ"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          )}

          <div className="pe3-add-review">
            <span>আপনার অভিজ্ঞতা আমাদের সঙ্গে শেয়ার করুন।</span>
            <button
              type="button"
              className="pe3-write-btn"
              onClick={() => setShowReviewForm((old) => !old)}
            >
              <MessageCircle
                size={13}
                style={{ display: "inline", marginRight: 5 }}
              />
              {showReviewForm ? "ফর্ম বন্ধ করুন" : "রিভিউ লিখুন"}
            </button>
          </div>

          {showReviewForm && (
            <form className="pe3-review-form" onSubmit={submitReview}>
              <input
                placeholder="আপনার নাম *"
                value={reviewForm.name}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, name: e.target.value })
                }
                required
                maxLength={60}
              />

              <input
                placeholder="আপনার শহর"
                value={reviewForm.location}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, location: e.target.value })
                }
                maxLength={60}
              />

              <select
                value={reviewForm.product}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, product: e.target.value })
                }
              >
                {PRODUCTS.map((product) => (
                  <option key={product}>{product}</option>
                ))}
              </select>

              <select
                value={reviewForm.rating}
                onChange={(e) =>
                  setReviewForm({
                    ...reviewForm,
                    rating: Number(e.target.value),
                  })
                }
              >
                {[5, 4, 3, 2, 1].map((rating) => (
                  <option key={rating} value={rating}>
                    {rating} Star
                  </option>
                ))}
              </select>

              <textarea
                placeholder="আপনার অভিজ্ঞতা লিখুন..."
                value={reviewForm.text}
                onChange={(e) =>
                  setReviewForm({ ...reviewForm, text: e.target.value })
                }
                required
                minLength={5}
                maxLength={1000}
              />

              <button className="pe3-submit" type="submit">
                <Send
                  size={14}
                  style={{ display: "inline", marginRight: 6 }}
                />
                রিভিউ জমা দিন
              </button>
            </form>
          )}

          {notice && (
            <p className="pe3-notice">{notice}</p>
          )}
        </div>
      </div>

      {showComplaint && (
        <div
          className="pe3-modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setShowComplaint(false);
          }}
        >
          <div
            className="pe3-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="pe3-modal-title"
          >
            <div className="pe3-modal-head">
              <div className="pe3-modal-title">
                <div className="pe3-modal-icon">
                  <MessageSquareWarning size={22} />
                </div>
                <div>
                  <h3 id="pe3-modal-title">অভিযোগ ও পরামর্শ</h3>
                  <p>আপনার সমস্যা বা মতামত আমাদের জানান।</p>
                </div>
              </div>

              <button
                type="button"
                className="pe3-close"
                onClick={() => setShowComplaint(false)}
                aria-label="বন্ধ করুন"
              >
                <X size={18} />
              </button>
            </div>

            <form className="pe3-complaint-form" onSubmit={submitComplaint}>
              <div>
                <label>আপনার নাম *</label>
                <input
                  value={complaint.name}
                  onChange={(e) =>
                    setComplaint({ ...complaint, name: e.target.value })
                  }
                  placeholder="নাম লিখুন"
                  required
                  maxLength={60}
                />
              </div>

              <div>
                <label>মোবাইল নম্বর *</label>
                <input
                  type="tel"
                  value={complaint.phone}
                  onChange={(e) =>
                    setComplaint({ ...complaint, phone: e.target.value })
                  }
                  placeholder="01XXXXXXXXX"
                  required
                  maxLength={20}
                />
              </div>

              <div>
                <label>অর্ডার আইডি (যদি থাকে)</label>
                <input
                  value={complaint.orderId}
                  onChange={(e) =>
                    setComplaint({ ...complaint, orderId: e.target.value })
                  }
                  placeholder="আপনার Order ID"
                  maxLength={60}
                />
              </div>

              <div>
                <label>অভিযোগের বিষয় *</label>
                <select
                  value={complaint.type}
                  onChange={(e) =>
                    setComplaint({ ...complaint, type: e.target.value })
                  }
                >
                  <option>পণ্যের মান</option>
                  <option>ভুল পণ্য</option>
                  <option>ডেলিভারি সমস্যা</option>
                  <option>প্যাকেজিং সমস্যা</option>
                  <option>পেমেন্ট সমস্যা</option>
                  <option>অর্ডার সংক্রান্ত সমস্যা</option>
                  <option>অন্যান্য</option>
                  <option>পরামর্শ</option>
                </select>
              </div>

              <div>
                <label>বিস্তারিত লিখুন *</label>
                <textarea
                  value={complaint.message}
                  onChange={(e) =>
                    setComplaint({ ...complaint, message: e.target.value })
                  }
                  placeholder="আপনার অভিযোগ বা পরামর্শ বিস্তারিত লিখুন..."
                  required
                  minLength={5}
                  maxLength={1500}
                />
              </div>

              <button className="pe3-submit" type="submit">
                <Send
                  size={15}
                  style={{ display: "inline", marginRight: 7 }}
                />
                WhatsApp-এ অভিযোগ পাঠান
              </button>
            </form>

            <h4 className="pe3-contact-title">
              অন্যান্য যোগাযোগের মাধ্যম
            </h4>

            <div className="pe3-contact-grid">
              <button
                type="button"
                className="pe3-contact whatsapp"
                onClick={submitComplaint}
              >
                <MessageCircle size={20} />
                WhatsApp
              </button>

              <button
                type="button"
                className="pe3-contact"
                onClick={openPhone}
              >
                <Phone size={20} />
                ফোন
              </button>

              <button
                type="button"
                className="pe3-contact"
                onClick={openEmail}
              >
                <Mail size={20} />
                ইমেইল
              </button>

            </div>

            <p className="pe3-modal-note">
              আপনার অভিযোগ পাঠাতে WhatsApp, ফোন বা ইমেইলের মাধ্যমে আমাদের
              সঙ্গে যোগাযোগ করুন। ঠিকানা: বসুন্ধরা, ঢাকা, বাংলাদেশ।
              আপনার তথ্য গোপনীয় রাখার জন্য সতর্ক থাকুন।
            </p>
          </div>
        </div>
      )}
    </section>
  );
}

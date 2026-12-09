import { useEffect, useState } from "react";
import { Leaf, PackageOpen, RefreshCw } from "lucide-react";
import { API_URL } from "../api";

export default function PublicProducts() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadProducts = async () => {
    setLoading(true);
    setError("");

    try {
      const response = await fetch(`${API_URL}/api/products`, {
        headers: { Accept: "application/json" },
      });
      const data = await response.json().catch(() => ({}));

      if (!response.ok || !data.success) {
        throw new Error(data.error || "পণ্য লোড করা যায়নি");
      }

      setProducts(Array.isArray(data.products) ? data.products : []);
    } catch (err) {
      setError(err.message || "পণ্য লোড করা যায়নি");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadProducts();
  }, []);

  if (!loading && !error && products.length === 0) return null;

  return (
    <>
      <section className="pe-live-products">
        <div className="pe-live-products-inner">
          <div className="pe-live-products-heading">
            <div>
              <span className="pe-live-label">
                <Leaf size={14} /> LIVE COLLECTION
              </span>
              <h2>নতুন যোগ করা পণ্য</h2>
            </div>

            <button type="button" onClick={loadProducts} disabled={loading}>
              <RefreshCw size={16} className={loading ? "animate-spin" : ""} />
              রিফ্রেশ
            </button>
          </div>

          {loading ? (
            <div className="pe-live-state">পণ্য লোড হচ্ছে...</div>
          ) : error ? (
            <div className="pe-live-state pe-live-error">{error}</div>
          ) : (
            <div className="pe-live-grid">
              {products.map((product) => (
                <article className="pe-live-card" key={product._id}>
                  <div className="pe-live-image">
                    {product.image ? (
                      <img src={product.image} alt={product.name} />
                    ) : (
                      <PackageOpen size={38} />
                    )}
                  </div>

                  <div className="pe-live-card-body">
                    <span className="pe-live-category">{product.category}</span>
                    <h3>{product.name}</h3>
                    <p>{product.weight}</p>
                    <strong>
                      ৳{Number(product.price || 0).toLocaleString("en-US")}
                    </strong>
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </section>

      <style>{`
        .pe-live-products {
          width: 100%;
          padding: 44px 20px 70px;
          background: linear-gradient(180deg, #fff9ed, #fff3dc);
          border-top: 1px solid #ead5a7;
        }

        .pe-live-products-inner { max-width: 1500px; margin: 0 auto; }

        .pe-live-products-heading {
          display: flex;
          align-items: flex-end;
          justify-content: space-between;
          gap: 16px;
          margin-bottom: 24px;
        }

        .pe-live-label {
          display: inline-flex;
          align-items: center;
          gap: 6px;
          color: #a47d36;
          font-size: 11px;
          font-weight: 800;
          letter-spacing: 0.14em;
        }

        .pe-live-products-heading h2 {
          margin-top: 7px;
          color: #103d29;
          font-size: clamp(22px, 3vw, 32px);
          font-weight: 800;
        }

        .pe-live-products-heading button {
          display: inline-flex;
          align-items: center;
          gap: 7px;
          border: 1px solid #d8c49a;
          border-radius: 12px;
          background: #fffdf8;
          color: #103d29;
          padding: 10px 14px;
          font-size: 13px;
          font-weight: 800;
          cursor: pointer;
        }

        .pe-live-grid {
          display: grid;
          grid-template-columns: repeat(4, minmax(0, 1fr));
          gap: 16px;
        }

        .pe-live-card {
          overflow: hidden;
          border: 1px solid #ead6a8;
          border-radius: 18px;
          background: rgba(255, 255, 255, 0.86);
          box-shadow: 0 10px 28px rgba(91, 65, 35, 0.07);
        }

        .pe-live-image {
          height: 210px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #fffaf0;
          color: #a47d36;
        }

        .pe-live-image img {
          width: 100%;
          height: 100%;
          object-fit: contain;
        }

        .pe-live-card-body { padding: 16px; }

        .pe-live-category {
          display: inline-block;
          border-radius: 999px;
          background: #f5edda;
          color: #80652e;
          padding: 4px 9px;
          font-size: 10px;
          font-weight: 800;
        }

        .pe-live-card-body h3 {
          margin-top: 8px;
          color: #24432e;
          font-size: 16px;
          font-weight: 800;
        }

        .pe-live-card-body p {
          margin: 5px 0 10px;
          color: #887b65;
          font-size: 12px;
        }

        .pe-live-card-body strong {
          color: #75531f;
          font-size: 22px;
        }

        .pe-live-state {
          border: 1px dashed #d8c49a;
          border-radius: 16px;
          background: rgba(255, 253, 248, 0.8);
          padding: 28px;
          text-align: center;
          color: #887b65;
        }

        .pe-live-error { color: #a23a32; }

        @media (max-width: 1100px) {
          .pe-live-grid { grid-template-columns: repeat(3, minmax(0, 1fr)); }
        }

        @media (max-width: 760px) {
          .pe-live-grid { grid-template-columns: repeat(2, minmax(0, 1fr)); }
          .pe-live-products { padding: 34px 12px 62px; }
          .pe-live-image { height: 170px; }
        }

        @media (max-width: 420px) {
          .pe-live-products-heading { align-items: center; }
          .pe-live-products-heading button { padding: 9px 10px; }
          .pe-live-grid { gap: 9px; }
          .pe-live-image { height: 140px; }
          .pe-live-card-body { padding: 11px; }
          .pe-live-card-body h3 { font-size: 14px; }
          .pe-live-card-body strong { font-size: 18px; }
        }
      `}</style>
    </>
  );
}

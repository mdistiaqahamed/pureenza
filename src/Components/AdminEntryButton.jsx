import { ShieldCheck } from "lucide-react";

export default function AdminEntryButton() {
  const openAdmin = () => window.location.assign("/admin");

  return (
    <>
      <button
        type="button"
        onClick={openAdmin}
        className="pe-admin-entry"
        aria-label="Admin Login"
      >
        <ShieldCheck size={18} />
        <span>Admin Login</span>
      </button>

      <style>{`
        .pe-admin-entry {
          position: fixed;
          right: 18px;
          bottom: 18px;
          z-index: 80;
          display: inline-flex;
          align-items: center;
          gap: 8px;
          min-height: 46px;
          padding: 10px 16px;
          border: 1px solid #d8b55f;
          border-radius: 999px;
          background: linear-gradient(135deg, #103d29, #18583b);
          color: #fff8df;
          font-size: 13px;
          font-weight: 800;
          box-shadow: 0 10px 28px rgba(16, 61, 41, 0.28);
          cursor: pointer;
          transition: transform 0.2s ease, box-shadow 0.2s ease;
        }

        .pe-admin-entry:hover {
          transform: translateY(-3px);
          box-shadow: 0 14px 32px rgba(16, 61, 41, 0.34);
        }

        @media (max-width: 640px) {
          .pe-admin-entry {
            right: 12px;
            bottom: 12px;
            min-height: 42px;
            padding: 9px 13px;
            font-size: 12px;
          }
        }
      `}</style>
    </>
  );
}

import { useState } from "react";
import { LogOut, Save, CheckCircle, LayoutDashboard } from "lucide-react";
import AuthForm from "./AuthForm";
import { friendlyAuthError } from "../customerAuth";

export default function CustomerAccount({ customer }) {
  const { user, profile, setProfile, signOut, authFetch } = customer;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);

  const values = form || {
    name: profile?.name || user?.name || "",
    phone: profile?.phone || user?.phone?.replace(/^88/, "") || "",
    address: profile?.address || "",
  };
  const set = (key) => (event) => {
    setSaved(false);
    setForm({ ...values, [key]: event.target.value });
  };

  const handleSave = async (event) => {
    event.preventDefault();
    setBusy(true);
    setError("");
    try {
      const data = await authFetch("/api/customer/me", { method: "PUT", body: JSON.stringify(values) });
      if (data.success) {
        setProfile(data.customer);
        setForm(null);
        setSaved(true);
      } else {
        setError("সেভ করা যায়নি। আবার চেষ্টা করুন।");
      }
    } catch (err) {
      setError(friendlyAuthError(err) || "সার্ভারের সাথে যোগ হচ্ছে না। একটু পরে আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="pe-cacc">
      <style>{`
        .pe-cacc { margin-bottom: 14px; }
        .pe-cacc-user { display: flex; align-items: center; gap: 12px; margin-bottom: 12px; }
        .pe-cacc-avatar { width: 46px; height: 46px; flex-shrink: 0; border-radius: 50%; background: #103d29; color: #fff; display: grid; place-items: center; font-weight: 800; font-size: 18px; object-fit: cover; }
        .pe-cacc-user b { display: block; color: #14261e; font-size: 15px; }
        .pe-cacc-user small { color: #6b7a70; font-size: 12px; word-break: break-all; }
        .pe-cacc-dash { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 12px; min-height: 46px; border-radius: 12px; background: #103d29; color: #fff; font-size: 14px; font-weight: 800; text-decoration: none; }
        .pe-cacc form { display: grid; gap: 10px; }
        .pe-cacc label { display: block; margin-bottom: 4px; color: #3d4d43; font-size: 12px; font-weight: 700; }
        .pe-cacc input, .pe-cacc textarea { width: 100%; box-sizing: border-box; padding: 11px 12px; border: 1px solid #E4D0A0; border-radius: 12px; background: #FFFBF0; color: #14261e; font: inherit; font-size: 14px; outline: none; }
        .pe-cacc input:focus, .pe-cacc textarea:focus { border-color: #103d29; box-shadow: 0 0 0 3px rgba(16,61,41,.12); }
        .pe-cacc-row { display: flex; gap: 8px; }
        .pe-cacc-save { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; border: 0; border-radius: 12px; background: #103d29; color: #fff; font-size: 14px; font-weight: 800; cursor: pointer; }
        .pe-cacc-save:disabled { opacity: .65; }
        .pe-cacc-out { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 44px; padding: 0 14px; border: 1px solid #E4D0A0; border-radius: 12px; background: #FFFBF0; color: #3d4d43; font-size: 13px; font-weight: 700; cursor: pointer; }
        .pe-cacc-err { margin: 0; color: #b42318; font-size: 12.5px; font-weight: 700; line-height: 1.6; }
        .pe-cacc-ok { display: flex; align-items: center; gap: 5px; margin: 0; color: #0f6b3f; font-size: 12.5px; font-weight: 700; }
      `}</style>

      {!user ? (
        <AuthForm customer={customer} />
      ) : (
        <>
          <div className="pe-cacc-user">
            {user.photo ? (
              <img className="pe-cacc-avatar" src={user.photo} alt="" referrerPolicy="no-referrer" />
            ) : (
              <span className="pe-cacc-avatar">{(values.name || user.name || user.phone || user.email || "?").charAt(0).toUpperCase()}</span>
            )}
            <div>
              <b>{values.name || "স্বাগতম"}</b>
              <small>{user.phone ? `0${user.phone.slice(3)}` : user.email}</small>
            </div>
          </div>

          <a className="pe-cacc-dash" href="/account">
            <LayoutDashboard size={16} /> আমার অর্ডার ও ট্র্যাকিং
          </a>

          <form onSubmit={handleSave}>
            <div>
              <label>নাম</label>
              <input type="text" required value={values.name} onChange={set("name")} placeholder="আপনার নাম" />
            </div>
            <div>
              <label>মোবাইল নম্বর</label>
              <input type="tel" value={values.phone} onChange={set("phone")} placeholder="017XXXXXXXX" />
            </div>
            <div>
              <label>ডেলিভারি ঠিকানা</label>
              <textarea rows={2} value={values.address} onChange={set("address")} placeholder="বাসা, রোড, এলাকা, শহর" />
            </div>
            {error && <p role="alert" className="pe-cacc-err">{error}</p>}
            {saved && <p className="pe-cacc-ok"><CheckCircle size={13} /> সেভ হয়েছে — পরের অর্ডারে এই তথ্য নিজে থেকে বসবে</p>}
            <div className="pe-cacc-row">
              <button type="submit" className="pe-cacc-save" disabled={busy}><Save size={15} /> {busy ? "সেভ হচ্ছে…" : "সেভ করুন"}</button>
              <button type="button" className="pe-cacc-out" onClick={() => signOut()}><LogOut size={14} /> সাইন আউট</button>
            </div>
          </form>
        </>
      )}
    </section>
  );
}

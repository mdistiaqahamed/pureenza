import { useState } from "react";
import { LogOut, Save, CheckCircle, LayoutDashboard } from "lucide-react";
import { friendlyAuthError } from "../customerAuth";

const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.9 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

export default function CustomerAccount({ customer }) {
  const { user, profile, setProfile, ready, signIn, signOut, authFetch } = customer;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState(null);
  const [saved, setSaved] = useState(false);

  const values = form || {
    name: profile?.name || user?.name || "",
    phone: profile?.phone || "",
    address: profile?.address || "",
  };
  const set = (key) => (event) => {
    setSaved(false);
    setForm({ ...values, [key]: event.target.value });
  };

  const handleSignIn = async () => {
    setError("");
    setBusy(true);
    try {
      await signIn();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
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
    } catch {
      setError("সার্ভারের সাথে যোগ হচ্ছে না। একটু পরে আবার চেষ্টা করুন।");
    } finally {
      setBusy(false);
    }
  };

  return (
    <section className="pe-cacc">
      <style>{`
        .pe-cacc { margin-bottom: 14px; padding: 14px; border: 1px solid rgba(241,217,156,.3); border-radius: 18px; background: linear-gradient(160deg, rgba(255,248,230,.09), rgba(255,248,230,.03)); }
        .pe-cacc h3 { margin: 0 0 4px; color: #fff6df; font-size: 15px; font-weight: 800; }
        .pe-cacc p.sub { margin: 0 0 11px; color: rgba(255,246,223,.66); font-size: 11.5px; line-height: 1.7; }
        .pe-cacc ul { margin: 0 0 12px; padding: 0; list-style: none; display: grid; gap: 5px; }
        .pe-cacc li { display: flex; align-items: center; gap: 7px; color: rgba(255,246,223,.82); font-size: 12px; font-weight: 600; }
        .pe-cacc li svg { color: #6ee7b7; flex-shrink: 0; }
        .pe-google { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 46px; border: 0; border-radius: 12px; background: #fff; color: #1f2937; font-size: 14px; font-weight: 800; cursor: pointer; }
        .pe-google:disabled { opacity: .65; cursor: wait; }
        .pe-cacc-err { margin: 9px 0 0; color: #fca5a5; font-size: 11.5px; font-weight: 700; line-height: 1.6; }
        .pe-cacc-user { display: flex; align-items: center; gap: 11px; margin-bottom: 12px; }
        .pe-cacc-avatar { width: 46px; height: 46px; flex-shrink: 0; border-radius: 50%; border: 2px solid #d7ac39; background: #0b2c1e; color: #ffe9ad; display: grid; place-items: center; font-weight: 800; font-size: 18px; object-fit: cover; }
        .pe-cacc-user b { display: block; color: #fff6df; font-size: 14px; }
        .pe-cacc-user small { color: rgba(255,246,223,.6); font-size: 11px; word-break: break-all; }
        .pe-cacc-dash { display: flex; align-items: center; justify-content: center; gap: 8px; margin-bottom: 12px; min-height: 44px; border-radius: 12px; background: linear-gradient(110deg,#d4aa5a,#f1d99c,#d4aa5a); color: #3f2c0d; font-size: 13px; font-weight: 800; text-decoration: none; }
        .pe-cacc form { display: grid; gap: 9px; }
        .pe-cacc label { display: block; margin-bottom: 4px; color: #ffe9ad; font-size: 11px; font-weight: 700; }
        .pe-cacc input, .pe-cacc textarea { width: 100%; box-sizing: border-box; padding: 10px 12px; border: 1px solid rgba(241,217,156,.28); border-radius: 12px; background: rgba(3,20,13,.42); color: #fff6df; font: inherit; font-size: 13px; outline: none; }
        .pe-cacc-row { display: flex; gap: 8px; }
        .pe-cacc-save { flex: 1; display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 42px; border: 1px solid #f1d99c; border-radius: 12px; background: linear-gradient(110deg,#d4aa5a,#f1d99c,#d4aa5a); color: #3f2c0d; font-size: 13px; font-weight: 800; cursor: pointer; }
        .pe-cacc-out { display: flex; align-items: center; justify-content: center; gap: 6px; min-height: 42px; padding: 0 14px; border: 1px solid rgba(241,217,156,.35); border-radius: 12px; background: transparent; color: #ffe9ad; font-size: 12px; font-weight: 700; cursor: pointer; }
        .pe-cacc-ok { display: flex; align-items: center; gap: 5px; margin: 0; color: #6ee7b7; font-size: 11.5px; font-weight: 700; }
      `}</style>

      {!user ? (
        <>
          <h3>অ্যাকাউন্ট খুলুন বা সাইন ইন করুন</h3>
          <p className="sub">আপনার Gmail দিয়ে এক ক্লিকেই অ্যাকাউন্ট তৈরি হয়। আলাদা পাসওয়ার্ড লাগে না।</p>
          <ul>
            <li><CheckCircle size={14} /> যেকোনো ফোন থেকে সব অর্ডারের অবস্থা দেখুন</li>
            <li><CheckCircle size={14} /> ঠিকানা সেভ থাকে, পরের অর্ডার হয় দ্রুত</li>
            <li><CheckCircle size={14} /> অর্ডারের ইতিহাস সবসময় হাতের কাছে</li>
          </ul>
          <button type="button" className="pe-google" onClick={handleSignIn} disabled={busy}>
            <GoogleLogo /> {busy ? "অপেক্ষা করুন…" : "Google দিয়ে চালিয়ে যান"}
          </button>
          {error && <p role="alert" className="pe-cacc-err">{error}</p>}
        </>
      ) : (
        <>
          <div className="pe-cacc-user">
            {user.photo ? (
              <img className="pe-cacc-avatar" src={user.photo} alt="" referrerPolicy="no-referrer" />
            ) : (
              <span className="pe-cacc-avatar">{(user.name || user.email || "?").charAt(0).toUpperCase()}</span>
            )}
            <div>
              <b>{values.name || "স্বাগতম"}</b>
              <small>{user.email}</small>
            </div>
          </div>

          <a className="pe-cacc-dash" href="/account">
            <LayoutDashboard size={16} /> আমার ড্যাশবোর্ড — অর্ডার ও ট্র্যাকিং দেখুন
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
              <button type="submit" className="pe-cacc-save" disabled={busy}><Save size={15} /> {busy ? "সেভ হচ্ছে…" : "তথ্য সেভ করুন"}</button>
              <button type="button" className="pe-cacc-out" onClick={() => signOut()}><LogOut size={14} /> সাইন আউট</button>
            </div>
          </form>
        </>
      )}
      {!ready && !user && <span hidden />}
    </section>
  );
}

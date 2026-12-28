import { useState } from "react";
import { Eye, EyeOff, Lock, Phone, UserRound } from "lucide-react";
import { friendlyAuthError } from "../customerAuth";

const GoogleLogo = () => (
  <svg width="18" height="18" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="#EA4335" d="M24 9.5c3.5 0 6.6 1.2 9.1 3.6l6.8-6.8C35.8 2.4 30.3 0 24 0 14.6 0 6.5 5.4 2.6 13.2l7.9 6.1C12.4 13.6 17.7 9.5 24 9.5z" />
    <path fill="#4285F4" d="M46.1 24.5c0-1.6-.1-3.1-.4-4.5H24v9h12.4c-.5 2.9-2.2 5.3-4.6 6.9l7.4 5.8c4.3-4 6.9-9.9 6.9-17.2z" />
    <path fill="#FBBC05" d="M10.5 28.7a14.5 14.5 0 0 1 0-9.4l-7.9-6.1a24 24 0 0 0 0 21.6l7.9-6.1z" />
    <path fill="#34A853" d="M24 48c6.5 0 11.9-2.1 15.9-5.8l-7.4-5.8c-2.1 1.4-4.9 2.3-8.5 2.3-6.3 0-11.6-4.1-13.5-9.8l-7.9 6.1C6.5 42.6 14.6 48 24 48z" />
  </svg>
);

/**
 * লগইন / নতুন অ্যাকাউন্ট — ফোন নম্বর + পাসওয়ার্ড, অথবা Google।
 * customer = useCustomer() এর ফল
 */
export default function AuthForm({ customer }) {
  const { signIn, signInPhone, signUpPhone } = customer;
  const [mode, setMode] = useState("login");
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const run = async (task) => {
    setError("");
    setBusy(true);
    try {
      await task();
    } catch (err) {
      setError(friendlyAuthError(err));
    } finally {
      setBusy(false);
    }
  };

  const submit = (event) => {
    event.preventDefault();
    run(() => (mode === "login" ? signInPhone(phone, password) : signUpPhone({ name: name.trim(), phone, password })));
  };

  return (
    <div className="pe-auth">
      <style>{`
        .pe-auth { color: #14261e; }
        .pe-auth-tabs { display: grid; grid-template-columns: 1fr 1fr; gap: 4px; padding: 4px; margin-bottom: 14px; border-radius: 12px; background: #F3E4B8; }
        .pe-auth-tabs button { min-height: 40px; border: 0; border-radius: 9px; background: transparent; color: #4b5b52; font: inherit; font-size: 14px; font-weight: 800; cursor: pointer; }
        .pe-auth-tabs button.on { background: #FFFBF0; color: #103d29; box-shadow: 0 2px 8px -3px rgba(16,61,41,.35); }
        .pe-auth form { display: grid; gap: 10px; }
        .pe-auth .pe-auth-field { position: relative; display: block; margin: 0; }
        .pe-auth .pe-auth-field > svg { position: absolute; left: 13px; top: 50%; transform: translateY(-50%); color: #7b897f; pointer-events: none; }
        .pe-auth .pe-auth-field input { width: 100%; box-sizing: border-box; min-height: 48px; padding: 0 44px 0 40px; border: 1px solid #E4D0A0; border-radius: 12px; background: #FFFBF0; color: #14261e; font: inherit; font-size: 15px; outline: none; }
        .pe-auth .pe-auth-field input:focus { border-color: #103d29; box-shadow: 0 0 0 3px rgba(16,61,41,.12); }
        .pe-auth .pe-auth-eye { position: absolute; right: 6px; top: 50%; transform: translateY(-50%); width: 38px; height: 38px; display: grid; place-items: center; border: 0; background: transparent; color: #7b897f; cursor: pointer; }
        .pe-auth-go { min-height: 48px; border: 0; border-radius: 12px; background: #103d29; color: #fff; font: inherit; font-size: 15px; font-weight: 800; cursor: pointer; transition: background .2s; }
        .pe-auth-go:hover { background: #0b2c1e; }
        .pe-auth-go:disabled, .pe-auth-g:disabled { opacity: .65; cursor: wait; }
        .pe-auth-or { display: flex; align-items: center; gap: 10px; margin: 14px 0; color: #7b897f; font-size: 12px; font-weight: 700; }
        .pe-auth-or::before, .pe-auth-or::after { content: ""; flex: 1; height: 1px; background: #E4D0A0; }
        .pe-auth-g { display: flex; align-items: center; justify-content: center; gap: 10px; width: 100%; min-height: 48px; border: 1px solid #E4D0A0; border-radius: 12px; background: #FFFBF0; color: #1f2937; font: inherit; font-size: 15px; font-weight: 800; cursor: pointer; }
        .pe-auth-g:hover { background: #FBF1D8; }
        .pe-auth-err { margin: 2px 0 0; color: #b42318; font-size: 13px; font-weight: 700; line-height: 1.6; }
        .pe-auth-hint { margin: 12px 0 0; color: #6b7a70; font-size: 12px; line-height: 1.7; text-align: center; }
      `}</style>

      <div className="pe-auth-tabs" role="tablist">
        <button type="button" role="tab" aria-selected={mode === "login"} className={mode === "login" ? "on" : ""} onClick={() => { setMode("login"); setError(""); }}>
          লগইন
        </button>
        <button type="button" role="tab" aria-selected={mode === "signup"} className={mode === "signup" ? "on" : ""} onClick={() => { setMode("signup"); setError(""); }}>
          নতুন অ্যাকাউন্ট
        </button>
      </div>

      <form onSubmit={submit}>
        {mode === "signup" && (
          <label className="pe-auth-field">
            <UserRound size={18} />
            <input type="text" required autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="আপনার নাম" />
          </label>
        )}
        <label className="pe-auth-field">
          <Phone size={18} />
          <input type="tel" required inputMode="tel" autoComplete="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="মোবাইল নম্বর (017XXXXXXXX)" />
        </label>
        <label className="pe-auth-field">
          <Lock size={18} />
          <input
            type={show ? "text" : "password"}
            required
            minLength={6}
            autoComplete={mode === "login" ? "current-password" : "new-password"}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder={mode === "login" ? "পাসওয়ার্ড" : "নতুন পাসওয়ার্ড (কমপক্ষে ৬ অক্ষর)"}
          />
          <button type="button" className="pe-auth-eye" onClick={() => setShow((v) => !v)} aria-label={show ? "পাসওয়ার্ড লুকান" : "পাসওয়ার্ড দেখুন"}>
            {show ? <EyeOff size={18} /> : <Eye size={18} />}
          </button>
        </label>
        <button type="submit" className="pe-auth-go" disabled={busy}>
          {busy ? "অপেক্ষা করুন…" : mode === "login" ? "লগইন করুন" : "অ্যাকাউন্ট খুলুন"}
        </button>
      </form>

      <div className="pe-auth-or">অথবা</div>

      <button type="button" className="pe-auth-g" disabled={busy} onClick={() => run(signIn)}>
        <GoogleLogo /> Google দিয়ে চালিয়ে যান
      </button>

      {error && <p role="alert" className="pe-auth-err">{error}</p>}
      <p className="pe-auth-hint">পাসওয়ার্ড ভুলে গেলে WhatsApp-এ জানান: +880 1711-773290</p>
    </div>
  );
}

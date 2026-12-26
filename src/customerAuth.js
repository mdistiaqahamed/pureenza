import { useCallback, useEffect, useRef, useState } from "react";
import { API_URL } from "./api";

// Firebase শুধু দরকার হলে লোড হয়, যাতে সাইট হালকা থাকে
let modulePromise;
const load = () => {
  if (!modulePromise) {
    modulePromise = Promise.all([import("./firebase"), import("firebase/auth")]).then(
      ([firebase, authModule]) => ({ auth: firebase.auth, ...authModule })
    );
  }
  return modulePromise;
};

const FLAG = "peCustomerSignedIn";
const readFlag = () => {
  try {
    return localStorage.getItem(FLAG) === "1";
  } catch {
    return false;
  }
};
const writeFlag = (on) => {
  try {
    if (on) localStorage.setItem(FLAG, "1");
    else localStorage.removeItem(FLAG);
  } catch {
    /* ignore */
  }
};

// ফোন নম্বর দিয়ে লগইন: নম্বরটাকে একটা অদৃশ্য ইমেইল ঠিকানায় রূপ দিই (SMS খরচ ছাড়াই)
const PHONE_DOMAIN = "phone.pureenza.com";

// 017XXXXXXXX / +88017XXXXXXXX / 88017XXXXXXXX → 8801XXXXXXXXX, ভুল হলে ""
export const normalizePhone = (value) => {
  const digits = String(value || "").replace(/[^\d]/g, "");
  let local = digits;
  if (local.startsWith("880")) local = local.slice(2);
  else if (!local.startsWith("0")) local = `0${local}`;
  return /^01[3-9]\d{8}$/.test(local) ? `88${local}` : "";
};
const phoneToEmail = (phone) => `${phone}@${PHONE_DOMAIN}`;
const phoneFromEmail = (email) => (String(email || "").endsWith(`@${PHONE_DOMAIN}`) ? String(email).split("@")[0] : "");

export const friendlyAuthError = (error) => {
  const code = error?.code || "";
  if (code === "auth/invalid-phone") return "সঠিক মোবাইল নম্বর দিন, যেমন: 017XXXXXXXX";
  if (code === "auth/email-already-in-use") return "এই নম্বরে আগেই অ্যাকাউন্ট আছে। \"লগইন\" ট্যাবে গিয়ে পাসওয়ার্ড দিন।";
  if (code === "auth/invalid-credential" || code === "auth/wrong-password" || code === "auth/user-not-found" || code === "auth/invalid-login-credentials")
    return "নম্বর বা পাসওয়ার্ড মিলছে না। আবার দেখুন।";
  if (code === "auth/weak-password") return "পাসওয়ার্ড কমপক্ষে ৬ অক্ষরের দিন।";
  if (code === "auth/too-many-requests") return "অনেকবার চেষ্টা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return "";
  if (code === "auth/popup-blocked") return "ব্রাউজার পপ-আপ আটকে দিয়েছে। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।";
  if (code === "auth/unauthorized-domain") return "এই ওয়েবসাইটের ঠিকানা Firebase-এ অনুমোদিত নয়। অ্যাডমিন Authorized domains-এ যোগ করলে ঠিক হবে।";
  if (code === "auth/operation-not-allowed") return "এই লগইন পদ্ধতি এখনো চালু করা হয়নি। অ্যাডমিন Firebase-এ Email/Password চালু করলে ঠিক হবে।";
  if (code === "auth/network-request-failed") return "ইন্টারনেট সংযোগ নেই। আবার চেষ্টা করুন।";
  return "সাইন ইন করা গেল না। একটু পরে আবার চেষ্টা করুন।";
};

/**
 * গ্রাহকের Google অ্যাকাউন্ট।
 * active = true হলে (অ্যাকাউন্ট/চেকআউট খোলা) বা আগে সাইন ইন করা থাকলে Firebase চালু হয়।
 */
export default function useCustomer(active) {
  const [user, setUser] = useState(null);
  const [profile, setProfile] = useState(null);
  const [ready, setReady] = useState(false);
  const started = useRef(false);

  useEffect(() => {
    if (started.current || (!active && !readFlag())) return;
    started.current = true;
    load()
      .then(({ auth, onAuthStateChanged }) =>
        onAuthStateChanged(auth, (next) => {
          const phone = phoneFromEmail(next?.email);
          setUser(
            next
              ? { uid: next.uid, name: next.displayName || "", email: phone ? "" : next.email || "", phone, photo: next.photoURL || "" }
              : null
          );
          if (!next) setProfile(null);
          writeFlag(Boolean(next));
          setReady(true);
        })
      )
      .catch(() => setReady(true));
  }, [active]);

  const getToken = useCallback(async () => {
    const { auth } = await load();
    return auth.currentUser ? auth.currentUser.getIdToken() : null;
  }, []);

  const authFetch = useCallback(
    async (path, options = {}) => {
      const token = await getToken();
      if (!token) throw new Error("not-signed-in");
      const response = await fetch(`${API_URL}${path}`, {
        ...options,
        headers: { "Content-Type": "application/json", ...(options.headers || {}), Authorization: `Bearer ${token}` },
      });
      return response.json();
    },
    [getToken]
  );

  // সাইন ইন হলে প্রোফাইল আনি (প্রথমবার হলে সার্ভারে অ্যাকাউন্ট তৈরি হয়)
  useEffect(() => {
    if (!user || !API_URL) return;
    let cancelled = false;
    authFetch("/api/customer/me")
      .then((data) => !cancelled && data.success && setProfile(data.customer))
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [user, authFetch]);

  const signIn = useCallback(async () => {
    const { auth, GoogleAuthProvider, signInWithPopup, signInWithRedirect } = await load();
    const provider = new GoogleAuthProvider();
    provider.setCustomParameters({ prompt: "select_account" });
    try {
      await signInWithPopup(auth, provider);
    } catch (error) {
      // পপ-আপ আটকালে বা সমর্থিত না হলে সরাসরি Google-এর পেজে নিয়ে যাই, ফিরে এসে সাইন ইন হয়ে যাবে
      if (
        error?.code === "auth/popup-blocked" ||
        error?.code === "auth/operation-not-supported-in-this-environment"
      ) {
        writeFlag(true);
        await signInWithRedirect(auth, provider);
        return;
      }
      throw error;
    }
  }, []);

  // ফোন নম্বর + পাসওয়ার্ডে লগইন
  const signInPhone = useCallback(async (phoneInput, password) => {
    const phone = normalizePhone(phoneInput);
    if (!phone) throw Object.assign(new Error("invalid phone"), { code: "auth/invalid-phone" });
    const { auth, signInWithEmailAndPassword } = await load();
    await signInWithEmailAndPassword(auth, phoneToEmail(phone), password);
  }, []);

  // নতুন অ্যাকাউন্ট: নাম, ফোন, পাসওয়ার্ড — এক ধাপেই, ভেরিফিকেশন ছাড়া
  const signUpPhone = useCallback(async ({ name, phone: phoneInput, password }) => {
    const phone = normalizePhone(phoneInput);
    if (!phone) throw Object.assign(new Error("invalid phone"), { code: "auth/invalid-phone" });
    const { auth, createUserWithEmailAndPassword, updateProfile } = await load();
    const cred = await createUserWithEmailAndPassword(auth, phoneToEmail(phone), password);
    try {
      if (name) await updateProfile(cred.user, { displayName: name });
      const token = await cred.user.getIdToken(true);
      await fetch(`${API_URL}/api/customer/me`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ name, phone: `0${phone.slice(3)}`, address: "" }),
      });
    } catch {
      /* নাম/ফোন পরে প্রোফাইল থেকেও দেওয়া যাবে */
    }
  }, []);

  const signOut = useCallback(async () => {
    const { auth, signOut: fbSignOut } = await load();
    await fbSignOut(auth);
    setProfile(null);
  }, []);

  return { user, profile, setProfile, ready, signIn, signInPhone, signUpPhone, signOut, getToken, authFetch };
}

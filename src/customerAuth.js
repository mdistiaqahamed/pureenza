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

export const friendlyAuthError = (error) => {
  const code = error?.code || "";
  if (code === "auth/popup-closed-by-user" || code === "auth/cancelled-popup-request") return "";
  if (code === "auth/popup-blocked") return "ব্রাউজার পপ-আপ আটকে দিয়েছে। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন।";
  if (code === "auth/unauthorized-domain") return "এই ওয়েবসাইটের ঠিকানা Firebase-এ অনুমোদিত নয়। অ্যাডমিন Authorized domains-এ যোগ করলে ঠিক হবে।";
  if (code === "auth/operation-not-allowed") return "Google সাইন ইন এখনো চালু করা হয়নি।";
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
          setUser(next ? { uid: next.uid, name: next.displayName || "", email: next.email || "", photo: next.photoURL || "" } : null);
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

  const signOut = useCallback(async () => {
    const { auth, signOut: fbSignOut } = await load();
    await fbSignOut(auth);
    setProfile(null);
  }, []);

  return { user, profile, setProfile, ready, signIn, signOut, getToken, authFetch };
}

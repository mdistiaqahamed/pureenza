
import { useState, useEffect, useCallback } from "react";

import {
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  onAuthStateChanged,
  setPersistence,
  browserLocalPersistence,
} from "firebase/auth";

import { auth } from "../firebase";

// Admin configuration
const ADMIN_EMAIL = "info.pureenza@gmail.com";

// Backend URL from frontend .env
const API_BASE_URL = String(
  import.meta.env.VITE_API_URL || ""
)
  .trim()
  .replace(/\/+$/, "");

// Custom backend error
class BackendError extends Error {
  constructor(message, status = 0) {
    super(message);
    this.name = "BackendError";
    this.status = status;
  }
}

// Verify backend URL
function getBackendUrl() {
  if (!API_BASE_URL) {
    throw new BackendError(
      "Backend URL সেট করা নেই। VITE_API_URL পরীক্ষা করুন।"
    );
  }

  try {
    const url = new URL(API_BASE_URL);

    if (
      url.protocol !== "https:" &&
      url.hostname !== "localhost" &&
      url.hostname !== "127.0.0.1"
    ) {
      throw new Error("HTTPS required");
    }
  } catch {
    throw new BackendError(
      "Backend URL সঠিক নয়। সঠিক HTTPS URL দিন।"
    );
  }

  return API_BASE_URL;
}

// Backend admin verification
async function verifyAdminWithBackend(token) {
  const baseUrl = getBackendUrl();

  const controller = new AbortController();

  const timeout = setTimeout(() => {
    controller.abort();
  }, 12000);

  try {
    const response = await fetch(
      `${baseUrl}/api/admin/check`,
      {
        method: "GET",
        headers: {
          Authorization: `Bearer ${token}`,
        },
        signal: controller.signal,
      }
    );

    const data = await response.json().catch(() => ({}));

    if (!response.ok || !data.success) {
      throw new BackendError(
        data.error ||
          data.message ||
          `Admin verification failed (${response.status})`,
        response.status
      );
    }

    return data;

  } catch (error) {
    if (error instanceof BackendError) {
      throw error;
    }

    if (error.name === "AbortError") {
      throw new BackendError(
        "Backend Server উত্তর দিচ্ছে না। আবার চেষ্টা করুন।"
      );
    }

    console.error("Backend Network Error:", error);

    throw new BackendError(
      "Backend Server-এর সাথে সংযোগ করা যাচ্ছে না।"
    );

  } finally {
    clearTimeout(timeout);
  }
}

export default function AdminGate({ children }) {
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const [loading, setLoading] = useState(false);
  const [checkingAuth, setCheckingAuth] = useState(true);

  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const [authorized, setAuthorized] = useState(false);

  // Firebase session verification
  useEffect(() => {
    let active = true;

    const unsubscribe = onAuthStateChanged(
      auth,
      async (user) => {
        if (!active) return;

        setCheckingAuth(true);

        if (!user) {
          setAuthorized(false);
          setCheckingAuth(false);
          return;
        }

        try {
          // Verify correct admin email
          if (user.email !== ADMIN_EMAIL) {
            await signOut(auth);
            throw new BackendError(
              "এই Account-এর Admin Access নেই.",
              403
            );
          }

          // Get Firebase token
          const token = await user.getIdToken();

          // Verify token with backend
          await verifyAdminWithBackend(token);

          if (!active) return;

          setAuthorized(true);
          setError("");

        } catch (err) {
          console.error(
            "Admin Session Verification:",
            err
          );

          if (!active) return;

          setAuthorized(false);

          // Only sign out when authorization is rejected
          if (
            err.status === 401 ||
            err.status === 403
          ) {
            await signOut(auth).catch(() => {});
          }

          setError(
            err.message ||
              "Admin Account যাচাই করা যায়নি।"
          );

        } finally {
          if (active) {
            setCheckingAuth(false);
          }
        }
      }
    );

    return () => {
      active = false;
      unsubscribe();
    };
  }, []);

  // Admin login
  const login = async (e) => {
    e.preventDefault();

    setError("");
    setSuccess("");
    setLoading(true);

    try {
      if (!password.trim()) {
        throw new Error("Password লিখুন।");
      }

      // Save session in this browser
      await setPersistence(
        auth,
        browserLocalPersistence
      );

      // Step 1: Firebase login
      const credential =
        await signInWithEmailAndPassword(
          auth,
          ADMIN_EMAIL,
          password
        );

      const user = credential.user;

      // Step 2: Verify email
      if (user.email !== ADMIN_EMAIL) {
        await signOut(auth);

        throw new Error(
          "এই Account-এর Admin Access নেই।"
        );
      }

      // Step 3: Get fresh Firebase token
      const token = await user.getIdToken(true);

      // Step 4: Verify admin on online backend
      await verifyAdminWithBackend(token);

      // Step 5: Login successful
      setAuthorized(true);
      setPassword("");
      setShowPassword(false);
      setError("");
      setSuccess("");

    } catch (err) {
      console.error("Admin Login Error:", err);

      // Firebase authentication errors
      if (
        err.code === "auth/invalid-credential" ||
        err.code === "auth/wrong-password" ||
        err.code === "auth/user-not-found"
      ) {
        setError(
          "Admin Email অথবা Password সঠিক নয়।"
        );

      } else if (
        err.code === "auth/too-many-requests"
      ) {
        setError(
          "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পর আবার চেষ্টা করুন।"
        );

      } else if (
        err.code === "auth/network-request-failed"
      ) {
        setError(
          "Firebase Connection অথবা Internet পরীক্ষা করুন।"
        );

      } else {
        setError(
          err.message || "Login করা যায়নি। আবার চেষ্টা করুন।"
        );
      }

      // Do not destroy Firebase session for temporary
      // backend network or server errors.
      if (
        err.status === 401 ||
        err.status === 403
      ) {
        await signOut(auth).catch(() => {});
      }

    } finally {
      setLoading(false);
    }
  };

  // Password reset
  const resetPassword = async () => {
    setError("");
    setSuccess("");

    try {
      await sendPasswordResetEmail(
        auth,
        ADMIN_EMAIL
      );

      setSuccess(
        "Gmail-এ Password Reset Link পাঠানো হয়েছে।"
      );

    } catch (err) {
      console.error("Password Reset Error:", err);

      setError(
        err.code === "auth/network-request-failed"
          ? "Internet Connection পরীক্ষা করুন।"
          : "Password Reset Email পাঠানো যায়নি।"
      );
    }
  };

  // Loading screen
  if (checkingAuth) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#103D29]">
        <p className="font-semibold text-[#FFF9ED]">
          Pure Enza Admin যাচাই করা হচ্ছে...
        </p>
      </main>
    );
  }

  // Authorized admin
  if (authorized) {
    return children;
  }

  // Admin login screen
  return (
    <main className="flex min-h-screen items-center justify-center bg-[#103D29] p-4">

      <form
        onSubmit={login}
        className="w-full max-w-sm space-y-5 rounded-3xl bg-[#FFF9ED] p-8 shadow-2xl"
      >

        {/* Header */}
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#103D29]">
            Pure Enza
          </h1>

          <p className="mt-1 text-sm text-[#A77B24]">
            ADMIN DASHBOARD
          </p>
        </div>

        {/* Admin Email */}
        <div className="rounded-xl bg-white px-4 py-3 text-center text-sm text-[#103D29]">
          {ADMIN_EMAIL}
        </div>

        {/* Password */}
        <div className="relative">

          <input
            type={showPassword ? "text" : "password"}
            required
            autoFocus
            value={password}
            onChange={(e) =>
              setPassword(e.target.value)
            }
            placeholder="Enter Admin Password"
            autoComplete="current-password"
            className="w-full rounded-xl border border-[#D9BC79] bg-white px-4 py-4 pr-12 text-[#14261E] outline-none focus:ring-2 focus:ring-[#A77B24]"
          />

          <button
            type="button"
            onClick={() =>
              setShowPassword((prev) => !prev)
            }
            aria-label={
              showPassword
                ? "Hide password"
                : "Show password"
            }
            className="absolute right-4 top-1/2 -translate-y-1/2 text-[#A77B24]"
          >
            {showPassword ? (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7-10-7-10-7Z" />
                <circle cx="12" cy="12" r="3" />
              </svg>
            ) : (
              <svg
                xmlns="http://www.w3.org/2000/svg"
                width="22"
                height="22"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
              >
                <path d="M3 3l18 18" />
                <path d="M10.6 10.6a2 2 0 0 0 2.8 2.8" />
                <path d="M9.9 5.2A10.7 10.7 0 0 1 12 5c6.4 0 10 7 10 7" />
                <path d="M6.2 6.2C3.5 8 2 12 2 12s3.6 7 10 7" />
              </svg>
            )}
          </button>
        </div>

        {/* Error Message */}
        {error && (
          <p className="rounded-lg bg-rose-50 p-3 text-sm text-rose-600">
            {error}
          </p>
        )}

        {/* Success Message */}
        {success && (
          <p className="rounded-lg bg-green-50 p-3 text-sm text-green-700">
            {success}
          </p>
        )}

        {/* Login Button */}
        <button
          type="submit"
          disabled={loading}
          className="w-full rounded-xl bg-[#103D29] py-3 font-bold text-white disabled:opacity-60"
        >
          {loading
            ? "অপেক্ষা করুন..."
            : "ADMIN LOGIN"}
        </button>

        {/* Password Reset */}
        <button
          type="button"
          onClick={resetPassword}
          disabled={loading}
          className="w-full text-center text-sm font-semibold text-[#A77B24] hover:underline"
        >
          Forgot Password?
        </button>

      </form>
    </main>
  );
}

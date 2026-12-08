const RAW_API_URL =
  import.meta.env.VITE_API_URL || "https://YOUR_BACKEND_URL.com";

export const API_URL = String(RAW_API_URL).trim().replace(/\/+$/, "");

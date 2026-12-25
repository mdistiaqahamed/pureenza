// Facebook Graph API ও Anthropic API-র ছোট ক্লায়েন্ট (শুধু fetch, বাড়তি প্যাকেজ লাগে না)।

const GRAPH_VERSION = process.env.FB_GRAPH_VERSION || "v23.0";
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;

export const fbEnv = () => ({
  pageToken: process.env.FB_PAGE_ACCESS_TOKEN || "",
  pageId: process.env.FB_PAGE_ID || "",
  appSecret: process.env.FB_APP_SECRET || "",
  verifyToken: process.env.FB_VERIFY_TOKEN || "",
  anthropicKey: process.env.ANTHROPIC_API_KEY || "",
  model: process.env.ANTHROPIC_MODEL || "claude-haiku-5-5",
});

async function timedFetch(url, options = {}, ms = 20000) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), ms);
  try {
    return await fetch(url, { ...options, signal: controller.signal });
  } finally {
    clearTimeout(timer);
  }
}

const graphError = async (res, what) => {
  const body = await res.json().catch(() => ({}));
  const message = body?.error?.message || `HTTP ${res.status}`;
  // token কখনো লগে বা উত্তরে যায় না
  return new Error(`${what}: ${message}`);
};

/* ---------- Messenger ---------- */

export async function sendMessengerText(psid, text) {
  const { pageToken } = fbEnv();
  const res = await timedFetch(`${GRAPH}/me/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${pageToken}` },
    body: JSON.stringify({
      recipient: { id: psid },
      messaging_type: "RESPONSE",
      // Messenger-এর সীমা ২০০০ অক্ষর
      message: { text: String(text).slice(0, 1900) },
    }),
  });
  if (!res.ok) throw await graphError(res, "Messenger send failed");
  const data = await res.json();
  return data.message_id || "";
}

export async function sendTypingOn(psid) {
  const { pageToken } = fbEnv();
  await timedFetch(`${GRAPH}/me/messages`, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: `Bearer ${pageToken}` },
    body: JSON.stringify({ recipient: { id: psid }, sender_action: "typing_on" }),
  }).catch(() => {});
}

export async function getFbUserName(psid) {
  const { pageToken } = fbEnv();
  try {
    const res = await timedFetch(`${GRAPH}/${psid}?fields=first_name,last_name`, {
      headers: { Authorization: `Bearer ${pageToken}` },
    });
    if (!res.ok) return "";
    const d = await res.json();
    return [d.first_name, d.last_name].filter(Boolean).join(" ");
  } catch {
    return "";
  }
}

/* ---------- পোস্ট ---------- */

// scheduledAt (Date) আজ থেকে ১০ মিনিট–৩০ দিনের মধ্যে হলে Facebook নিজেই সময়মতো পোস্ট করে
// (আমাদের সার্ভার ঘুমিয়ে থাকলেও সমস্যা নেই)। না হলে সঙ্গে সঙ্গে পোস্ট হয়।
export async function publishPagePost({ message, imageUrl, scheduledAt }) {
  const { pageToken, pageId } = fbEnv();
  const now = Date.now();
  const when = scheduledAt ? new Date(scheduledAt).getTime() : 0;
  const scheduleOnFb = when >= now + 10 * 60 * 1000 && when <= now + 29 * 24 * 3600 * 1000;

  const params = new URLSearchParams();
  if (imageUrl) {
    params.set("url", imageUrl);
    params.set("caption", message);
  } else {
    params.set("message", message);
  }
  if (scheduleOnFb) {
    params.set("published", "false");
    params.set("scheduled_publish_time", String(Math.floor(when / 1000)));
  }

  const edge = imageUrl ? "photos" : "feed";
  const res = await timedFetch(`${GRAPH}/${pageId}/${edge}`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded", Authorization: `Bearer ${pageToken}` },
    body: params.toString(),
  });
  if (!res.ok) throw await graphError(res, "Post failed");
  const data = await res.json();
  return { fbPostId: data.post_id || data.id || "", scheduledOnFb: scheduleOnFb };
}

export async function deletePagePost(fbPostId) {
  const { pageToken } = fbEnv();
  const res = await timedFetch(`${GRAPH}/${fbPostId}`, {
    method: "DELETE",
    headers: { Authorization: `Bearer ${pageToken}` },
  });
  if (!res.ok) throw await graphError(res, "Delete post failed");
}

// পেজ ও টোকেন ঠিক আছে কি না যাচাই (অ্যাডমিন স্ট্যাটাস পাতার জন্য)
export async function checkPageToken() {
  const { pageToken, pageId } = fbEnv();
  if (!pageToken || !pageId) return { ok: false, error: "FB_PAGE_ACCESS_TOKEN বা FB_PAGE_ID সেট নেই" };
  try {
    const res = await timedFetch(`${GRAPH}/${pageId}?fields=name`, {
      headers: { Authorization: `Bearer ${pageToken}` },
    });
    if (!res.ok) throw await graphError(res, "Page check failed");
    const d = await res.json();
    return { ok: true, pageName: d.name || "" };
  } catch (error) {
    return { ok: false, error: error.message };
  }
}

/* ---------- Claude ---------- */

export async function callClaude({ system, messages, tools, max_tokens = 700, temperature = 0.3, tool_choice }) {
  const { anthropicKey, model } = fbEnv();
  if (!anthropicKey) throw new Error("ANTHROPIC_API_KEY সেট করা নেই");

  const res = await timedFetch(
    "https://api.anthropic.com/v1/messages",
    {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "x-api-key": anthropicKey,
        "anthropic-version": "2023-06-01",
      },
      body: JSON.stringify({
        model,
        max_tokens,
        temperature,
        system,
        messages,
        ...(tools ? { tools } : {}),
        ...(tool_choice ? { tool_choice } : {}),
      }),
    },
    45000
  );

  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(`Claude API error ${res.status}: ${body?.error?.message || "unknown"}`);
  }
  return res.json();
}

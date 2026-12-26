// Facebook Graph API ও Anthropic API-র ছোট ক্লায়েন্ট (শুধু fetch, বাড়তি প্যাকেজ লাগে না)।

const GRAPH_VERSION = process.env.FB_GRAPH_VERSION || "v23.0";
const GRAPH = `https://graph.facebook.com/${GRAPH_VERSION}`;

export const fbEnv = () => ({
  pageToken: process.env.FB_PAGE_ACCESS_TOKEN || "",
  pageId: process.env.FB_PAGE_ID || "",
  appSecret: process.env.FB_APP_SECRET || "",
  verifyToken: process.env.FB_VERIFY_TOKEN || "",
  anthropicKey: process.env.ANTHROPIC_API_KEY || "",
  geminiKey: process.env.GEMINI_API_KEY || "",
  geminiModel: process.env.GEMINI_MODEL || "gemini-flash-latest",
  // প্রধান মডেল ব্যস্ত বা না পাওয়া গেলে এই মডেলগুলো পরপর চেষ্টা হয় (কমা দিয়ে আলাদা)
  geminiFallbacks: (process.env.GEMINI_FALLBACK_MODELS || "gemini-flash-lite-latest").split(",").map((m) => m.trim()).filter(Boolean),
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

/* ---------- Gemini (ফ্রি বিকল্প): Anthropic-ফরম্যাটকে Gemini-তে বদলে আবার ফেরত আনে ---------- */

// Gemini শুধু OpenAPI-র অংশবিশেষ বোঝে, তাই বাড়তি কী বাদ দিই
const cleanSchema = (n) => {
  if (Array.isArray(n)) return n.map(cleanSchema);
  if (n && typeof n === "object") {
    const out = {};
    for (const [k, v] of Object.entries(n)) if (k !== "additionalProperties" && k !== "$schema") out[k] = cleanSchema(v);
    return out;
  }
  return n;
};

export function toGeminiRequest({ system, messages, tools, max_tokens, temperature, tool_choice }) {
  const names = new Map(); // tool_use id -> নাম
  const contents = messages.map((m) => {
    const blocks = typeof m.content === "string" ? [{ type: "text", text: m.content }] : m.content;
    const parts = [];
    for (const b of blocks) {
      if (b.type === "text") {
        if (b.text) parts.push({ text: b.text });
      } else if (b.type === "tool_use") {
        names.set(b.id, b.name);
        parts.push({ functionCall: { name: b.name, args: b.input || {} }, ...(b._sig ? { thoughtSignature: b._sig } : {}) });
      } else if (b.type === "tool_result") {
        let response;
        try {
          response = JSON.parse(b.content);
        } catch {
          response = { result: String(b.content) };
        }
        if (!response || typeof response !== "object" || Array.isArray(response)) response = { result: response };
        parts.push({ functionResponse: { name: names.get(b.tool_use_id) || "tool", response } });
      }
    }
    return { role: m.role === "assistant" ? "model" : "user", parts: parts.length ? parts : [{ text: " " }] };
  });
  return {
    systemInstruction: { parts: [{ text: system }] },
    contents,
    generationConfig: { maxOutputTokens: max_tokens, temperature },
    ...(tools
      ? {
          tools: [{ functionDeclarations: tools.map((t) => ({ name: t.name, description: t.description, parameters: cleanSchema(t.input_schema) })) }],
          ...(tool_choice?.name ? { toolConfig: { functionCallingConfig: { mode: "ANY", allowedFunctionNames: [tool_choice.name] } } } : {}),
        }
      : {}),
  };
}

export function fromGeminiResponse(data) {
  const parts = data?.candidates?.[0]?.content?.parts || [];
  const content = [];
  let n = 0;
  for (const part of parts) {
    if (part.functionCall) {
      n += 1;
      content.push({ type: "tool_use", id: `gem_${Date.now()}_${n}`, name: part.functionCall.name, input: part.functionCall.args || {}, ...(part.thoughtSignature ? { _sig: part.thoughtSignature } : {}) });
    } else if (part.text && !part.thought) {
      content.push({ type: "text", text: part.text });
    }
  }
  if (content.length === 0) throw new Error(`Gemini খালি উত্তর দিয়েছে (${data?.candidates?.[0]?.finishReason || data?.promptFeedback?.blockReason || "unknown"})`);
  return { stop_reason: content.some((b) => b.type === "tool_use") ? "tool_use" : "end_turn", content };
}

async function callGemini(args) {
  const { geminiKey, geminiModel, geminiFallbacks } = fbEnv();
  // thinking-মডেলে ভাবার টোকেনও সীমার ভেতরে ধরা হয়, তাই সীমা বাড়িয়ে দিই
  const body = JSON.stringify(toGeminiRequest({ ...args, max_tokens: Math.max(args.max_tokens || 0, 2048) }));
  const models = [geminiModel, ...geminiFallbacks.filter((m) => m !== geminiModel)];
  let lastError;
  // প্রতিটি মডেলকে একবার চেষ্টা; ব্যস্ত/ধীর/না-পাওয়া গেলে পরের মডেল, শেষে প্রথমটায় আরেকবার
  const order = [...models, models[0]];
  for (let i = 0; i < order.length; i += 1) {
    try {
      const res = await timedFetch(
        `https://generativelanguage.googleapis.com/v1beta/models/${order[i]}:generateContent`,
        { method: "POST", headers: { "Content-Type": "application/json", "x-goog-api-key": geminiKey }, body },
        25000
      );
      if (!res.ok) {
        const err = await res.json().catch(() => ({}));
        const e = new Error(`Gemini API error ${res.status} (${order[i]}): ${err?.error?.message || "unknown"}`);
        e.retryable = [404, 429, 500, 503, 504].includes(res.status);
        throw e;
      }
      return fromGeminiResponse(await res.json());
    } catch (error) {
      lastError = error;
      if (!(error.retryable || error.name === "AbortError") || i === order.length - 1) break;
      console.warn(`Gemini ${order[i]} ব্যর্থ (${error.message}), পরের মডেল চেষ্টা হচ্ছে`);
      await new Promise((r) => setTimeout(r, 1200));
    }
  }
  throw lastError;
}

export async function callClaude({ system, messages, tools, max_tokens = 700, temperature = 0.3, tool_choice }) {
  const { anthropicKey, geminiKey, model } = fbEnv();
  // Claude key থাকলে Claude, না থাকলে ফ্রি Gemini key দিয়ে চলে
  if (!anthropicKey && geminiKey) return callGemini({ system, messages, tools, max_tokens, temperature, tool_choice });
  if (!anthropicKey) throw new Error("ANTHROPIC_API_KEY বা GEMINI_API_KEY সেট করা নেই");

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

// Facebook পেজ সহকারী: Messenger webhook, AI উত্তর, পোস্ট খসড়া/সময়সূচি, অ্যাডমিন API।
import {
  verifySignature,
  extractEvents,
  normalizeBdPhone,
  buildSystemPrompt,
  buildPostPrompt,
  POST_TOOL,
  runAssistant,
} from "./core.js";
import {
  fbEnv,
  callClaude,
  sendMessengerText,
  sendTypingOn,
  getFbUserName,
  publishPagePost,
  deletePagePost,
  checkPageToken,
} from "./clients.js";

const SITE = "https://pureenza.com";
const HUMAN_PAUSE_MS = 12 * 60 * 60 * 1000; // মানুষকে ডাকার পর ১২ ঘণ্টা AI চুপ
const MANUAL_REPLY_PAUSE_MS = 6 * 60 * 60 * 1000; // পেজ থেকে নিজে উত্তর দিলে ৬ ঘণ্টা AI চুপ
const HISTORY_LIMIT = 14;
const PER_USER_HOURLY_LIMIT = 30;
const DAILY_LIMIT = Number(process.env.AI_DAILY_LIMIT || 300);

const FALLBACK_REPLY =
  "দুঃখিত, এই মুহূর্তে উত্তর দিতে পারছি না। আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন। জরুরি হলে WhatsApp করুন: +880 1711-773290";

export function registerFacebookRoutes(app, deps) {
  const {
    mongoose,
    requireAdmin,
    Product,
    Order,
    verifyCartItems,
    BUILTIN_PRICES,
    ORDER_DELIVERY_CHARGE,
    notifyTelegramOrder,
    sendTelegram,
  } = deps;

  /* ---------- মডেল ---------- */

  const conversationSchema = new mongoose.Schema(
    {
      psid: { type: String, required: true, unique: true },
      name: { type: String, default: "" },
      history: { type: [{ role: String, content: String, at: Date }], default: [] },
      humanUntil: { type: Date, default: null },
      handoffReason: { type: String, default: "" },
      lastMessageAt: { type: Date, default: Date.now },
      botMids: { type: [String], default: [] },
      orders: { type: Number, default: 0 },
    },
    { timestamps: true }
  );
  // ৯০ দিন পর পুরনো কথোপকথন নিজে মুছে যায় (গোপনীয়তা নীতির সাথে মেলে)
  conversationSchema.index({ lastMessageAt: 1 }, { expireAfterSeconds: 90 * 24 * 3600 });
  const Conversation = mongoose.models.FbConversation || mongoose.model("FbConversation", conversationSchema);

  const seenSchema = new mongoose.Schema({ mid: { type: String, unique: true }, at: { type: Date, default: Date.now } });
  seenSchema.index({ at: 1 }, { expireAfterSeconds: 2 * 24 * 3600 });
  const SeenMessage = mongoose.models.FbSeenMessage || mongoose.model("FbSeenMessage", seenSchema);

  const postSchema = new mongoose.Schema(
    {
      text: { type: String, required: true, maxlength: 5000 },
      imageUrl: { type: String, default: "" },
      productId: { type: String, default: "" },
      scheduledAt: { type: Date, default: null },
      status: { type: String, enum: ["draft", "scheduled", "published", "failed"], default: "draft" },
      fbPostId: { type: String, default: "" },
      error: { type: String, default: "" },
    },
    { timestamps: true }
  );
  const FbPost = mongoose.models.FbPost || mongoose.model("FbPost", postSchema);

  const settingsSchema = new mongoose.Schema({ key: { type: String, unique: true }, aiEnabled: { type: Boolean, default: true } });
  const FbSettings = mongoose.models.FbSettings || mongoose.model("FbSettings", settingsSchema);
  const getSettings = async () => (await FbSettings.findOne({ key: "main" })) || { aiEnabled: true };

  /* ---------- ক্যাটালগ (সাইটের আসল দাম) ---------- */

  async function loadCatalog() {
    const items = [];
    for (const [id, p] of BUILTIN_PRICES.entries()) {
      if (p.outOfStock) continue; // স্টক আউট পণ্য AI-কে দেখানো হবে না
      items.push({ id, name: p.name, weight: p.weight, price: p.price, category: p.category, image: p.image ? `${SITE}${p.image}` : "" });
    }
    const dbProducts = await Product.find({ isActive: { $ne: false } }).select("name weight price originalPrice image category");
    for (const p of dbProducts) {
      items.push({
        id: `db-${p._id}`,
        name: p.name,
        weight: p.weight,
        price: Number(p.price),
        originalPrice: Number(p.originalPrice) || 0,
        category: p.category,
        image: /^https?:\/\//.test(p.image || "") ? p.image : "",
      });
    }
    return items;
  }

  /* ---------- ব্যবহার সীমা (খরচ ও অপব্যবহার ঠেকাতে) ---------- */

  const hourly = new Map(); // psid -> [timestamps]
  let daily = { day: "", count: 0 };
  const allowReply = (psid) => {
    const today = new Date().toISOString().slice(0, 10);
    if (daily.day !== today) daily = { day: today, count: 0 };
    if (daily.count >= DAILY_LIMIT) return false;
    const now = Date.now();
    const recent = (hourly.get(psid) || []).filter((t) => now - t < 3600 * 1000);
    if (recent.length >= PER_USER_HOURLY_LIMIT) return false;
    recent.push(now);
    hourly.set(psid, recent);
    daily.count += 1;
    return true;
  };

  /* ---------- Messenger বার্তা প্রক্রিয়া ---------- */

  const mdLink = (psid) => `https://business.facebook.com/latest/inbox/messenger?asset_id=${fbEnv().pageId}&selected_item_id=${psid}`;

  async function handoff(conv, reason, lastText = "") {
    conv.humanUntil = new Date(Date.now() + HUMAN_PAUSE_MS);
    conv.handoffReason = String(reason || "").slice(0, 300);
    await conv.save();
    await sendTelegram(
      [
        "🙋 Messenger-এ মানুষ দরকার",
        "",
        `👤 ${conv.name || "অজানা"}`,
        `কারণ: ${conv.handoffReason}`,
        lastText ? `শেষ বার্তা: ${String(lastText).slice(0, 200)}` : "",
        "",
        `উত্তর দিন: ${mdLink(conv.psid)}`,
        "(১২ ঘণ্টা AI চুপ থাকবে। আগে চালু করতে অ্যাডমিন → ফেসবুক → মেসেজ)",
      ]
        .filter((l) => l !== "")
        .join("\n")
    );
  }

  async function createOrderFromChat(conv, input) {
    const name = String(input.customer_name || "").trim();
    const address = String(input.address || "").trim();
    const phone = normalizeBdPhone(input.phone);
    if (name.length < 2) return { ok: false, error: "নাম দরকার" };
    if (!phone) return { ok: false, error: "মোবাইল নম্বর সঠিক নয় (যেমন 01711XXXXXX)। গ্রাহকের কাছ থেকে আবার নাও।" };
    if (address.length < 10) return { ok: false, error: "পুরো ঠিকানা দরকার (এলাকা, রোড, বাসা নম্বরসহ)" };

    const catalog = await loadCatalog();
    const byId = new Map(catalog.map((p) => [p.id, p]));
    const wanted = Array.isArray(input.items) ? input.items : [];
    if (wanted.length === 0) return { ok: false, error: "পণ্য দরকার" };

    // দাম মডেলের কাছ থেকে নয়, সবসময় সার্ভারের আসল দাম থেকে
    const cartItems = [];
    for (const w of wanted) {
      const product = byId.get(String(w.product_id));
      if (!product) return { ok: false, error: `পণ্য আইডি ${w.product_id} তালিকায় নেই` };
      cartItems.push({ id: /^\d+$/.test(product.id) ? Number(product.id) : product.id, name: product.name, price: product.price, quantity: Number(w.quantity) });
    }

    const checked = await verifyCartItems(cartItems);
    if (checked.error) return { ok: false, error: checked.error };

    const total = checked.productsTotal + ORDER_DELIVERY_CHARGE;
    const order = await Order.create({
      customerName: name,
      phone,
      address,
      cartItems: checked.items,
      totalPrice: total,
      status: "Confirmed",
      source: "facebook",
      fbPsid: conv.psid,
      statusHistory: [{ status: "Confirmed", note: "Order placed via Facebook Messenger assistant", updatedAt: new Date() }],
    });

    conv.orders += 1;
    await conv.save();
    notifyTelegramOrder(order);

    return { ok: true, order_code: String(order._id).slice(-6).toUpperCase(), total, delivery: ORDER_DELIVERY_CHARGE };
  }

  async function handleCustomerMessage(event) {
    const settings = await getSettings();
    if (!settings.aiEnabled) return;

    let conv = await Conversation.findOne({ psid: event.customerId });
    if (!conv) {
      conv = await Conversation.create({ psid: event.customerId, name: await getFbUserName(event.customerId) });
    }
    conv.lastMessageAt = new Date();

    // মানুষের হাতে থাকলে AI চুপ
    if (conv.humanUntil && conv.humanUntil > new Date()) {
      await conv.save();
      return;
    }

    const text = String(event.text || "").trim().slice(0, 1000);

    if (!text) {
      // ছবি/ভয়েস/ভিডিও — AI বুঝতে পারে না
      const note = "ছবি বা ভয়েস মেসেজ আমি বুঝতে পারি না। আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন। চাইলে লিখেও জানাতে পারেন।";
      conv.botMids.push(await sendMessengerText(conv.psid, note).catch(() => ""));
      await handoff(conv, event.hasAttachment ? "গ্রাহক ছবি/ভয়েস/ফাইল পাঠিয়েছেন" : "খালি বার্তা");
      return;
    }

    if (!allowReply(conv.psid)) {
      await handoff(conv, "AI উত্তরের সীমা পার হয়েছে (অপব্যবহার বা অতিরিক্ত বার্তা হতে পারে)", text);
      return;
    }

    sendTypingOn(conv.psid);
    const catalog = await loadCatalog();
    const systemPrompt = buildSystemPrompt({ products: catalog, deliveryCharge: ORDER_DELIVERY_CHARGE });
    const history = (conv.history || [])
      .slice(-HISTORY_LIMIT)
      .map((h) => ({ role: h.role, content: h.content }));

    let result;
    try {
      result = await runAssistant({
        history,
        userText: text,
        systemPrompt,
        callClaude,
        tools: {
          create_order: (input) => createOrderFromChat(conv, input),
          handoff_to_human: async (input) => {
            await handoff(conv, input.reason, text);
            return { ok: true };
          },
        },
      });
    } catch (error) {
      console.error("FB assistant error:", error.message);
      conv.botMids.push(await sendMessengerText(conv.psid, FALLBACK_REPLY).catch(() => ""));
      await handoff(conv, `AI ত্রুটি: ${error.message}`.slice(0, 250), text);
      return;
    }

    let reply = result.text;
    if (!reply) reply = result.handedOff ? "ঠিক আছে, আমাদের প্রতিনিধি শীঘ্রই আপনার সাথে যোগাযোগ করবেন।" : FALLBACK_REPLY;

    const mid = await sendMessengerText(conv.psid, reply);
    conv.botMids = [...conv.botMids, mid].filter(Boolean).slice(-30);
    conv.history = [...(conv.history || []).slice(-(HISTORY_LIMIT - 2)), { role: "user", content: text, at: new Date() }, { role: "assistant", content: reply, at: new Date() }];
    await conv.save();
  }

  async function handleEcho(event) {
    // পেজ থেকে মানুষ নিজে উত্তর দিলে AI কিছুক্ষণ চুপ থাকে। বটের নিজের পাঠানো echo বাদ।
    const conv = await Conversation.findOne({ psid: event.customerId });
    if (!conv) return;
    if (conv.botMids.includes(event.mid)) return;
    conv.humanUntil = new Date(Date.now() + MANUAL_REPLY_PAUSE_MS);
    conv.handoffReason = "পেজ থেকে মানুষ উত্তর দিয়েছেন";
    await conv.save();
  }

  /* ---------- একই গ্রাহকের বার্তা একটার পর একটা (দৌড়ঝাঁপ এড়াতে) ---------- */

  const locks = new Map();
  const withLock = (key, fn) => {
    const prev = locks.get(key) || Promise.resolve();
    const next = prev.catch(() => {}).then(fn);
    locks.set(key, next);
    next.finally(() => {
      if (locks.get(key) === next) locks.delete(key);
    }).catch(() => {});
    return next;
  };

  /* ---------- Webhook ---------- */

  app.get("/api/fb/webhook", (req, res) => {
    const { verifyToken } = fbEnv();
    if (verifyToken && req.query["hub.mode"] === "subscribe" && req.query["hub.verify_token"] === verifyToken) {
      return res.status(200).send(String(req.query["hub.challenge"] || ""));
    }
    return res.sendStatus(403);
  });

  app.post("/api/fb/webhook", (req, res) => {
    const { appSecret } = fbEnv();
    if (!verifySignature(req.rawBody, req.headers["x-hub-signature-256"], appSecret)) {
      return res.sendStatus(401);
    }
    // Meta-কে সঙ্গে সঙ্গে ২০০ দিতে হয়, নাহলে একই বার্তা বারবার পাঠায়
    res.sendStatus(200);

    const events = extractEvents(req.body);
    (async () => {
      for (const event of events) {
        try {
          if (event.pageId && fbEnv().pageId && event.pageId !== fbEnv().pageId) continue;
          if (event.mid) {
            try {
              await SeenMessage.create({ mid: event.mid });
            } catch {
              continue; // আগেই প্রক্রিয়া হয়েছে
            }
          }
          await withLock(event.customerId, () => (event.kind === "echo" ? handleEcho(event) : handleCustomerMessage(event)));
        } catch (error) {
          console.error("FB event error:", error.message);
        }
      }
    })();
  });

  /* ---------- অ্যাডমিন: স্ট্যাটাস ---------- */

  app.get("/api/admin/fb/status", requireAdmin, async (req, res) => {
    const env = fbEnv();
    const [settings, page] = await Promise.all([getSettings(), checkPageToken()]);
    res.json({
      success: true,
      aiEnabled: settings.aiEnabled !== false,
      config: {
        pageToken: Boolean(env.pageToken),
        pageId: Boolean(env.pageId),
        appSecret: Boolean(env.appSecret),
        verifyToken: Boolean(env.verifyToken),
        anthropicKey: Boolean(env.anthropicKey),
        geminiKey: Boolean(env.geminiKey),
      },
      model: env.anthropicKey ? env.model : env.geminiKey ? env.geminiModel : "",
      page,
      webhookUrl: `${req.protocol}://${req.get("host")}/api/fb/webhook`,
      dailyLimit: DAILY_LIMIT,
      repliesToday: daily.count,
    });
  });

  app.post("/api/admin/fb/ai", requireAdmin, async (req, res) => {
    await FbSettings.findOneAndUpdate({ key: "main" }, { aiEnabled: Boolean(req.body.enabled) }, { upsert: true });
    res.json({ success: true, aiEnabled: Boolean(req.body.enabled) });
  });

  /* ---------- অ্যাডমিন: কথোপকথন ---------- */

  app.get("/api/admin/fb/conversations", requireAdmin, async (req, res) => {
    const list = await Conversation.find().sort({ lastMessageAt: -1 }).limit(50);
    res.json({
      success: true,
      conversations: list.map((c) => ({
        psid: c.psid,
        name: c.name,
        lastMessageAt: c.lastMessageAt,
        orders: c.orders,
        paused: Boolean(c.humanUntil && c.humanUntil > new Date()),
        reason: c.handoffReason,
        lastMessages: (c.history || []).slice(-4).map((h) => ({ role: h.role, content: h.content })),
        inbox: mdLink(c.psid),
      })),
    });
  });

  app.post("/api/admin/fb/conversations/:psid/resume", requireAdmin, async (req, res) => {
    await Conversation.updateOne({ psid: req.params.psid }, { humanUntil: null, handoffReason: "" });
    res.json({ success: true });
  });

  /* ---------- অ্যাডমিন: পোস্ট ---------- */

  const postDto = (p) => ({
    id: String(p._id),
    text: p.text,
    imageUrl: p.imageUrl,
    productId: p.productId,
    scheduledAt: p.scheduledAt,
    status: p.status,
    fbPostId: p.fbPostId,
    error: p.error,
    createdAt: p.createdAt,
  });

  app.get("/api/admin/fb/posts", requireAdmin, async (req, res) => {
    const posts = await FbPost.find().sort({ createdAt: -1 }).limit(60);
    res.json({ success: true, posts: posts.map(postDto) });
  });

  app.get("/api/admin/fb/catalog-images", requireAdmin, async (req, res) => {
    const catalog = await loadCatalog();
    res.json({ success: true, images: catalog.filter((p) => p.image).map((p) => ({ id: p.id, name: p.name, image: p.image })) });
  });

  app.post("/api/admin/fb/posts/generate", requireAdmin, async (req, res) => {
    try {
      const count = Math.min(Math.max(parseInt(req.body.count, 10) || 3, 1), 7);
      const topic = String(req.body.topic || "").slice(0, 500);
      const catalog = await loadCatalog();
      const byId = new Map(catalog.map((p) => [p.id, p]));

      const reply = await callClaude({
        system: buildPostPrompt({ products: catalog, deliveryCharge: ORDER_DELIVERY_CHARGE, count, topic }),
        messages: [{ role: "user", content: `${count}টি পোস্টের খসড়া লেখো।` }],
        tools: [POST_TOOL],
        tool_choice: { type: "tool", name: "submit_posts" },
        max_tokens: 2000,
        temperature: 0.8,
      });

      const call = (reply.content || []).find((b) => b.type === "tool_use");
      const drafts = Array.isArray(call?.input?.posts) ? call.input.posts : [];
      if (drafts.length === 0) return res.status(502).json({ success: false, error: "AI কোনো খসড়া দেয়নি। আবার চেষ্টা করুন।" });

      const created = [];
      for (const d of drafts.slice(0, count)) {
        const text = String(d.text || "").trim();
        if (!text) continue;
        const product = d.product_id ? byId.get(String(d.product_id)) : null;
        created.push(await FbPost.create({ text, productId: product?.id || "", imageUrl: product?.image || "", status: "draft" }));
      }
      res.json({ success: true, posts: created.map(postDto) });
    } catch (error) {
      console.error("FB generate error:", error.message);
      res.status(500).json({ success: false, error: error.message });
    }
  });

  app.post("/api/admin/fb/posts", requireAdmin, async (req, res) => {
    const text = String(req.body.text || "").trim();
    if (!text) return res.status(400).json({ success: false, error: "পোস্টের লেখা দিন" });
    const post = await FbPost.create({ text, imageUrl: String(req.body.imageUrl || ""), status: "draft" });
    res.json({ success: true, post: postDto(post) });
  });

  app.put("/api/admin/fb/posts/:id", requireAdmin, async (req, res) => {
    const post = await FbPost.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, error: "পোস্ট পাওয়া যায়নি" });
    if (post.status === "published" || post.status === "scheduled") {
      return res.status(400).json({ success: false, error: "অনুমোদিত পোস্ট এখান থেকে বদলানো যায় না। মুছে নতুন বানান।" });
    }
    if (req.body.text !== undefined) post.text = String(req.body.text).trim();
    if (req.body.imageUrl !== undefined) post.imageUrl = String(req.body.imageUrl || "");
    if (req.body.scheduledAt !== undefined) post.scheduledAt = req.body.scheduledAt ? new Date(req.body.scheduledAt) : null;
    post.status = "draft";
    post.error = "";
    await post.save();
    res.json({ success: true, post: postDto(post) });
  });

  app.post("/api/admin/fb/posts/:id/approve", requireAdmin, async (req, res) => {
    const post = await FbPost.findById(req.params.id);
    if (!post) return res.status(404).json({ success: false, error: "পোস্ট পাওয়া যায়নি" });
    if (post.status === "published" || post.status === "scheduled") {
      return res.status(400).json({ success: false, error: "এই পোস্ট আগেই অনুমোদিত" });
    }
    const env = fbEnv();
    if (!env.pageToken || !env.pageId) {
      return res.status(400).json({ success: false, error: "Render-এ FB_PAGE_ACCESS_TOKEN ও FB_PAGE_ID সেট করুন" });
    }

    const when = req.body.scheduledAt ? new Date(req.body.scheduledAt) : post.scheduledAt;
    if (when && Number.isNaN(when.getTime())) return res.status(400).json({ success: false, error: "সময় ঠিক নেই" });
    if (when && when.getTime() > Date.now() + 29 * 24 * 3600 * 1000) {
      return res.status(400).json({ success: false, error: "৩০ দিনের বেশি আগে সময়সূচি দেওয়া যায় না" });
    }

    try {
      const result = await publishPagePost({ message: post.text, imageUrl: post.imageUrl, scheduledAt: when });
      post.fbPostId = result.fbPostId;
      post.scheduledAt = result.scheduledOnFb ? when : null;
      post.status = result.scheduledOnFb ? "scheduled" : "published";
      post.error = "";
      await post.save();
      res.json({ success: true, post: postDto(post) });
    } catch (error) {
      post.status = "failed";
      post.error = String(error.message).slice(0, 400);
      await post.save();
      res.status(502).json({ success: false, error: post.error });
    }
  });

  app.delete("/api/admin/fb/posts/:id", requireAdmin, async (req, res) => {
    const post = await FbPost.findById(req.params.id);
    if (!post) return res.json({ success: true });
    let fbWarning = "";
    if (post.fbPostId && (post.status === "scheduled" || post.status === "published")) {
      try {
        await deletePagePost(post.fbPostId);
      } catch (error) {
        fbWarning = "Facebook থেকে মোছা যায়নি, পেজ থেকে নিজে মুছুন।";
      }
    }
    await post.deleteOne();
    res.json({ success: true, warning: fbWarning });
  });
}

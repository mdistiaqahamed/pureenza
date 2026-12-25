import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, Check, MessageCircle, Plus, RefreshCw, Send, Sparkles, Trash2 } from "lucide-react";

import { auth } from "../firebase";
import { API_URL } from "../api";

/*
  ফেসবুক পেজ সহকারী (/admin/facebook)
  ১) পোস্ট: AI খসড়া বানায় → আপনি দেখে অনুমোদন দিলে Facebook-এ শিডিউল হয়
  ২) মেসেজ: Messenger-এর কথোপকথন, AI চালু/বন্ধ, মানুষের হাতে নেওয়া চ্যাট
  ৩) সেটআপ: কোন কোন কী সেট হয়েছে
  AdminGate দিয়ে সুরক্ষিত।
*/

const inputClass =
  "w-full rounded-xl border border-[#ead9b9] bg-white px-3 py-2.5 text-[15px] outline-none focus:border-[#b58b3b]";
const btn =
  "inline-flex items-center justify-center gap-1.5 rounded-full px-4 py-2 text-sm font-semibold transition disabled:opacity-50";

const STATUS = {
  draft: ["খসড়া", "bg-amber-100 text-amber-800"],
  scheduled: ["শিডিউল হয়েছে", "bg-blue-100 text-blue-800"],
  published: ["প্রকাশিত", "bg-green-100 text-green-800"],
  failed: ["ব্যর্থ", "bg-red-100 text-red-800"],
};

// datetime-local ইনপুটের জন্য "YYYY-MM-DDTHH:mm" (ব্রাউজারের স্থানীয় সময়)
const toLocalInput = (iso) => {
  const d = iso ? new Date(iso) : new Date(Date.now() + 60 * 60 * 1000);
  const p = (n) => String(n).padStart(2, "0");
  return `${d.getFullYear()}-${p(d.getMonth() + 1)}-${p(d.getDate())}T${p(d.getHours())}:${p(d.getMinutes())}`;
};
const fmt = (iso) => (iso ? new Date(iso).toLocaleString("bn-BD", { dateStyle: "medium", timeStyle: "short" }) : "");

export default function FacebookManager() {
  const [tab, setTab] = useState("posts");
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [status, setStatus] = useState(null);
  const [posts, setPosts] = useState([]);
  const [images, setImages] = useState([]);
  const [convs, setConvs] = useState([]);
  const [busy, setBusy] = useState("");
  const [count, setCount] = useState(3);
  const [topic, setTopic] = useState("");
  const [edits, setEdits] = useState({}); // id -> {text, imageUrl, when}

  const api = useCallback(async (endpoint, options = {}) => {
    const user = auth.currentUser;
    if (!user) throw new Error("প্রথমে Admin হিসেবে Login করুন।");
    const token = await user.getIdToken();
    const res = await fetch(`${API_URL}${endpoint}`, {
      ...options,
      headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}`, ...options.headers },
    });
    const data = await res.json().catch(() => ({}));
    if (!res.ok || data.success === false) throw new Error(data.error || data.message || "সার্ভারে সমস্যা হয়েছে।");
    return data;
  }, []);

  const run = async (key, fn) => {
    setBusy(key);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy("");
    }
  };

  const loadAll = useCallback(async () => {
    try {
      setError("");
      const [s, p, i, c] = await Promise.all([
        api("/api/admin/fb/status"),
        api("/api/admin/fb/posts"),
        api("/api/admin/fb/catalog-images"),
        api("/api/admin/fb/conversations"),
      ]);
      setStatus(s);
      setPosts(p.posts || []);
      setImages(i.images || []);
      setConvs(c.conversations || []);
    } catch (e) {
      setError(e.message);
    }
  }, [api]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadAll();
  }, [loadAll]);

  const edit = (post) => edits[post.id] || { text: post.text, imageUrl: post.imageUrl || "", when: toLocalInput(post.scheduledAt) };
  const setEdit = (post, patch) => setEdits((e) => ({ ...e, [post.id]: { ...edit(post), ...patch } }));

  const generate = () =>
    run("gen", async () => {
      const data = await api("/api/admin/fb/posts/generate", { method: "POST", body: JSON.stringify({ count, topic }) });
      setPosts((old) => [...data.posts, ...old]);
      setNotice(`${data.posts.length}টি খসড়া তৈরি হয়েছে। দেখে অনুমোদন দিন।`);
    });

  const addBlank = () =>
    run("blank", async () => {
      const data = await api("/api/admin/fb/posts", { method: "POST", body: JSON.stringify({ text: "নতুন পোস্টের লেখা এখানে লিখুন" }) });
      setPosts((old) => [data.post, ...old]);
    });

  const save = (post) =>
    run("save" + post.id, async () => {
      const e = edit(post);
      const data = await api(`/api/admin/fb/posts/${post.id}`, { method: "PUT", body: JSON.stringify({ text: e.text, imageUrl: e.imageUrl }) });
      setPosts((old) => old.map((p) => (p.id === post.id ? data.post : p)));
      setNotice("সেভ হয়েছে।");
    });

  const approve = (post, now) =>
    run("ap" + post.id, async () => {
      const e = edit(post);
      await api(`/api/admin/fb/posts/${post.id}`, { method: "PUT", body: JSON.stringify({ text: e.text, imageUrl: e.imageUrl }) });
      const body = now ? {} : { scheduledAt: new Date(e.when).toISOString() };
      const data = await api(`/api/admin/fb/posts/${post.id}/approve`, { method: "POST", body: JSON.stringify(body) });
      setPosts((old) => old.map((p) => (p.id === post.id ? data.post : p)));
      setNotice(now ? "Facebook-এ প্রকাশ হয়েছে।" : "Facebook-এ শিডিউল হয়েছে।");
    });

  const remove = (post) => {
    if (!window.confirm("এই পোস্ট মুছে ফেলবেন? (শিডিউল করা থাকলে Facebook থেকেও বাতিল হবে)")) return;
    run("del" + post.id, async () => {
      const data = await api(`/api/admin/fb/posts/${post.id}`, { method: "DELETE" });
      setPosts((old) => old.filter((p) => p.id !== post.id));
      if (data.warning) setNotice(data.warning);
    });
  };

  const toggleAi = () =>
    run("ai", async () => {
      const data = await api("/api/admin/fb/ai", { method: "POST", body: JSON.stringify({ enabled: !status.aiEnabled }) });
      setStatus((s) => ({ ...s, aiEnabled: data.aiEnabled }));
    });

  const resume = (psid) =>
    run("res" + psid, async () => {
      await api(`/api/admin/fb/conversations/${encodeURIComponent(psid)}/resume`, { method: "POST" });
      setConvs((old) => old.map((c) => (c.psid === psid ? { ...c, paused: false, reason: "" } : c)));
    });

  const tabs = [
    ["posts", "পোস্ট"],
    ["messages", `মেসেজ${convs.some((c) => c.paused) ? " 🔴" : ""}`],
    ["setup", "সেটআপ"],
  ];

  return (
    <div className="min-h-screen bg-[#fbf6ea] pb-16 text-[#23352b]">
      <header className="flex flex-wrap items-center justify-between gap-3 bg-[#103d29] px-5 py-4 text-[#fff6df]">
        <div className="flex items-center gap-3">
          <a href="/admin" className="rounded-full bg-white/10 p-2" aria-label="ফিরে যান"><ArrowLeft size={18} /></a>
          <h1 className="text-lg font-bold">Facebook সহকারী</h1>
        </div>
        <button onClick={loadAll} className={`${btn} bg-white/10`}><RefreshCw size={15} /> রিফ্রেশ</button>
      </header>

      <main className="mx-auto max-w-3xl px-4 pt-5">
        <div className="mb-4 flex gap-2">
          {tabs.map(([k, label]) => (
            <button key={k} onClick={() => setTab(k)} className={`${btn} ${tab === k ? "bg-[#103d29] text-white" : "bg-white text-[#103d29] border border-[#ead9b9]"}`}>{label}</button>
          ))}
        </div>

        {error && <p className="mb-3 rounded-xl bg-red-50 px-4 py-3 text-sm text-red-700">{error}</p>}
        {notice && <p className="mb-3 rounded-xl bg-green-50 px-4 py-3 text-sm text-green-800">{notice}</p>}

        {tab === "posts" && (
          <section>
            <div className="mb-5 rounded-2xl border border-[#ead9b9] bg-white p-4">
              <h2 className="mb-3 font-bold text-[#103d29]">AI দিয়ে পোস্টের খসড়া বানান</h2>
              <div className="grid gap-3 sm:grid-cols-[100px_1fr]">
                <label className="text-sm">কতটি
                  <select className={inputClass} value={count} onChange={(e) => setCount(Number(e.target.value))}>
                    {[1, 2, 3, 5, 7].map((n) => <option key={n} value={n}>{n}</option>)}
                  </select>
                </label>
                <label className="text-sm">বিষয় (ঐচ্ছিক)
                  <input className={inputClass} value={topic} onChange={(e) => setTopic(e.target.value)} placeholder="যেমন: শীতের ঘি, ডেলিভারির নিয়ম" />
                </label>
              </div>
              <div className="mt-3 flex flex-wrap gap-2">
                <button onClick={generate} disabled={busy === "gen"} className={`${btn} bg-[#103d29] text-white`}><Sparkles size={15} />{busy === "gen" ? "বানাচ্ছি…" : "খসড়া বানান"}</button>
                <button onClick={addBlank} disabled={busy === "blank"} className={`${btn} border border-[#ead9b9] bg-white`}><Plus size={15} /> নিজে লিখব</button>
              </div>
            </div>

            {posts.length === 0 && <p className="text-center text-sm text-[#6b7a70]">এখনও কোনো পোস্ট নেই।</p>}
            <div className="space-y-4">
              {posts.map((post) => {
                const e = edit(post);
                const locked = post.status === "scheduled" || post.status === "published";
                const [label, cls] = STATUS[post.status] || STATUS.draft;
                return (
                  <article key={post.id} className="rounded-2xl border border-[#ead9b9] bg-white p-4">
                    <div className="mb-2 flex items-center justify-between gap-2">
                      <span className={`rounded-full px-3 py-1 text-xs font-bold ${cls}`}>{label}</span>
                      {post.scheduledAt && locked && <span className="text-xs text-[#6b7a70]">{fmt(post.scheduledAt)}</span>}
                    </div>
                    <textarea rows={5} disabled={locked} className={inputClass} value={e.text} onChange={(ev) => setEdit(post, { text: ev.target.value })} />
                    <div className="mt-2 flex items-center gap-3">
                      {e.imageUrl && <img src={e.imageUrl} alt="" className="h-16 w-16 rounded-lg border border-[#ead9b9] object-contain" />}
                      <select disabled={locked} className={inputClass} value={e.imageUrl} onChange={(ev) => setEdit(post, { imageUrl: ev.target.value })}>
                        <option value="">ছবি ছাড়া</option>
                        {images.map((im) => <option key={im.id} value={im.image}>{im.name}</option>)}
                      </select>
                    </div>
                    {post.error && <p className="mt-2 text-sm text-red-700">{post.error}</p>}
                    {!locked && (
                      <div className="mt-3 space-y-2">
                        <label className="block text-sm">কখন প্রকাশ হবে (১০ মিনিট – ৩০ দিনের মধ্যে)
                          <input type="datetime-local" className={inputClass} value={e.when} onChange={(ev) => setEdit(post, { when: ev.target.value })} />
                        </label>
                        <div className="flex flex-wrap gap-2">
                          <button onClick={() => approve(post, false)} disabled={busy === "ap" + post.id} className={`${btn} bg-[#103d29] text-white`}><Check size={15} /> অনুমোদন ও শিডিউল</button>
                          <button onClick={() => approve(post, true)} disabled={busy === "ap" + post.id} className={`${btn} bg-[#b58b3b] text-white`}><Send size={15} /> এখনই প্রকাশ</button>
                          <button onClick={() => save(post)} disabled={busy === "save" + post.id} className={`${btn} border border-[#ead9b9] bg-white`}>সেভ</button>
                          <button onClick={() => remove(post)} className={`${btn} border border-red-200 bg-white text-red-700`}><Trash2 size={15} /> মুছুন</button>
                        </div>
                      </div>
                    )}
                    {locked && <button onClick={() => remove(post)} className={`${btn} mt-3 border border-red-200 bg-white text-red-700`}><Trash2 size={15} /> বাতিল/মুছুন</button>}
                  </article>
                );
              })}
            </div>
          </section>
        )}

        {tab === "messages" && (
          <section>
            <div className="mb-4 flex items-center justify-between rounded-2xl border border-[#ead9b9] bg-white p-4">
              <div>
                <p className="font-bold text-[#103d29]">Messenger AI উত্তর</p>
                <p className="text-sm text-[#6b7a70]">{status?.aiEnabled ? "চালু আছে" : "বন্ধ আছে (কেউ উত্তর পাবে না)"} · আজ {status?.repliesToday ?? 0}টি উত্তর</p>
              </div>
              <button onClick={toggleAi} disabled={!status || busy === "ai"} className={`${btn} ${status?.aiEnabled ? "bg-red-600 text-white" : "bg-[#103d29] text-white"}`}>{status?.aiEnabled ? "বন্ধ করুন" : "চালু করুন"}</button>
            </div>
            {convs.length === 0 && <p className="text-center text-sm text-[#6b7a70]">এখনও কোনো কথোপকথন নেই।</p>}
            <div className="space-y-3">
              {convs.map((c) => (
                <article key={c.psid} className="rounded-2xl border border-[#ead9b9] bg-white p-4">
                  <div className="flex items-center justify-between gap-2">
                    <p className="flex items-center gap-2 font-bold"><MessageCircle size={16} />{c.name || "অজানা"}{c.orders > 0 && <span className="rounded-full bg-green-100 px-2 py-0.5 text-xs text-green-800">{c.orders}টি অর্ডার</span>}</p>
                    <span className="text-xs text-[#6b7a70]">{fmt(c.lastMessageAt)}</span>
                  </div>
                  {c.paused && <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-900">🙋 মানুষের অপেক্ষায়{c.reason ? `: ${c.reason}` : ""}</p>}
                  <ul className="mt-2 space-y-1 text-sm">
                    {c.lastMessages.map((m, i) => (
                      <li key={i} className={m.role === "user" ? "" : "text-[#6b7a70]"}>{m.role === "user" ? "👤" : "🤖"} {m.content}</li>
                    ))}
                  </ul>
                  <div className="mt-3 flex flex-wrap gap-2">
                    {c.inbox && <a href={c.inbox} target="_blank" rel="noreferrer" className={`${btn} border border-[#ead9b9] bg-white`}>Inbox-এ খুলুন</a>}
                    {c.paused && <button onClick={() => resume(c.psid)} disabled={busy === "res" + c.psid} className={`${btn} bg-[#103d29] text-white`}>AI আবার চালু করুন</button>}
                  </div>
                </article>
              ))}
            </div>
          </section>
        )}

        {tab === "setup" && (
          <section className="rounded-2xl border border-[#ead9b9] bg-white p-4 text-sm">
            <h2 className="mb-3 font-bold text-[#103d29]">সেটআপের অবস্থা</h2>
            {!status ? <p>লোড হচ্ছে…</p> : (
              <>
                <ul className="space-y-1.5">
                  {[["FB_PAGE_ACCESS_TOKEN", status.config.pageToken], ["FB_PAGE_ID", status.config.pageId], ["FB_APP_SECRET", status.config.appSecret], ["FB_VERIFY_TOKEN", status.config.verifyToken], ["ANTHROPIC_API_KEY বা GEMINI_API_KEY (একটা হলেই চলে)", status.config.anthropicKey || status.config.geminiKey]].map(([k, v]) => (
                    <li key={k}>{v ? "✅" : "❌"} <code>{k}</code></li>
                  ))}
                </ul>
                <p className="mt-3">Page কানেকশন: {status.page?.ok ? `✅ ${status.page.pageName || "ঠিক আছে"}` : `❌ ${status.page?.error || "সেট হয়নি"}`}</p>
                <p className="mt-2">AI মডেল: <code>{status.model}</code> · দৈনিক সীমা: {status.dailyLimit}</p>
                <p className="mt-2 break-all">Webhook URL (Meta-তে দেবেন): <code>{status.webhookUrl}</code></p>
              </>
            )}
          </section>
        )}
      </main>
    </div>
  );
}

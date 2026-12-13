import { useCallback, useEffect, useMemo, useState } from "react";
import {
  LayoutDashboard, ClipboardList, Truck, UserRound, MapPin, LogOut, ShoppingBag,
  CheckCircle2, Wallet, ChevronRight, Eye, ArrowLeft, Check, X, Save, Package,
  MessageCircle, Home, Trash2, AlertTriangle,
} from "lucide-react";
import useCustomer, { friendlyAuthError } from "../customerAuth";
import { loadMyOrders } from "../myOrders";
import { API_URL } from "../api";

const WHATSAPP_NUMBER = "8801711773290";

const STEPS = [
  { key: "Confirmed", label: "অর্ডার পেয়েছি", text: "আপনার অর্ডার আমরা গ্রহণ করেছি" },
  { key: "Processing", label: "প্রস্তুত হচ্ছে", text: "পণ্য বাছাই ও প্যাক করা হচ্ছে" },
  { key: "Shipped", label: "পথে আছে", text: "ডেলিভারির জন্য রওনা দিয়েছে" },
  { key: "Delivered", label: "পৌঁছে গেছে", text: "পণ্য আপনার হাতে পৌঁছেছে" },
];
const LABELS = { Pending: "অপেক্ষমাণ", Confirmed: "অর্ডার পেয়েছি", Processing: "প্রস্তুত হচ্ছে", Shipped: "পথে আছে", Delivered: "সম্পন্ন", Cancelled: "বাতিল" };
const ACTIVE = ["Pending", "Confirmed", "Processing", "Shipped"];

const stepIndex = (status) => (status === "Pending" ? 0 : STEPS.findIndex((s) => s.key === status));
const money = (v) => `৳${Number(v || 0).toLocaleString("en-US")}`;
const fmtDate = (v, long) => {
  try {
    return new Date(v).toLocaleDateString("bn-BD", long ? { day: "numeric", month: "long", year: "numeric" } : { day: "numeric", month: "short", year: "numeric" });
  } catch { return ""; }
};
const fmtTime = (v) => {
  try { return new Date(v).toLocaleTimeString("bn-BD", { hour: "numeric", minute: "2-digit" }); } catch { return ""; }
};
const badgeClass = (status) => (status === "Delivered" ? "done" : status === "Cancelled" ? "cancel" : "live");

const MENU = [
  { id: "dashboard", label: "ড্যাশবোর্ড", short: "হোম", icon: LayoutDashboard },
  { id: "orders", label: "আমার অর্ডার", short: "অর্ডার", icon: ClipboardList },
  { id: "tracking", label: "অর্ডার ট্র্যাকিং", short: "ট্র্যাকিং", icon: Truck },
  { id: "profile", label: "আমার প্রোফাইল", short: "প্রোফাইল", icon: UserRound },
  { id: "address", label: "ডেলিভারি ঠিকানা", short: "ঠিকানা", icon: MapPin },
];

function Timeline({ order }) {
  const cancelled = order.status === "Cancelled";
  const current = stepIndex(order.status);
  const when = (key) => {
    const entry = [...(order.timeline || [])].reverse().find((t) => t.status === key);
    return entry ? `${fmtDate(entry.updatedAt)}, ${fmtTime(entry.updatedAt)}` : key === "Confirmed" ? `${fmtDate(order.createdAt)}, ${fmtTime(order.createdAt)}` : "";
  };
  if (cancelled) {
    return <div className="cd-cancelled"><X size={16} /> এই অর্ডারটি বাতিল হয়েছে। কোনো প্রশ্ন থাকলে আমাদের জানান।</div>;
  }
  return (
    <ol className="cd-timeline">
      {STEPS.map((step, i) => (
        <li key={step.key} className={i < current ? "past" : i === current ? "now" : ""}>
          <span className="dot">{i <= current ? <Check size={13} /> : null}</span>
          <div>
            <b>{step.label}</b>
            <small>{i <= current ? when(step.key) || step.text : step.text}</small>
          </div>
        </li>
      ))}
    </ol>
  );
}

export default function CustomerDashboard() {
  const customer = useCustomer(true);
  const { user, profile, setProfile, ready, signIn, signOut, authFetch } = customer;

  const [tab, setTab] = useState(() => {
    const hash = window.location.hash.replace("#", "");
    return MENU.some((m) => m.id === hash) ? hash : "dashboard";
  });
  const [orders, setOrders] = useState(null);
  const [slow, setSlow] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const [filter, setFilter] = useState("all");
  const [selected, setSelected] = useState(null);
  const [trackId, setTrackId] = useState(null);
  const [form, setForm] = useState(null);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState("");
  const [authError, setAuthError] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [confirmText, setConfirmText] = useState("");
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");

  const go = (id) => {
    setTab(id);
    try { window.history.replaceState(null, "", `#${id}`); } catch { /* ignore */ }
    window.scrollTo({ top: 0 });
  };

  const loadOrders = useCallback(async () => {
    setLoadError(false);
    setSlow(false);
    const timer = setTimeout(() => setSlow(true), 5000);
    try {
      const local = loadMyOrders().map((o) => o.id);
      if (local.length) await authFetch("/api/customer/claim", { method: "POST", body: JSON.stringify({ ids: local }) }).catch(() => {});
      const data = await authFetch("/api/customer/orders");
      if (data.success) setOrders(data.orders);
      else setLoadError(true);
    } catch {
      setLoadError(true);
    } finally {
      clearTimeout(timer);
    }
  }, [authFetch]);

  useEffect(() => {
    if (!user || !API_URL) return;
    // eslint-disable-next-line react-hooks/set-state-in-effect
    loadOrders();
  }, [user, loadOrders]);

  const stats = useMemo(() => {
    const list = orders || [];
    return {
      total: list.length,
      active: list.filter((o) => ACTIVE.includes(o.status)).length,
      done: list.filter((o) => o.status === "Delivered").length,
      spent: list.filter((o) => o.status !== "Cancelled").reduce((s, o) => s + Number(o.totalPrice || 0), 0),
    };
  }, [orders]);

  const filtered = useMemo(() => {
    const list = orders || [];
    if (filter === "active") return list.filter((o) => ACTIVE.includes(o.status));
    if (filter === "done") return list.filter((o) => o.status === "Delivered");
    if (filter === "cancel") return list.filter((o) => o.status === "Cancelled");
    return list;
  }, [orders, filter]);

  const trackOrder = useMemo(() => {
    const list = orders || [];
    return list.find((o) => o.id === trackId) || list.find((o) => ACTIVE.includes(o.status)) || list[0] || null;
  }, [orders, trackId]);

  const values = form || { name: profile?.name || user?.name || "", phone: profile?.phone || "", address: profile?.address || "" };
  const setField = (key) => (e) => { setSaved(""); setForm({ ...values, [key]: e.target.value }); };

  const save = async (event, label) => {
    event.preventDefault();
    setSaving(true);
    setSaved("");
    try {
      const data = await authFetch("/api/customer/me", { method: "PUT", body: JSON.stringify(values) });
      if (data.success) { setProfile(data.customer); setForm(null); setSaved(label); }
      else setSaved("error");
    } catch { setSaved("error"); } finally { setSaving(false); }
  };

  const handleSignIn = async () => {
    setAuthError("");
    try { await signIn(); } catch (err) { setAuthError(friendlyAuthError(err)); }
  };

  const handleDelete = async () => {
    setDeleteBusy(true);
    setDeleteError("");
    try {
      const data = await authFetch("/api/customer/me", { method: "DELETE" });
      if (!data.success) throw new Error("failed");
      try {
        localStorage.removeItem("peMyOrders");
        localStorage.removeItem("peCustomerSignedIn");
      } catch { /* ignore */ }
      await signOut().catch(() => {});
      window.location.href = "/?accountDeleted=1";
    } catch {
      setDeleteError("অ্যাকাউন্ট ডিলিট করা যায়নি। একটু পরে আবার চেষ্টা করুন।");
      setDeleteBusy(false);
    }
  };

  const firstName = (values.name || user?.name || "").split(" ")[0] || "বন্ধু";
  const recent = (orders || []).slice(0, 5);

  const OrderTable = ({ list }) => (
    <div className="cd-table">
      <div className="cd-tr head"><span>অর্ডার নং</span><span>তারিখ</span><span>মোট মূল্য</span><span>অবস্থা</span><span /></div>
      {list.map((o) => (
        <div className="cd-tr" key={o.id}>
          <span data-l="অর্ডার নং"><b>#{o.code}</b></span>
          <span data-l="তারিখ">{fmtDate(o.createdAt)}</span>
          <span data-l="মোট">{money(o.totalPrice)}</span>
          <span data-l="অবস্থা"><i className={`cd-badge ${badgeClass(o.status)}`}>{LABELS[o.status] || o.status}</i></span>
          <span><button type="button" className="cd-view" onClick={() => setSelected(o)}><Eye size={14} /> দেখুন</button></span>
        </div>
      ))}
    </div>
  );

  const Empty = ({ text }) => (
    <div className="cd-empty"><Package size={34} /><p>{text}</p><a href="/#products" className="cd-gold">কেনাকাটা শুরু করুন</a></div>
  );

  const ordersBody = (render) => {
    if (orders === null && !loadError) {
      return <div className="cd-loading"><span className="cd-spin" />অর্ডার আনা হচ্ছে…{slow && <small>সার্ভার জেগে উঠছে, ৩০–৫০ সেকেন্ড লাগতে পারে। একটু অপেক্ষা করুন।</small>}</div>;
    }
    if (loadError && orders === null) {
      return <div className="cd-empty"><p>অর্ডার আনা যায়নি। একটু পরে আবার চেষ্টা করুন।</p><button type="button" className="cd-gold" onClick={loadOrders}>আবার চেষ্টা করুন</button></div>;
    }
    return render();
  };

  /* ---------- সাইন ইন না থাকলে ---------- */
  if (!user) {
    return (
      <div className="cd-root">
        <DashStyle />
        <div className="cd-gate">
          <img src="/pure-enza-golden-logo-transparent.png" alt="Pure Enza Mart" />
          <h1>আমার অ্যাকাউন্ট</h1>
          <p>আপনার অর্ডার, ট্র্যাকিং ও ঠিকানা এক জায়গায় দেখতে Gmail দিয়ে সাইন ইন করুন।</p>
          {!ready && readHint() ? <div className="cd-loading"><span className="cd-spin" />যাচাই করা হচ্ছে…</div> : (
            <button type="button" className="cd-google" onClick={handleSignIn}>Google দিয়ে চালিয়ে যান</button>
          )}
          {authError && <p className="cd-err">{authError}</p>}
          <a href="/" className="cd-back"><ArrowLeft size={14} /> দোকানে ফিরে যান</a>
        </div>
      </div>
    );
  }

  /* ---------- ড্যাশবোর্ড ---------- */
  return (
    <div className="cd-root">
      <DashStyle />

      <aside className="cd-side">
        <a href="/" className="cd-logo"><img src="/pure-enza-golden-logo-transparent.png" alt="Pure Enza Mart" /></a>
        <div className="cd-usercard">
          {user.photo ? <img src={user.photo} alt="" referrerPolicy="no-referrer" /> : <span>{(user.name || "?").charAt(0)}</span>}
          <div><b>{values.name || user.name || "স্বাগতম"}</b><small>{user.email}</small></div>
        </div>
        <nav>
          {MENU.map(({ id, label, icon: Icon }) => (
            <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => go(id)}><Icon size={17} /> {label}</button>
          ))}
          <a href="/"><Home size={17} /> দোকানে ফিরুন</a>
          <button type="button" className="out" onClick={() => signOut().then(() => { window.location.href = "/"; })}><LogOut size={17} /> লগ আউট</button>
        </nav>
      </aside>

      <main className="cd-main">
        <header className="cd-top">
          <a href="/" className="cd-mlogo"><img src="/pure-enza-golden-logo-transparent.png" alt="" /></a>
          <h2>{MENU.find((m) => m.id === tab)?.label}</h2>
          <a href="/" className="cd-shop"><ShoppingBag size={15} /> কেনাকাটা</a>
        </header>

        {tab === "dashboard" && (
          <>
            <section className="cd-welcome">
              <div>
                <h1>স্বাগতম, {firstName} 👋</h1>
                <p>Pure Enza Mart-এ আপনাকে স্বাগতম। আপনার অর্ডারের সব খবর এখানেই।</p>
              </div>
              <a href="/#products" className="cd-gold">নতুন অর্ডার করুন</a>
            </section>

            <section className="cd-stats">
              {[
                { icon: ShoppingBag, n: stats.total, l: "মোট অর্ডার", c: "amber" },
                { icon: Truck, n: stats.active, l: "চলমান অর্ডার", c: "blue" },
                { icon: CheckCircle2, n: stats.done, l: "সম্পন্ন অর্ডার", c: "green" },
                { icon: Wallet, n: money(stats.spent), l: "মোট কেনাকাটা", c: "rose" },
              ].map(({ icon: Icon, n, l, c }) => (
                <div className="cd-stat" key={l}><span className={`ic ${c}`}><Icon size={22} /></span><div><small>{l}</small><b>{orders === null ? "…" : n}</b></div></div>
              ))}
            </section>

            <h3 className="cd-h">দ্রুত অ্যাক্সেস</h3>
            <section className="cd-quick">
              {[
                { id: "orders", icon: ShoppingBag, t: "আমার অর্ডার", s: "আপনার সকল অর্ডার দেখুন" },
                { id: "tracking", icon: MapPin, t: "অর্ডার ট্র্যাকিং", s: "অর্ডারের বর্তমান অবস্থা দেখুন" },
                { id: "profile", icon: UserRound, t: "আমার প্রোফাইল", s: "ব্যক্তিগত তথ্য আপডেট করুন" },
                { id: "address", icon: Home, t: "ডেলিভারি ঠিকানা", s: "ঠিকানা সংরক্ষণ করুন" },
              ].map(({ id, icon: Icon, t, s }) => (
                <button type="button" key={id} className="cd-q" onClick={() => go(id)}>
                  <span className="ic"><Icon size={20} /></span><div><b>{t}</b><small>{s}</small></div><ChevronRight size={18} />
                </button>
              ))}
            </section>

            <section className="cd-card">
              <div className="cd-cardhead"><h3>সাম্প্রতিক অর্ডার</h3><button type="button" onClick={() => go("orders")}>সব অর্ডার দেখুন →</button></div>
              {ordersBody(() => recent.length ? <OrderTable list={recent} /> : <Empty text="এখনো কোনো অর্ডার নেই।" />)}
            </section>
          </>
        )}

        {tab === "orders" && (
          <section className="cd-card">
            <div className="cd-filters">
              {[["all", "সব"], ["active", "চলমান"], ["done", "সম্পন্ন"], ["cancel", "বাতিল"]].map(([k, l]) => (
                <button type="button" key={k} className={filter === k ? "on" : ""} onClick={() => setFilter(k)}>{l}</button>
              ))}
            </div>
            {ordersBody(() => filtered.length ? <OrderTable list={filtered} /> : <Empty text="এই তালিকায় কোনো অর্ডার নেই।" />)}
          </section>
        )}

        {tab === "tracking" && (
          <section className="cd-card">
            {ordersBody(() => !trackOrder ? <Empty text="ট্র্যাক করার মতো কোনো অর্ডার নেই।" /> : (
              <>
                <div className="cd-pills">
                  {(orders || []).slice(0, 8).map((o) => (
                    <button type="button" key={o.id} className={trackOrder.id === o.id ? "on" : ""} onClick={() => setTrackId(o.id)}>#{o.code}</button>
                  ))}
                </div>
                <div className="cd-trackhead">
                  <div><b>অর্ডার #{trackOrder.code}</b><small>{fmtDate(trackOrder.createdAt, true)} • {money(trackOrder.totalPrice)}</small></div>
                  <i className={`cd-badge ${badgeClass(trackOrder.status)}`}>{LABELS[trackOrder.status] || trackOrder.status}</i>
                </div>
                <Timeline order={trackOrder} />
                <button type="button" className="cd-view wide" onClick={() => setSelected(trackOrder)}><Eye size={14} /> অর্ডারের বিবরণ দেখুন</button>
              </>
            ))}
          </section>
        )}

        {tab === "profile" && (
          <section className="cd-card">
            <div className="cd-profilehead">
              {user.photo ? <img src={user.photo} alt="" referrerPolicy="no-referrer" /> : <span>{(user.name || "?").charAt(0)}</span>}
              <div><b>{values.name || user.name}</b><small>{user.email}</small><em>Google অ্যাকাউন্ট দিয়ে সংযুক্ত</em></div>
            </div>
            <form className="cd-form" onSubmit={(e) => save(e, "profile")}>
              <label>নাম<input type="text" required value={values.name} onChange={setField("name")} /></label>
              <label>মোবাইল নম্বর<input type="tel" value={values.phone} onChange={setField("phone")} placeholder="017XXXXXXXX" /></label>
              <label>ইমেইল<input type="email" value={user.email} disabled /></label>
              {saved === "profile" && <p className="cd-ok"><Check size={14} /> তথ্য সেভ হয়েছে</p>}
              {saved === "error" && <p className="cd-err">সেভ করা যায়নি। আবার চেষ্টা করুন।</p>}
              <button type="submit" className="cd-gold" disabled={saving}><Save size={15} /> {saving ? "সেভ হচ্ছে…" : "তথ্য সেভ করুন"}</button>
            </form>

            <div className="cd-danger">
              <div>
                <b><AlertTriangle size={16} /> অ্যাকাউন্ট ডিলিট</b>
                <small>আপনার প্রোফাইল ও সেভ করা ঠিকানা মুছে যাবে এবং আর সাইন ইন করা যাবে না।</small>
              </div>
              <button type="button" onClick={() => { setConfirmText(""); setDeleteError(""); setDeleting(true); }}><Trash2 size={15} /> ডিলিট করুন</button>
            </div>
          </section>
        )}

        {tab === "address" && (
          <section className="cd-card">
            <h3 className="cd-h2">ডেলিভারি ঠিকানা</h3>
            <p className="cd-sub">এই ঠিকানা চেকআউটে নিজে থেকে বসবে, তাই পরের অর্ডার হবে দ্রুত।</p>
            <form className="cd-form" onSubmit={(e) => save(e, "address")}>
              <label>পূর্ণ ঠিকানা<textarea rows={4} value={values.address} onChange={setField("address")} placeholder="বাসা/ফ্ল্যাট, রোড, এলাকা, থানা, শহর" /></label>
              <label>যোগাযোগের নম্বর<input type="tel" value={values.phone} onChange={setField("phone")} placeholder="017XXXXXXXX" /></label>
              {saved === "address" && <p className="cd-ok"><Check size={14} /> ঠিকানা সেভ হয়েছে</p>}
              {saved === "error" && <p className="cd-err">সেভ করা যায়নি। আবার চেষ্টা করুন।</p>}
              <button type="submit" className="cd-gold" disabled={saving}><Save size={15} /> {saving ? "সেভ হচ্ছে…" : "ঠিকানা সেভ করুন"}</button>
            </form>
          </section>
        )}

        <a className="cd-help" href={`https://wa.me/${WHATSAPP_NUMBER}`} target="_blank" rel="noreferrer"><MessageCircle size={16} /> সাহায্য লাগলে WhatsApp করুন</a>
      </main>

      <nav className="cd-bottom">
        {MENU.map(({ id, short, icon: Icon }) => (
          <button key={id} type="button" className={tab === id ? "on" : ""} onClick={() => go(id)}><Icon size={19} />{short}</button>
        ))}
      </nav>

      {deleting && (
        <div className="cd-modal" onClick={() => !deleteBusy && setDeleting(false)}>
          <div className="cd-sheet" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="cd-x" onClick={() => setDeleting(false)} disabled={deleteBusy} aria-label="বন্ধ করুন"><X size={18} /></button>
            <div className="cd-delicon"><Trash2 size={26} /></div>
            <h3 className="cd-deltitle">অ্যাকাউন্ট ডিলিট করবেন?</h3>
            <ul className="cd-dellist">
              <li>আপনার প্রোফাইল, নাম, মোবাইল ও সেভ করা ঠিকানা মুছে যাবে।</li>
              <li>আপনার Google লগইন এই সাইট থেকে সরে যাবে।</li>
              <li>এই ফোনে সংরক্ষিত অর্ডারের তালিকাও মুছে যাবে।</li>
              <li>চলমান অর্ডার থাকলে সেটি ডেলিভারির জন্য আমাদের কাছে থাকবে। অর্ডারের রেকর্ড হিসাবের প্রয়োজনে সংরক্ষিত থাকে, কিন্তু আপনার অ্যাকাউন্টের সাথে আর যুক্ত থাকে না।</li>
              <li>এটা আর ফেরানো যাবে না। চাইলে পরে নতুন অ্যাকাউন্ট খুলতে পারবেন।</li>
            </ul>
            <label className="cd-delconfirm"><span>নিশ্চিত করতে নিচের ঘরে <b>ডিলিট</b> লিখুন</span>
              <input type="text" value={confirmText} onChange={(e) => setConfirmText(e.target.value)} placeholder="ডিলিট" autoComplete="off" />
            </label>
            {deleteError && <p className="cd-err">{deleteError}</p>}
            <div className="cd-delbtns">
              <button type="button" className="cd-keep" onClick={() => setDeleting(false)} disabled={deleteBusy}>না, রেখে দিন</button>
              <button type="button" className="cd-del" onClick={handleDelete} disabled={deleteBusy || confirmText.trim() !== "ডিলিট"}>{deleteBusy ? "মুছে ফেলা হচ্ছে…" : "হ্যাঁ, ডিলিট করুন"}</button>
            </div>
          </div>
        </div>
      )}

      {selected && (
        <div className="cd-modal" onClick={() => setSelected(null)}>
          <div className="cd-sheet" onClick={(e) => e.stopPropagation()}>
            <button type="button" className="cd-x" onClick={() => setSelected(null)} aria-label="বন্ধ করুন"><X size={18} /></button>
            <h3>অর্ডার #{selected.code}</h3>
            <small>{fmtDate(selected.createdAt, true)}</small>
            <Timeline order={selected} />
            <div className="cd-items">
              {(selected.items || []).map((item, i) => (
                <div key={i}><span>{item.name} × {item.quantity}</span><span>{money(Number(item.price) * Number(item.quantity))}</span></div>
              ))}
              <div className="tot"><span>মোট (ডেলিভারি সহ)</span><span>{money(selected.totalPrice)}</span></div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

function readHint() {
  try { return localStorage.getItem("peCustomerSignedIn") === "1"; } catch { return false; }
}

function DashStyle() {
  return (
    <style>{`
      .cd-root { --g1:#0b3b28; --g2:#06251a; --gold:#d7ac39; --gold2:#f1d99c; --cream:#f7f1e3; --ink:#1d2b22; --mut:#6b7a70; min-height:100vh; background:var(--cream); color:var(--ink); display:flex; font-family:inherit; }
      .cd-root * { box-sizing:border-box; }
      .cd-root button { font-family:inherit; cursor:pointer; }
      .cd-side { width:260px; flex-shrink:0; background:linear-gradient(170deg,var(--g1),var(--g2)); color:#fff6df; padding:22px 16px; position:sticky; top:0; height:100vh; overflow-y:auto; display:flex; flex-direction:column; gap:16px; }
      .cd-logo img { height:58px; display:block; margin:0 auto; }
      .cd-usercard { display:flex; align-items:center; gap:11px; padding:12px; border:1px solid rgba(241,217,156,.28); border-radius:16px; background:rgba(255,246,223,.07); }
      .cd-usercard img, .cd-usercard span, .cd-profilehead img, .cd-profilehead span { width:46px; height:46px; border-radius:50%; object-fit:cover; border:2px solid var(--gold); display:grid; place-items:center; background:#0b2c1e; color:var(--gold2); font-weight:800; flex-shrink:0; }
      .cd-usercard b { display:block; font-size:13.5px; } .cd-usercard small { display:block; font-size:10.5px; color:rgba(255,246,223,.6); word-break:break-all; }
      .cd-side nav { display:flex; flex-direction:column; gap:4px; }
      .cd-side nav button, .cd-side nav a { display:flex; align-items:center; gap:10px; padding:12px 13px; border:0; border-radius:12px; background:transparent; color:rgba(255,246,223,.82); font-size:13.5px; font-weight:700; text-decoration:none; text-align:left; }
      .cd-side nav button:hover, .cd-side nav a:hover { background:rgba(255,246,223,.08); }
      .cd-side nav button.on { background:linear-gradient(110deg,#d4aa5a,#f1d99c); color:#3a290a; }
      .cd-side nav .out { margin-top:8px; color:#fca5a5; border-top:1px solid rgba(241,217,156,.18); border-radius:0 0 12px 12px; }
      .cd-main { flex:1; min-width:0; padding:22px 26px 40px; max-width:1100px; }
      .cd-top { display:flex; align-items:center; gap:12px; margin-bottom:16px; }
      .cd-top h2 { margin:0; font-size:18px; font-weight:800; flex:1; }
      .cd-mlogo { display:none; } .cd-mlogo img { height:34px; }
      .cd-shop { display:inline-flex; align-items:center; gap:6px; padding:8px 14px; border-radius:99px; background:#fff; border:1px solid #e6d9b5; color:var(--g1); font-size:12px; font-weight:800; text-decoration:none; }
      .cd-welcome { display:flex; align-items:center; justify-content:space-between; gap:14px; padding:22px 24px; border-radius:20px; border:1px solid #ecdca8; background:linear-gradient(120deg,#fbf3d9,#f4e7bd 60%,#efe0aa); margin-bottom:16px; }
      .cd-welcome h1 { margin:0 0 4px; font-size:23px; font-weight:800; color:#16382a; } .cd-welcome p { margin:0; font-size:13px; color:#6e5b22; }
      .cd-gold { display:inline-flex; align-items:center; justify-content:center; gap:7px; padding:11px 20px; border:1px solid #c9a24a; border-radius:12px; background:linear-gradient(110deg,#d4aa5a,#f1d99c,#d4aa5a); color:#3a290a; font-size:13px; font-weight:800; text-decoration:none; white-space:nowrap; }
      .cd-gold:disabled { opacity:.6; }
      .cd-stats { display:grid; grid-template-columns:repeat(4,1fr); gap:12px; margin-bottom:6px; }
      .cd-stat { display:flex; align-items:center; gap:12px; padding:16px; border-radius:18px; background:#fff; border:1px solid #eee3c4; box-shadow:0 6px 18px rgba(80,60,10,.05); }
      .cd-stat .ic { width:46px; height:46px; border-radius:50%; display:grid; place-items:center; flex-shrink:0; }
      .ic.amber { background:#fdeec4; color:#b7791f; } .ic.blue { background:#dbeafe; color:#2563eb; } .ic.green { background:#d1fae5; color:#059669; } .ic.rose { background:#fde2e2; color:#dc2626; }
      .cd-stat small { display:block; font-size:11.5px; color:var(--mut); font-weight:700; } .cd-stat b { font-size:22px; font-weight:800; }
      .cd-h { margin:20px 0 10px; font-size:16px; font-weight:800; } .cd-h2 { margin:0 0 4px; font-size:17px; font-weight:800; } .cd-sub { margin:0 0 14px; font-size:12.5px; color:var(--mut); }
      .cd-quick { display:grid; grid-template-columns:repeat(2,1fr); gap:12px; margin-bottom:18px; }
      .cd-q { display:flex; align-items:center; gap:13px; padding:15px; border-radius:16px; background:#fff; border:1px solid #eee3c4; text-align:left; color:var(--ink); }
      .cd-q .ic { width:44px; height:44px; border-radius:50%; background:#fdf1cf; color:#b7791f; display:grid; place-items:center; flex-shrink:0; }
      .cd-q div { flex:1; } .cd-q b { display:block; font-size:14px; } .cd-q small { color:var(--mut); font-size:11.5px; } .cd-q > svg { color:var(--mut); }
      .cd-card { padding:18px; border-radius:20px; background:#fff; border:1px solid #eee3c4; box-shadow:0 6px 18px rgba(80,60,10,.05); margin-bottom:16px; }
      .cd-cardhead { display:flex; align-items:center; justify-content:space-between; margin-bottom:12px; } .cd-cardhead h3 { margin:0; font-size:16px; font-weight:800; }
      .cd-cardhead button { border:0; background:none; color:#b7791f; font-size:12.5px; font-weight:800; }
      .cd-table { display:grid; border-radius:14px; overflow:hidden; border:1px solid #f0e6c8; }
      .cd-tr { display:grid; grid-template-columns:1.1fr 1.2fr 1fr 1fr 1fr; gap:8px; align-items:center; padding:12px 14px; font-size:13px; border-top:1px solid #f4ecd2; } .cd-tr:first-child { border-top:0; }
      .cd-tr.head { background:#faf4e0; color:#7a6420; font-size:12px; font-weight:800; }
      .cd-badge { display:inline-block; padding:4px 12px; border-radius:99px; font-style:normal; font-size:11.5px; font-weight:800; }
      .cd-badge.live { background:#fdeec4; color:#9a6a0a; } .cd-badge.done { background:#d1fae5; color:#047857; } .cd-badge.cancel { background:#fee2e2; color:#b91c1c; }
      .cd-view { display:inline-flex; align-items:center; gap:5px; padding:7px 13px; border-radius:10px; border:1px solid #e3d6ad; background:#fff; color:var(--g1); font-size:12px; font-weight:800; }
      .cd-view.wide { width:100%; justify-content:center; margin-top:14px; padding:11px; }
      .cd-filters, .cd-pills { display:flex; gap:8px; margin-bottom:14px; overflow-x:auto; }
      .cd-filters button, .cd-pills button { padding:8px 16px; border-radius:99px; border:1px solid #e3d6ad; background:#fff; color:var(--ink); font-size:12.5px; font-weight:800; white-space:nowrap; }
      .cd-filters button.on, .cd-pills button.on { background:var(--g1); border-color:var(--g1); color:#fff6df; }
      .cd-trackhead { display:flex; align-items:center; justify-content:space-between; gap:10px; padding:14px; border-radius:14px; background:#faf4e0; margin-bottom:16px; }
      .cd-trackhead b { display:block; font-size:15px; } .cd-trackhead small { color:var(--mut); font-size:12px; }
      .cd-timeline { list-style:none; margin:0; padding:0; }
      .cd-timeline li { position:relative; display:flex; gap:14px; padding-bottom:22px; color:#9aa59d; }
      .cd-timeline li:last-child { padding-bottom:0; }
      .cd-timeline li::before { content:""; position:absolute; left:13px; top:28px; bottom:0; width:2px; background:#e8e2cd; } .cd-timeline li:last-child::before { display:none; }
      .cd-timeline .dot { width:28px; height:28px; border-radius:50%; flex-shrink:0; display:grid; place-items:center; background:#ece6d2; color:#fff; z-index:1; }
      .cd-timeline li b { display:block; font-size:14px; } .cd-timeline li small { font-size:12px; }
      .cd-timeline li.past, .cd-timeline li.now { color:var(--ink); } .cd-timeline li.past small, .cd-timeline li.now small { color:var(--mut); }
      .cd-timeline li.past .dot { background:#10b981; } .cd-timeline li.past::before { background:#10b981; }
      .cd-timeline li.now .dot { background:var(--gold); box-shadow:0 0 0 5px rgba(215,172,57,.25); }
      .cd-cancelled { display:flex; align-items:center; gap:8px; padding:14px; border-radius:12px; background:#fee2e2; color:#b91c1c; font-size:13px; font-weight:700; }
      .cd-profilehead { display:flex; align-items:center; gap:14px; margin-bottom:18px; } .cd-profilehead img, .cd-profilehead span { width:64px; height:64px; font-size:24px; }
      .cd-profilehead b { display:block; font-size:16px; } .cd-profilehead small { display:block; color:var(--mut); font-size:12px; } .cd-profilehead em { font-size:11px; color:#059669; font-style:normal; font-weight:700; }
      .cd-form { display:grid; gap:14px; max-width:520px; } .cd-form label { display:grid; gap:6px; font-size:12.5px; font-weight:800; color:#3a4a40; }
      .cd-form input, .cd-form textarea { width:100%; padding:12px 14px; border:1px solid #e3d6ad; border-radius:12px; background:#fffdf7; font:inherit; font-size:14px; color:var(--ink); outline:none; }
      .cd-form input:disabled { background:#f3efe2; color:#8a8a7a; } .cd-form input:focus, .cd-form textarea:focus { border-color:var(--gold); }
      .cd-ok { display:flex; align-items:center; gap:6px; margin:0; color:#059669; font-size:12.5px; font-weight:800; } .cd-err { margin:0; color:#dc2626; font-size:12.5px; font-weight:700; }
      .cd-empty { display:grid; justify-items:center; gap:10px; padding:30px 10px; color:var(--mut); text-align:center; } .cd-empty p { margin:0; font-size:13.5px; }
      .cd-loading { display:flex; flex-direction:column; align-items:center; gap:10px; padding:30px 10px; color:var(--mut); font-size:13.5px; font-weight:700; text-align:center; } .cd-loading small { font-weight:600; font-size:12px; max-width:300px; line-height:1.6; }
      .cd-spin { width:26px; height:26px; border-radius:50%; border:3px solid #eadfb8; border-top-color:var(--gold); animation:cdspin .8s linear infinite; } @keyframes cdspin { to { transform:rotate(360deg); } }
      .cd-help { display:inline-flex; align-items:center; gap:7px; color:#128c4a; font-size:12.5px; font-weight:800; text-decoration:none; }
      .cd-bottom { display:none; }
      .cd-modal { position:fixed; inset:0; z-index:60; background:rgba(5,25,17,.6); display:grid; place-items:center; padding:16px; }
      .cd-sheet { position:relative; width:100%; max-width:460px; max-height:88vh; overflow-y:auto; padding:22px; border-radius:20px; background:#fff; }
      .cd-sheet h3 { margin:0; font-size:17px; font-weight:800; } .cd-sheet > small { display:block; margin-bottom:16px; color:var(--mut); font-size:12px; }
      .cd-x { position:absolute; top:12px; right:12px; width:32px; height:32px; border-radius:50%; border:0; background:#f3ecd4; display:grid; place-items:center; }
      .cd-items { margin-top:18px; padding-top:12px; border-top:1px dashed #e3d6ad; } .cd-items div { display:flex; justify-content:space-between; gap:10px; padding:5px 0; font-size:13px; } .cd-items .tot { font-weight:800; color:#9a6a0a; font-size:14.5px; }
      .cd-danger { display:flex; align-items:center; justify-content:space-between; gap:14px; margin-top:26px; padding:16px; border-radius:16px; border:1px solid #f3c4c4; background:#fff5f5; }
      .cd-danger b { display:flex; align-items:center; gap:7px; color:#b91c1c; font-size:14px; } .cd-danger small { display:block; margin-top:4px; color:#7f5a5a; font-size:12px; line-height:1.6; }
      .cd-danger button { display:inline-flex; align-items:center; gap:6px; flex-shrink:0; padding:10px 16px; border-radius:12px; border:1px solid #ef9a9a; background:#fff; color:#b91c1c; font-size:12.5px; font-weight:800; }
      .cd-delicon { width:54px; height:54px; margin:0 auto 10px; border-radius:50%; background:#fee2e2; color:#dc2626; display:grid; place-items:center; }
      .cd-deltitle { text-align:center; margin:0 0 12px !important; }
      .cd-dellist { margin:0 0 14px; padding:0 0 0 18px; display:grid; gap:7px; color:#4b5a50; font-size:12.5px; line-height:1.7; }
      .cd-delconfirm { display:grid; gap:7px; font-size:12.5px; font-weight:700; color:#3a4a40; } .cd-delconfirm input { padding:11px 13px; border:1px solid #e3b4b4; border-radius:12px; font:inherit; font-size:14px; outline:none; } .cd-delconfirm input:focus { border-color:#dc2626; }
      .cd-delbtns { display:grid; grid-template-columns:1fr 1fr; gap:10px; margin-top:14px; }
      .cd-delbtns button { padding:12px 8px; border-radius:12px; font-size:13px; font-weight:800; border:1px solid #e3d6ad; background:#fff; color:var(--g1); }
      .cd-delbtns .cd-del { background:#dc2626; border-color:#dc2626; color:#fff; } .cd-delbtns .cd-del:disabled { opacity:.45; cursor:not-allowed; }
      @media (max-width: 900px) { .cd-danger { flex-direction:column; align-items:flex-start; } .cd-danger button { width:100%; justify-content:center; } }
      .cd-gate { margin:auto; width:calc(100% - 32px); max-width:400px; padding:32px 24px; border-radius:24px; background:#fff; border:1px solid #eee3c4; text-align:center; display:grid; gap:12px; justify-items:center; }
      .cd-gate img { height:70px; } .cd-gate h1 { margin:0; font-size:21px; font-weight:800; } .cd-gate p { margin:0; font-size:13px; color:var(--mut); line-height:1.7; }
      .cd-google { width:100%; padding:13px; border:1px solid #dadce0; border-radius:12px; background:#fff; font-size:14px; font-weight:800; color:#1f2937; }
      .cd-back { display:inline-flex; align-items:center; gap:6px; color:var(--g1); font-size:12.5px; font-weight:800; text-decoration:none; }
      @media (max-width: 900px) {
        .cd-root { display:block; padding-bottom:74px; } .cd-side { display:none; }
        .cd-main { padding:14px 14px 30px; } .cd-mlogo { display:block; }
        .cd-stats { grid-template-columns:repeat(2,1fr); } .cd-quick { grid-template-columns:1fr; }
        .cd-welcome { flex-direction:column; align-items:flex-start; padding:18px; } .cd-welcome h1 { font-size:20px; }
        .cd-tr.head { display:none; } .cd-tr { grid-template-columns:1fr 1fr; gap:6px 10px; padding:13px; } .cd-tr > span[data-l]::before { content:attr(data-l) ": "; color:var(--mut); font-size:11px; font-weight:700; } .cd-tr > span:last-child { grid-column:1 / -1; } .cd-tr .cd-view { width:100%; justify-content:center; }
        .cd-bottom { display:grid; grid-template-columns:repeat(5,1fr); position:fixed; left:0; right:0; bottom:0; z-index:50; background:#fff; border-top:1px solid #eadfb8; padding:6px 4px calc(6px + env(safe-area-inset-bottom)); }
        .cd-bottom button { display:grid; justify-items:center; gap:3px; padding:6px 2px; border:0; background:none; color:#7b887f; font-size:10.5px; font-weight:800; }
        .cd-bottom button.on { color:#b7791f; }
      }
    `}</style>
  );
}

// সার্চ বারের পাশে বাংলা/English button
import pairs from "./translations.js";

const clean = (text) => text.normalize("NFC").trim();
const toEnglish = new Map(pairs.map(([bn, en]) => [clean(bn), en]));
const toBangla = new Map(pairs.map(([bn, en]) => [clean(en), bn]));
const ATTRIBUTES = ["placeholder", "aria-label", "title"];

const read = (key, fallback) => {
  try { return localStorage.getItem(key) || fallback; } catch { return fallback; }
};
const save = (key, value) => {
  try { localStorage.setItem(key, value); } catch { /* storage বন্ধ থাকলে সমস্যা নেই */ }
};

export default function startControls() {
  if (/^\/(admin|account)/.test(window.location.pathname)) return;

  const html = document.documentElement;
  let lang = read("peLang", "bn");
  const memory = new WeakMap();

  const translate = (source) => {
    const key = clean(source);
    let result = (lang === "en" ? toEnglish : toBangla).get(key);
    if (!result && lang === "en") {
      const added = key.match(/^(.*) ব্যাগে যোগ হয়েছে$/);
      const about = key.match(/^(.*) - Pure Enza Natural Foods-এর পণ্য।$/);
      const name = (value) => toEnglish.get(clean(value)) || value;
      if (added) result = `✓ ${name(added[1].replace("✓ ", ""))} added to your bag`.replace("✓ ✓", "✓");
      if (about) result = `${name(about[1])}, a Pure Enza Natural Foods product.`;
    }
    return result ? source.replace(source.trim(), () => result) : source;
  };

  // আসল লেখা মনে রাখা হয়, তাই ভাষা বদলে আবার ফেরা যায়
  const apply = (target, slot, current, write) => {
    // বাংলা মোডে ইংরেজি অক্ষর না থাকলে অনুবাদের কিছু নেই — দ্রুত বাদ
    if (lang === "bn" && !/[A-Za-z]/.test(current)) return;
    const saved = memory.get(target) || {};
    const entry = saved[slot];
    const source = entry && entry.shown === current ? entry.source : current;
    const shown = translate(source);
    saved[slot] = { source, shown };
    memory.set(target, saved);
    if (shown !== current) write(shown);
  };

  const visit = (node) => {
    if (node.nodeType === Node.TEXT_NODE) {
      const parent = node.parentElement;
      if (!parent || parent.closest("style, script, .pe-controls")) return;
      // বাংলা মোডে category-র ছোট English নাম আগের মতোই থাকে
      if (lang === "bn" && parent.closest(".enza-category-card")) return;
      apply(node, "text", node.nodeValue, (value) => (node.nodeValue = value));
    } else if (node.nodeType === Node.ELEMENT_NODE && !node.matches("style, script, .pe-controls")) {
      ATTRIBUTES.forEach((name) => {
        if (node.hasAttribute(name)) apply(node, name, node.getAttribute(name), (value) => node.setAttribute(name, value));
      });
      node.childNodes.forEach(visit);
    }
  };

  const controls = document.createElement("div");
  controls.className = "pe-controls";
  const makeButton = (label, onClick) => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = label;
    button.addEventListener("click", onClick);
    controls.appendChild(button);
    return button;
  };

  const bnButton = makeButton("বাংলা", () => setLanguage("bn"));
  const enButton = makeButton("EN", () => setLanguage("en"));

  const refresh = () => {
    bnButton.setAttribute("aria-pressed", lang === "bn");
    enButton.setAttribute("aria-pressed", lang === "en");
  };

  function setLanguage(next) {
    lang = next;
    html.lang = next;
    save("peLang", next);
    visit(document.body);
    refresh();
  }

  // React পেজ আঁকার পর bar পাওয়া গেলে button বসে
  const place = () => {
    const slot = document.querySelector("#root .pe-lang-slot");
    if (slot && !slot.contains(controls)) slot.appendChild(controls);
    return Boolean(slot);
  };
  const waiting = new MutationObserver(() => place() && waiting.disconnect());
  if (!place()) waiting.observe(document.body, { childList: true, subtree: true });

  setLanguage(lang);

  // বদলগুলো জমিয়ে প্রতি frame-এ একবার করে প্রক্রিয়া করি
  let queued = new Set();
  let scheduled = false;
  const flush = () => {
    scheduled = false;
    const nodes = queued;
    queued = new Set();
    nodes.forEach((node) => node.isConnected && visit(node));
  };
  new MutationObserver((changes) => {
    changes.forEach((change) => {
      if (change.type === "childList") change.addedNodes.forEach((node) => queued.add(node));
      else queued.add(change.target);
    });
    if (!scheduled) {
      scheduled = true;
      requestAnimationFrame(flush);
    }
  }).observe(document.body, { childList: true, subtree: true, characterData: true, attributeFilter: ATTRIBUTES });
}

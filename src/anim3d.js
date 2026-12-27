// anim3d.css-এর সঙ্গী: mouse tilt, ভাসমান পাতা, ব্যাগে উড়ে যাওয়া
export default function startAnim3d(root) {
  if (/^\/(admin|account)/.test(window.location.pathname)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  /* ভাসমান পাতা: hero ও banner-এ */
  const addLeaves = () => {
    if (document.documentElement.classList.contains("pe-flat")) return;
    const targets = [
      root.querySelector(".pure-reference-hero"),
      root.querySelector("section:has(.brand-banner-copy)"),
    ];
    targets.forEach((section) => {
      if (!section || section.querySelector(":scope > .a3-leaves")) return;
      if (getComputedStyle(section).position === "static") section.style.position = "relative";
      const layer = document.createElement("div");
      layer.className = "a3-leaves";
      layer.setAttribute("aria-hidden", "true");
      for (let n = 0; n < 12; n++) {
        const leaf = document.createElement("i");
        leaf.style.left = `${(n * 8.3 + 3) % 96}%`;
        leaf.style.animationDuration = `${6 + (n % 5)}s`;
        leaf.style.animationDelay = `${-n * 0.9}s`;
        layer.appendChild(leaf);
      }
      section.appendChild(layer);
    });
  };
  let leavesQueued = false;
  const leavesObserver = new MutationObserver(() => {
    if (leavesQueued) return;
    leavesQueued = true;
    requestAnimationFrame(() => { leavesQueued = false; addLeaves(); });
  });
  leavesObserver.observe(root, { childList: true, subtree: true });
  addLeaves();

  /* card tilt */
  let card = null;
  const release = () => {
    if (!card) return;
    card.classList.remove("a3-on");
    ["--rx", "--ry", "--ix", "--iy"].forEach((name) => card.style.removeProperty(name));
    card = null;
  };

  if (window.matchMedia("(hover: hover)").matches) {
    root.addEventListener("pointermove", (event) => {
      const hero = event.target.closest(".pure-reference-hero");
      if (hero) {
        const box = hero.getBoundingClientRect();
        hero.style.setProperty("--px", ((event.clientX - box.left) / box.width - 0.5).toFixed(3));
        hero.style.setProperty("--py", ((event.clientY - box.top) / box.height - 0.5).toFixed(3));
      }

      const next = event.target.closest(".pe-product-card, .pe3-review-card");
      if (card !== next) release();
      if (!next) return;
      card = next;
      const box = card.getBoundingClientRect();
      const x = (event.clientX - box.left) / box.width - 0.5;
      const y = (event.clientY - box.top) / box.height - 0.5;
      card.classList.add("a3-on");
      card.style.setProperty("--rx", `${(-y * 14).toFixed(2)}deg`);
      card.style.setProperty("--ry", `${(x * 18).toFixed(2)}deg`);
      card.style.setProperty("--ix", `${(x * 14).toFixed(1)}px`);
      card.style.setProperty("--iy", `${(y * 10).toFixed(1)}px`);
      card.style.setProperty("--mx", `${((x + 0.5) * 100).toFixed(1)}%`);
      card.style.setProperty("--my", `${((y + 0.5) * 100).toFixed(1)}%`);
    });
    root.addEventListener("pointerleave", release);
  }

  /* ব্যাগে যোগ হলে (toast এলে) শেষ click থেকে cart-এ উড়ে যায় */
  let from = null;
  document.addEventListener("click", (event) => (from = { x: event.clientX, y: event.clientY }), true);

  const fly = () => {
    const badge = root.querySelector('button span[class*="bg-[#B51E16]"]');
    if (!badge || !from) return;
    const to = badge.getBoundingClientRect();
    const dot = document.createElement("div");
    dot.className = "a3-fly";
    dot.style.left = `${from.x}px`;
    dot.style.top = `${from.y}px`;
    document.body.appendChild(dot);
    const dx = to.left - from.x;
    const dy = to.top - from.y;
    dot.animate(
      [
        { transform: "translate(0, 0) rotateY(0) scale(1)" },
        { transform: `translate(${dx * 0.5}px, ${dy * 0.5 - 140}px) rotateY(540deg) scale(1.5)`, offset: 0.5 },
        { transform: `translate(${dx}px, ${dy}px) rotateY(1080deg) scale(.4)` },
      ],
      { duration: 850, easing: "cubic-bezier(.4, 0, .2, 1)" },
    ).onfinish = () => dot.remove();
  };

  new MutationObserver((changes) => {
    const added = changes.some((c) => [...c.addedNodes].some((n) => n.classList?.contains("pe-toast")));
    if (added) fly();
  }).observe(root, { childList: true, subtree: true });
}

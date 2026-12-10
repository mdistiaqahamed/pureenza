// স্ক্রল করে কাছে এলে section ও product card ধীরে ভেসে ওঠে।
const SELECTOR = ".pe-section-heading, .pe-product-card, .pe3-panel, footer";

export default function startScrollReveal(root) {
  if (!("IntersectionObserver" in window) || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const pending = new WeakMap();
  const seen = new WeakSet();

  const io = new IntersectionObserver((entries) => {
    let order = 0;
    entries.forEach((entry) => {
      if (!entry.isIntersecting) return;
      const animation = pending.get(entry.target);
      animation.effect.updateTiming({ delay: order++ * 90 });
      animation.play();
      io.unobserve(entry.target);
    });
  }, { threshold: 0.08 });

  const scan = () =>
    root.querySelectorAll(SELECTOR).forEach((el) => {
      if (seen.has(el)) return;
      seen.add(el);
      const animation = el.animate(
        // card ও section 3D-তে উঠে দাঁড়ায়
        [{ opacity: 0, transform: "perspective(900px) translateY(70px) rotateX(-38deg) scale(.9)" }, { opacity: 1, transform: "perspective(900px) translateY(0) rotateX(0deg) scale(1)" }],
        { duration: 1000, easing: "cubic-bezier(0.22, 1, 0.36, 1)", fill: "backwards" }
      );
      animation.pause();
      pending.set(el, animation);
      io.observe(el);
    });

  // ক্যাটাগরি বদলালে নতুন card-ও animate হবে
  let queued = false;
  new MutationObserver(() => {
    if (queued) return;
    queued = true;
    requestAnimationFrame(() => { queued = false; scan(); });
  }).observe(root, { childList: true, subtree: true });
  scan();
}

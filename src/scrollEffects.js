// scroll progress bar আর ছোট header
export default function startScrollEffects(root) {
  const bar = document.createElement("div");
  bar.className = "pe-progress";
  document.body.appendChild(bar);

  let lastY = window.scrollY;

  const update = () => {
    const max = document.documentElement.scrollHeight - window.innerHeight;
    bar.style.transform = `scaleX(${max > 0 ? window.scrollY / max : 0})`;
    // দুই আলাদা সীমা, যাতে header কাঁপাকাঁপি না করে
    if (window.scrollY > 260) root.classList.add("pe-scrolled");
    else if (window.scrollY < 80) root.classList.remove("pe-scrolled");

    // নিচে scroll করলে header সরে যায় (লেখা ঢাকে না), উপরে scroll করলে ফিরে আসে
    const y = window.scrollY;
    const dy = y - lastY;
    if (y < 120) root.classList.remove("pe-header-hidden");
    else if (dy > 6) root.classList.add("pe-header-hidden");
    else if (dy < -6) root.classList.remove("pe-header-hidden");
    if (Math.abs(dy) > 6) lastY = y;
  };

  // scroll-এর প্রতিটি event-এ নয়, frame পিছু একবার
  let ticking = false;
  window.addEventListener("scroll", () => {
    if (ticking) return;
    ticking = true;
    requestAnimationFrame(() => { ticking = false; update(); });
  }, { passive: true });
  update();
}

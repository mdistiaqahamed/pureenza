// উপরের scroll progress bar (শুধু transform বদলায়, তাই হালকা)
export default function startScrollEffects() {
  const bar = document.createElement("div");
  bar.className = "pe-progress";
  document.body.appendChild(bar);

  let max = 0;
  const measure = () => {
    max = document.documentElement.scrollHeight - window.innerHeight;
  };
  const update = () => {
    bar.style.transform = `scaleX(${max > 0 ? Math.min(1, window.scrollY / max) : 0})`;
  };

  // scroll-এর প্রতিটি event-এ নয়, frame পিছু একবার
  let ticking = false;
  window.addEventListener(
    "scroll",
    () => {
      if (ticking) return;
      ticking = true;
      requestAnimationFrame(() => {
        ticking = false;
        update();
      });
    },
    { passive: true }
  );
  window.addEventListener("resize", () => {
    measure();
    update();
  });
  // পেজের উচ্চতা বদলালে (ছবি/পণ্য এলে) আবার মাপি — scroll-এর সময় layout পড়া হয় না
  setInterval(measure, 2000);
  measure();
  update();
}

// mouse যেদিকে যায়, category card আর banner সেদিকে হালকা 3D-তে হেলে পড়ে।
export default function startTilt(root) {
  if (!window.matchMedia("(hover: hover) and (prefers-reduced-motion: no-preference)").matches) return;

  let active = null;
  const reset = () => {
    active?.element.style.removeProperty("--rx");
    active?.element.style.removeProperty("--ry");
    active = null;
  };

  root.addEventListener("pointermove", (event) => {
    const card = event.target.closest(".enza-category-card");
    const banner = !card && event.target.closest("section")?.querySelector(".brand-banner-copy")?.closest(".isolate");
    const element = card || (banner?.contains(event.target) ? banner : null);
    if (active && active.element !== element) reset();
    if (!element) return;

    const box = element.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width - 0.5;
    const y = (event.clientY - box.top) / box.height - 0.5;
    const strength = card ? 22 : 5;
    element.style.setProperty("--rx", `${(-y * strength).toFixed(2)}deg`);
    element.style.setProperty("--ry", `${(x * strength).toFixed(2)}deg`);
    active = { element };
  });

  root.addEventListener("pointerleave", reset);
}

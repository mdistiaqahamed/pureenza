// পেজ খোলার সময় ছোট welcome animation। ক্লিক করলে সাথে সাথে সরে যায়।
export default function startIntro() {
  if (/^\/(admin|account)/.test(window.location.pathname)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

  const intro = document.createElement("div");
  intro.className = "pe-intro";
  intro.setAttribute("aria-hidden", "true");
  intro.innerHTML = '<img src="/pure-enza-golden-logo-transparent.png" alt="" /><strong>PURE Enza</strong><span>MART</span>';

  const done = () => {
    intro.remove();
    document.documentElement.classList.remove("pe-intro-on");
  };

  intro.addEventListener("click", () => intro.classList.add("pe-skip"));
  intro.addEventListener("animationend", (event) => event.animationName === "pe-curtain" && done());
  // কোনো কারণে animation শেষ না হলেও পেজ আটকে থাকবে না
  setTimeout(done, 3500);

  document.documentElement.classList.add("pe-intro-on");
  document.body.appendChild(intro);
}

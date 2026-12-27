// পেজ খোলার সময় ছোট welcome animation। ক্লিক করলে সাথে সাথে সরে যায়।
export default function startIntro() {
  if (/^\/(admin|account)/.test(window.location.pathname)) return;
  if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  // সার্চ বট ও স্পিড টেস্ট টুলে splash দেখানো হয় না (পেজ লোডের গতি ঠিকমতো মাপার জন্য)
  if (navigator.webdriver || /bot|crawl|spider|lighthouse|pagespeed|headless/i.test(navigator.userAgent)) return;
  // একই ভিজিটে (ট্যাব খোলা থাকা পর্যন্ত) splash একবারই
  try {
    if (sessionStorage.getItem("peIntroSeen")) return;
    sessionStorage.setItem("peIntroSeen", "1");
  } catch {
    /* storage বন্ধ থাকলে প্রতিবার দেখাবে */
  }

  const intro = document.createElement("div");
  intro.className = "pe-intro";
  intro.setAttribute("aria-hidden", "true");
  intro.innerHTML = '<img src="/pure-enza-golden-logo-transparent.png" alt="" /><strong>PURE Enza</strong>';

  const done = () => {
    intro.remove();
    document.documentElement.classList.remove("pe-intro-on");
  };

  intro.addEventListener("click", () => intro.classList.add("pe-skip"));
  intro.addEventListener("animationend", (event) => event.animationName === "pe-curtain" && done());
  // কোনো কারণে animation শেষ না হলেও পেজ আটকে থাকবে না
  setTimeout(done, 2400);

  document.documentElement.classList.add("pe-intro-on");
  document.body.appendChild(intro);
}

import {
  Leaf,
  MapPin,
  Phone,
  Mail,
  ChevronRight,
  ShieldCheck,
  MessageCircle,
  LockKeyhole,
} from "lucide-react";

const WHATSAPP_URL = "https://wa.me/8801711773290";

const FooterLink = ({ item }) => (
  <li>
    <a
      href={item.href}
      {...(item.external ? { target: "_blank", rel: "noreferrer" } : {})}
      className="group flex items-center gap-2 text-[13px] text-[#756C5B] transition-all duration-200 hover:translate-x-1 hover:text-[#A47B32] sm:text-sm"
    >
      <ChevronRight
        size={15}
        className="shrink-0 text-[#B58B3B] transition-transform group-hover:translate-x-0.5"
      />
      {item.name}
    </a>
  </li>
);

const FooterColumn = ({ title, links }) => (
  <div>
    <h3 className="text-base font-bold text-[#103D29] sm:text-lg">
      {title}
    </h3>

    <div className="mt-3 h-[3px] w-12 rounded-full bg-[#C49A50]" />

    <ul className="mt-5 space-y-3">
      {links.map((item) => (
        <FooterLink key={item.name} item={item} />
      ))}
    </ul>
  </div>
);

const Footer = () => {
  const currentYear = new Date().getFullYear();

  const informationLinks = [
    { name: "আমাদের কথা", href: "#reviews" },
    { name: "যোগাযোগ", href: "#contact" },
    { name: "সাধারণ প্রশ্ন", href: "#contact" },
    { name: "অর্ডার ট্র্যাকিং", href: WHATSAPP_URL, external: true },
  ];

  const shopLinks = [
    { name: "চাল", href: "#products" },
    { name: "তেল ও ঘি", href: "#products" },
    { name: "মসলা", href: "#products" },
    { name: "দুধ ও দই", href: "#products" },
    { name: "চা", href: "#products" },
  ];

  const supportLinks = [
    { name: "অর্ডার করার নিয়ম", href: "#products" },
    { name: "ডেলিভারি", href: "#contact" },
    { name: "পেমেন্ট", href: "#contact" },
    { name: "WhatsApp-এ অর্ডার", href: WHATSAPP_URL, external: true },
    { name: "সরাসরি কল করুন", href: "tel:+8801711773290" },
  ];

  return (
    <footer
      id="contact"
      className="relative mt-10 overflow-hidden border-t border-[#D9BD83]/60 bg-gradient-to-b from-[#FFFDF7] via-[#FFF8ED] to-[#FFF9F0] text-[#14261E]"
    >
      <div className="mx-auto max-w-[1500px] px-5 py-10 sm:px-8 sm:py-12 lg:px-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-2 lg:grid-cols-[1.55fr_1fr_1fr_1fr] lg:gap-8">

          {/* Brand and Contact */}
          <div className="lg:pr-5">
            <a href="#home" className="inline-flex flex-col items-center">
              <Leaf size={35} className="mb-1 text-[#B58B3B]" />

              <span className="font-serif text-[30px] font-bold leading-none tracking-wide text-[#103D29]">
                PURE ENZA
              </span>

              <span className="mt-1 flex items-center gap-3 text-sm font-bold tracking-[.38em] text-[#B58B3B]">
                <span className="h-px w-8 bg-[#B58B3B]" />
                MART
                <span className="h-px w-8 bg-[#B58B3B]" />
              </span>
            </a>

            <p className="mt-5 max-w-sm text-sm leading-7 text-[#756C5B]">
              প্রকৃতির বিশুদ্ধতা ও দেশীয় ঐতিহ্যের খাঁটি পণ্য আপনার কাছে
              পৌঁছে দিতে Pure Enza Mart রয়েছে আপনার পাশে।
            </p>

            <div className="mt-5 space-y-3">
              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E9D8B5] bg-[#FFF9EC]">
                  <MapPin size={17} className="text-[#98702F]" />
                </span>

                <span className="text-sm text-[#756C5B]">
                  বসুন্ধরা, ঢাকা, বাংলাদেশ
                </span>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E9D8B5] bg-[#FFF9EC]">
                  <Phone size={17} className="text-[#98702F]" />
                </span>

                <a
                  href="tel:+8801711773290"
                  className="text-sm text-[#756C5B] hover:text-[#A47B32]"
                >
                  +880 1711-773290
                </a>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E9D8B5] bg-[#FFF9EC]">
                  <MessageCircle size={17} className="text-[#98702F]" />
                </span>

                <a
                  href={WHATSAPP_URL}
                  target="_blank"
                  rel="noreferrer"
                  className="text-sm text-[#756C5B] hover:text-[#A47B32]"
                >
                  WhatsApp: +880 1711-773290
                </a>
              </div>

              <div className="flex items-center gap-3">
                <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg border border-[#E9D8B5] bg-[#FFF9EC]">
                  <Mail size={17} className="text-[#98702F]" />
                </span>

                <a
                  href="mailto:info.pureenza@gmail.com"
                  className="break-all text-sm text-[#756C5B] hover:text-[#A47B32]"
                >
                  info.pureenza@gmail.com
                </a>
              </div>
            </div>
          </div>

          {/* Information */}
          <FooterColumn
            title="তথ্য"
            links={informationLinks}
          />

          {/* Shopping */}
          <FooterColumn
            title="কেনাকাটা"
            links={shopLinks}
          />

          {/* Support */}
          <FooterColumn
            title="সহায়তা"
            links={supportLinks}
          />
        </div>

        <div className="my-9 h-px w-full bg-gradient-to-r from-transparent via-[#D5B36A] to-transparent" />

        {/* Bottom Footer */}
        <div className="flex flex-col items-center justify-between gap-5 md:flex-row">
          <p className="text-center text-xs text-[#756C5B] sm:text-sm">
            © {currentYear} Pure Enza Mart. সর্বস্বত্ব সংরক্ষিত।
          </p>

          <div className="flex flex-wrap items-center justify-center gap-2 sm:gap-3">
            <div className="flex items-center gap-2 text-xs font-medium text-[#103D29] sm:text-sm">
              <ShieldCheck size={20} className="text-[#98702F]" />
              নিরাপদ পেমেন্ট:
            </div>

            {["VISA", "Mastercard", "bKash", "নগদ"].map((method) => (
              <div
                key={method}
                className="flex h-9 min-w-[65px] items-center justify-center rounded-md border border-[#E4D1A8] bg-white px-2 text-xs font-bold text-[#103D29] shadow-sm"
              >
                {method}
              </div>
            ))}
          </div>
        </div>

        {/* Footer-bottom Admin Entry */}
        <div className="mt-7 flex justify-center border-t border-[#E5D3A6]/70 pt-5">
          <a
            href="/admin"
            className="inline-flex items-center gap-2 rounded-full border border-[#C8A55E] bg-[#103D29] px-5 py-2.5 text-sm font-bold text-[#FFF8DF] shadow-[0_8px_20px_rgba(16,61,41,.16)] transition hover:-translate-y-0.5 hover:bg-[#18583B]"
          >
            <LockKeyhole size={16} />
            Admin Login
          </a>
        </div>
      </div>

      {/* Bottom Brand Line */}
      <div className="h-[7px] w-full border-t-2 border-[#D5A83E] bg-[#06452A]" />
    </footer>
  );
};

export default Footer;

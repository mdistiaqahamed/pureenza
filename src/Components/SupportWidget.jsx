import { useState } from "react";
import { MessageCircle, X, PhoneCall, Send, CheckCircle2, HelpCircle } from "lucide-react";

export default function SupportWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [smsData, setSmsData] = useState({ phone: "", message: "" });
  const [sent, setSent] = useState(false);

  const handleSendSms = (e) => {
    e.preventDefault();
    if (!smsData.phone || !smsData.message) return;
    window.open(
            `https://wa.me/8801711773290?text=${encodeURIComponent(`${smsData.message}\nমোবাইল: ${smsData.phone}`)}`,
      "noopener,noreferrer"
    );
    setSent(true);
    setSmsData({ phone: "", message: "" });
    setTimeout(() => setSent(false), 3500);
  };

  return (
    <div className="fixed bottom-24 right-4 sm:right-6 z-[105]">
      {/* Support Popup Box */}
      {isOpen && (
        <div className="mb-4 w-80 sm:w-96 bg-[#fff8ea] rounded-3xl shadow-2xl border border-[#e3c783] overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200">
          {/* Header */}
          <div className="bg-gradient-to-r from-[#103d29] to-[#18583b] p-5 text-white flex items-center justify-between border-b border-[#c9a04e]/40">
            <div className="flex items-center gap-2.5">
              <div className="p-2 bg-white/15 rounded-xl">
                <HelpCircle className="w-5 h-5" />
              </div>
              <div>
                <h4 className="font-bold text-sm">PURE Enza কাস্টমার সাপোর্ট</h4>
                <p className="text-[11px] text-emerald-100">যেকোনো সমস্যায় আমরা আছি আপনার পাশে</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1.5 hover:bg-white/10 rounded-full transition"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="p-5 space-y-4">
            {/* Quick Call & WhatsApp Buttons */}
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href="https://wa.me/8801711773290"
                target="_blank"
                rel="noreferrer"
                className="flex items-center justify-center gap-1.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-800 font-bold text-xs py-2.5 rounded-xl border border-emerald-200/60 transition"
              >
                <MessageCircle className="w-4 h-4 text-emerald-600" />
                <span>WhatsApp চ্যাট</span>
              </a>

              <a
                href="tel:+8801711773290"
                className="flex items-center justify-center gap-1.5 bg-amber-50 hover:bg-amber-100 text-amber-900 font-bold text-xs py-2.5 rounded-xl border border-amber-200/60 transition"
              >
                <PhoneCall className="w-4 h-4 text-amber-600" />
                <span>সরাসরি কল করুন</span>
              </a>
            </div>

            <div className="rounded-xl border border-[#e9d8b5] bg-[#fffdf7] px-3 py-2.5 space-y-1.5">
              <p className="text-[11px] font-bold text-[#103d29]">
                বসুন্ধরা, ঢাকা, বাংলাদেশ
              </p>
              <a
                href="mailto:info.pureenza@gmail.com"
                className="block break-all text-[11px] font-semibold text-[#8a6420] hover:text-[#103d29]"
              >
                info.pureenza@gmail.com
              </a>
              <p className="text-[10px] font-medium text-[#8a795c]">
                WhatsApp ও কল: +880 1711-773290
              </p>
            </div>

            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-[#eadbb6]"></div>
              <span className="flex-shrink mx-2 text-[11px] text-[#a08a62]">অথবা সরাসরি মেসেজ দিন</span>
              <div className="flex-grow border-t border-[#eadbb6]"></div>
            </div>

            {/* Direct SMS / Message Form */}
            {sent ? (
              <div className="p-4 bg-emerald-50 rounded-2xl text-center space-y-1.5">
                <CheckCircle2 className="w-7 h-7 text-emerald-600 mx-auto" />
                <p className="text-xs font-bold text-emerald-900">WhatsApp খোলা হচ্ছে</p>
                <p className="text-[11px] text-emerald-700">মেসেজটি পাঠাতে WhatsApp-এ Send চাপুন।</p>
              </div>
            ) : (
              <form onSubmit={handleSendSms} className="space-y-3">
                <input
                  type="tel"
                  required
                  placeholder="আপনার মোবাইল নম্বর *"
                  value={smsData.phone}
                  onChange={(e) => setSmsData({ ...smsData, phone: e.target.value })}
                  className="w-full bg-[#fffdf7] border border-[#e3c783] rounded-xl px-3.5 py-2.5 text-xs text-[#173d2b] focus:outline-none focus:border-[#b58b3b]"
                />
                <textarea
                  required
                  rows="2"
                  placeholder="আপনার সমস্যা বা প্রশ্নটি বিস্তারিত লিখুন *"
                  value={smsData.message}
                  onChange={(e) => setSmsData({ ...smsData, message: e.target.value })}
                  className="w-full bg-[#fffdf7] border border-[#e3c783] rounded-xl px-3.5 py-2.5 text-xs text-[#173d2b] focus:outline-none focus:border-[#b58b3b]"
                />
                <button
                  type="submit"
                  className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-bold text-xs py-3 rounded-xl flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>মেসেজ পাঠান</span>
                </button>
              </form>
            )}
          </div>
        </div>
      )}

      {/* Floating Toggle Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="ml-auto flex items-center gap-2 bg-[#103d29] hover:bg-[#18583b] text-[#ffe9ad] font-bold px-4 py-3.5 rounded-full border border-[#c9a04e] shadow-xl shadow-emerald-900/25 transition-transform hover:scale-105 cursor-pointer"
      >
        <MessageCircle className="w-5 h-5" />
        <span className="text-xs sm:text-sm">সাহায্য দরকার?</span>
      </button>
    </div>
  );
}

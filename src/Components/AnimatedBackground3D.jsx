export default function AnimatedBackground3D() {
  return (
    <div className="fixed inset-0 w-full h-full z-0 overflow-hidden">
      {/* 3D Background Animation */}
      <iframe
        src="https://my.spline.design/organicsmallc4dcopy-5d5b6916f059c06709e5d457217530b5/"
        frameBorder="0"
        width="100%"
        height="100%"
        className="absolute inset-0 w-full h-full scale-[1.02]" // সামান্য স্কেল করে এজ (edge) হাইড করা হয়েছে
        title="3D Organic Background"
      />

      {/* Overlay Gradient (কন্টেন্ট স্পষ্টভাবে পড়ার জন্য) */}
      <div className="absolute inset-0 bg-[#FDFBF7]/70 backdrop-blur-[1px] pointer-events-none"></div>
    </div>
  );
}

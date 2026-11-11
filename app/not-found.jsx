
import Link from "next/link";

export default function NotFound() {
  return (
    <section className="min-h-screen flex items-center justify-center bg-[#080D0B] px-5">
      <div className="text-center max-w-2xl">

        {/* 404 Number */}
        <h1 className="text-[120px] md:text-[200px] font-black leading-none tracking-tighter text-transparent bg-clip-text bg-gradient-to-b from-[#00E187] to-[#007F4B]">
          404
        </h1>

        {/* Title */}
        <h2 className="text-2xl md:text-4xl font-bold text-white mt-4">
          Oops! Page Not Found
        </h2>

        {/* Description */}
        <p className="text-gray-400 text-sm md:text-base mt-4 leading-relaxed">
          The page you're looking for doesn't exist or may have been moved.
          Let's get you back on track.
        </p>

        {/* Home Button */}
        <Link
          href="/"
          className="inline-flex items-center gap-2 mt-8 px-8 py-3 rounded-full bg-[#00E187] text-black font-bold hover:bg-[#00c975] hover:scale-105 transition-all duration-300 shadow-[0_0_25px_rgba(0,225,135,0.25)]"
        >
          ← Back to Home
        </Link>

        <p className="text-gray-600 text-xs mt-12 tracking-widest uppercase">
          Error Code: 404
        </p>

      </div>
    </section>
  );
}

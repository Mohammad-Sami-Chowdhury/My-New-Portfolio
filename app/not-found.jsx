import Link from "next/link";

export default function NotFound() {
  return (
    <section className="min-h-screen flex items-center justify-center bg-[#080D0B] px-5">
      <div className="text-center max-w-2xl">
        {/* 404 Number */}
        <h1
          className="text-[120px] md:text-[200px] font-black leading-none tracking-tighter text-transparent bg-clip-text"
          style={{
            backgroundImage:
              "linear-gradient(to bottom, var(--accent), color-mix(in srgb, var(--accent) 55%, #007F4B))",
          }}
        >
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
          className="inline-flex items-center gap-2 mt-8 px-8 py-3 rounded-full text-black font-bold hover:brightness-90 hover:scale-105 transition-all duration-300"
          style={{
            backgroundColor: "var(--accent)",
            boxShadow:
              "0 0 25px color-mix(in srgb, var(--accent) 25%, transparent)",
          }}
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

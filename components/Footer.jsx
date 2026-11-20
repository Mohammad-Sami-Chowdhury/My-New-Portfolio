
"use client";

import { useEffect, useState } from "react";

export default function Footer() {
  const [year, setYear] = useState(null);

  useEffect(() => {
    setYear(new Date().getFullYear());
  }, []);

  return (
    <footer className="w-full" style={{ backgroundColor: "var(--page-bg)" }}>
      <div className="max-w-7xl mx-auto px-6 py-6">
        <p className="text-center text-sm text-gray-500 dark:text-gray-400">
          © {year ?? ""} Mohammad Sami. All rights reserved.
        </p>
      </div>
    </footer>
  );
}

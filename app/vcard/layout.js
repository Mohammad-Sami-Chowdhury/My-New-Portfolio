"use client";

import { useEffect } from "react";
import PageTransition from "@/components/PageTransition";

export default function VcardLayout({ children }) {
  useEffect(() => {
    const header = document.querySelector("header");
    const navbar = document.querySelector("nav");

    if (header) header.style.display = "none";
    if (navbar) navbar.style.display = "none";

    document.body.style.margin = "0";
    document.body.style.padding = "0";

    return () => {
      if (header) header.style.display = "block";
      if (navbar) navbar.style.display = "block";

      document.body.style.margin = "";
      document.body.style.padding = "";
    };
  }, []);

  return <PageTransition>{children}</PageTransition>;
}

"use client";

import { usePathname } from "next/navigation";
import Footer from "@/components/Footer";

export default function ConditionalFooter() {
  const pathname = usePathname();
  const isVcardPage = pathname === "/vcard" || pathname === "/vcard/";

  if (isVcardPage) return null;

  return <Footer />;
}


"use client";

import Link from "next/link";
import { Button } from "./ui/button";
import Nav from "./Nav";
import MobileNav from "./MobileNav";

const Header = () => {
  return (
    <header className="py-8 xl:py-4 text-white border-[#19302C] border-b-[1px]">
      <div className="container mx-auto flex justify-between items-center">

        {/* Logo */}
        <Link href="/">
          <h1 className="lg:text-4xl text-2xl font-semibold">
            Sami Dev
            <span className="text-accent">.</span>
          </h1>
        </Link>

        {/* Desktop Navigation */}
        <div className="hidden xl:flex items-center gap-8">
          <Nav />

          <Link href="/ai">
            <Button>
              SamiAI
            </Button>
          </Link>
        </div>

        {/* Mobile Navigation */}
        <div className="xl:hidden flex items-center gap-3">

          {/* SamiAI Button */}
          <Link href="/ai">
            <Button>
              SamiAI
            </Button>
          </Link>

          {/* Mobile Menu */}
          <MobileNav />

        </div>

      </div>
    </header>
  );
};

export default Header;

"use client"
import Link from "next/link";
import { Button } from "./ui/button";
import Nav from "./Nav";
import MobileNav from "./MobileNav";

const Header = () => {
  return (
    <header className="py-8 xl:py-4 text-white border-[#19302C] border-b-[1px]">
      <div className="container mx-auto flex justify-between items-center">
        {/* logo*/}
        <Link href={"/"}>
          <h1 className="text-4xl font-semibold">
            Sami Dev
            <span className="text-accent">.</span>
          </h1>
        </Link>

        {/* desktop nav and hireme button*/}
        <div className="hidden xl:flex items-center gap-8">
          <Nav />
          <Link href="/contact">
            <Button>Hire me</Button>
          </Link>
          <Button
            onClick={() => {
              window.location.href = "/vcard";
            }}
          >
            VCard
          </Button>
        </div>

        {/*mobile nav*/}
        <div className="xl:hidden">
          <MobileNav />
        </div>
      </div>
    </header>
  );
};

export default Header;

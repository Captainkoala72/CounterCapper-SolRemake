"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Logo } from "@/components/logo";
import { ArrowRight } from "@/components/icons";

export function Nav() {
  const pathname = usePathname();

  return (
    <header className="site-nav">
      <div className="nav-inner">
        <Logo />
        <nav className="nav-links" aria-label="Main navigation">
          <Link className={pathname === "/chat" ? "active" : ""} href="/chat">
            AI Chat
          </Link>
          <Link href="/#how-it-works">How it works</Link>
          <Link href="/#faq">FAQ</Link>
        </nav>
        <Link className="button button-primary nav-cta" href="/chat">
          Ask for a pick <ArrowRight size={16} />
        </Link>
      </div>
    </header>
  );
}

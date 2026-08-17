import Link from "next/link";
import { Logo } from "@/components/logo";

export function Footer() {
  return (
    <footer className="site-footer">
      <div className="footer-inner">
        <div>
          <Logo />
          <p>Independent CS2 betting research, powered by AI.</p>
        </div>
        <div className="footer-links">
          <Link href="/chat">AI Chat</Link>
          <Link href="/terms">Terms</Link>
          <Link href="/privacy">Privacy</Link>
          <a
            href="https://www.ncpgambling.org/responsible-gambling/"
            target="_blank"
            rel="noreferrer"
          >
            Bet responsibly
          </a>
        </div>
      </div>
      <div className="footer-bottom">
        <p>For entertainment purposes only. 21+. Never bet more than you can afford to lose.</p>
        <p>© {new Date().getFullYear()} CounterCapper</p>
      </div>
    </footer>
  );
}

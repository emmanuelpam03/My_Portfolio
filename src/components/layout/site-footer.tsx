import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="lagoon-footer">
      <div className="lagoon-footer-inner">
        <p className="lagoon-footer-prompt">Have something in mind?</p>
        <Link href="/about#contact" className="lagoon-footer-cta">
          Let&apos;s talk
          <ArrowUpRight aria-hidden="true" />
        </Link>
        <div className="lagoon-footer-bottom">
          <nav aria-label="Footer navigation">
            <Link href="/projects">Projects</Link>
            <Link href="/experiences">Experiences</Link>
            <Link href="/photos">Photos</Link>
            <Link href="/about">About</Link>
            <a href="https://github.com/emmanuelpam03" target="_blank" rel="noreferrer">
              GitHub
            </a>
          </nav>
          <p>© 2026 Emmanuel Pam</p>
        </div>
      </div>
    </footer>
  );
}

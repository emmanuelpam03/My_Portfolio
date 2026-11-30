import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-32 overflow-hidden border-t border-border">
      <div className="container-site pt-12 pb-8">
        <p className="mb-5 text-[12px] font-medium uppercase tracking-[0.16em] text-secondary">Have something in mind?</p>
        <Link href="/about#contact" className="group display-tight display flex items-end gap-3 text-[clamp(3.75rem,10vw,9rem)] font-semibold text-primary">
          Let&apos;s talk
          <ArrowUpRight className="mb-[0.12em] size-[0.24em] shrink-0 text-accent transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1" />
        </Link>
        <div className="mt-16 flex flex-col gap-8 border-t border-border pt-6 md:flex-row md:items-center md:justify-between">
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-secondary" aria-label="Footer navigation">
            <Link href="/projects" className="hover:text-primary">Projects</Link>
            <Link href="/experiences" className="hover:text-primary">Experiences</Link>
            <Link href="/photos" className="hover:text-primary">Photos</Link>
            <Link href="/about" className="hover:text-primary">About</Link>
            <a href="https://github.com/emmanuelpam03" target="_blank" rel="noreferrer" className="hover:text-primary">
              GitHub
            </a>
          </nav>
          <p className="text-[13px] text-muted">© 2026 Emmanuel Pam</p>
        </div>
      </div>
    </footer>
  );
}

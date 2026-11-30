import Link from "next/link";
import { ArrowUpRight } from "lucide-react";

export function SiteFooter() {
  return (
    <footer className="mt-24 border-t border-border">
      <div className="container-site py-12">
        <div className="grid gap-10 md:grid-cols-[1fr_auto] md:items-end">
          <div>
            <p className="text-sm font-medium text-primary">Have something in mind?</p>
            <a
              href="mailto:"
              className="mt-2 inline-flex items-center gap-1.5 text-xl font-semibold text-primary hover:text-accent"
            >
              Get in touch <ArrowUpRight size={18} />
            </a>
          </div>
          <nav className="flex flex-wrap gap-x-6 gap-y-3 text-sm text-secondary" aria-label="Footer navigation">
            <Link href="/projects" className="hover:text-primary">Projects</Link>
            <Link href="/experiences" className="hover:text-primary">Experiences</Link>
            <Link href="/photos" className="hover:text-primary">Photos</Link>
            <Link href="/about" className="hover:text-primary">About</Link>
            <a href="https://github.com/emmanuelpam03" target="_blank" rel="noreferrer" className="hover:text-primary">
              GitHub
            </a>
          </nav>
        </div>
        <div className="mt-12 border-t border-border pt-6 text-[13px] text-muted">
          © 2026 Emmanuel Pam
        </div>
      </div>
    </footer>
  );
}

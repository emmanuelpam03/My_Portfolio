"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useState } from "react";
import gsap from "gsap";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { cn } from "@/lib/utils";

const links = [
  { href: "/", label: "Home" },
  { href: "/projects", label: "Projects" },
  { href: "/experiences", label: "Experiences" },
  { href: "/photos", label: "Photos" },
  { href: "/about", label: "About" },
];

export function SiteHeader() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const frame = window.requestAnimationFrame(() => {
      gsap.fromTo(
        "#mobile-navigation [data-mobile-link]",
        { y: 24, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.45, stagger: 0.06, ease: "power3.out" },
      );
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  return (
    <header className="sticky top-0 z-40 h-[76px] border-b border-border/70 bg-[color-mix(in_srgb,var(--background)_92%,transparent)] backdrop-blur-[12px] max-md:h-16">
      <div className="container-site flex h-full items-center justify-between">
        <Link href="/" className="display text-[17px] font-bold tracking-[-0.04em] text-primary">
          E/P<span className="text-accent">.</span>
        </Link>

        <nav className="hidden items-center gap-6 md:flex" aria-label="Primary navigation">
          {links.map((link) => {
            const active =
              link.href === "/"
                ? pathname === "/"
                : pathname.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                onClick={() => setOpen(false)}
                className={cn(
                  "relative py-2 text-[13px] font-medium",
                  active ? "text-primary" : "text-secondary hover:text-primary",
                )}
              >
                {link.label}
                {active && (
                  <span className="absolute inset-x-0 -bottom-[21px] h-[2px] origin-left bg-accent" />
                )}
              </Link>
            );
          })}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
            className="hidden h-9 items-center gap-2 rounded-full border border-border px-3 text-[12px] text-secondary hover:border-[var(--strong-border)] hover:text-primary md:flex"
            aria-label="Open search"
          >
            <Search size={15} />
            <span>Search</span>
            <kbd className="font-mono text-[11px]">⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
            className="grid size-9 place-items-center rounded-lg border border-border text-secondary md:hidden"
            aria-label="Open search"
          >
            <Search size={16} />
          </button>
          <ThemeToggle />
          <button
            type="button"
            className="grid size-9 place-items-center rounded-lg border border-border text-secondary md:hidden"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="mobile-navigation"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      {open && (
        <div
          id="mobile-navigation"
          className="absolute inset-x-0 top-16 h-[calc(100vh-64px)] border-t border-border bg-background px-5 py-8 md:hidden"
        >
          <nav className="flex flex-col" aria-label="Mobile navigation">
            {links.map((link) => (
              <Link
                key={link.href}
                href={link.href}
                data-mobile-link
                onClick={() => setOpen(false)}
                className="display border-b border-border py-4 text-[clamp(2rem,12vw,4rem)] font-semibold tracking-[-0.06em] text-primary"
              >
                {link.label}
              </Link>
            ))}
          </nav>
        </div>
      )}
    </header>
  );
}

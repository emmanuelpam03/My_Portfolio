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
      if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
      gsap.fromTo(
        "#lagoon-mobile-navigation [data-mobile-link]",
        { y: 14, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.38, stagger: 0.05, ease: "power3.out" },
      );
    });
    return () => window.cancelAnimationFrame(frame);
  }, [open]);

  return (
    <header className="lagoon-header">
      <div className="lagoon-header-inner">
        <Link href="/" className="lagoon-brand" onClick={() => setOpen(false)}>
          Emmanuel<span>.</span>
        </Link>

        <nav className="lagoon-nav" aria-label="Primary navigation">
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
                aria-current={active ? "page" : undefined}
                className={cn("lagoon-nav-link", active && "is-active")}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>

        <div className="lagoon-header-actions">
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
            className="lagoon-control lagoon-search"
            aria-label="Open search"
          >
            <Search size={15} />
            <span>Search</span><kbd>⌘K</kbd>
          </button>
          <button
            type="button"
            onClick={() => window.dispatchEvent(new CustomEvent("open-command-menu"))}
            className="lagoon-control lagoon-search-icon"
            aria-label="Open search"
          >
            <Search size={16} />
          </button>
          <ThemeToggle />
          <button
            type="button"
            className="lagoon-control lagoon-menu-toggle"
            onClick={() => setOpen((value) => !value)}
            aria-expanded={open}
            aria-controls="lagoon-mobile-navigation"
            aria-label={open ? "Close menu" : "Open menu"}
          >
            {open ? <X size={18} /> : <Menu size={18} />}
          </button>
        </div>
      </div>

      <div id="lagoon-mobile-navigation" className="lagoon-mobile-navigation" hidden={!open}>
        <nav aria-label="Mobile navigation">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              data-mobile-link
              onClick={() => setOpen(false)}
              aria-current={(link.href === "/" ? pathname === "/" : pathname.startsWith(link.href)) ? "page" : undefined}
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </header>
  );
}

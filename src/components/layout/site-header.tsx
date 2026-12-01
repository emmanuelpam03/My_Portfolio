"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Search, X } from "lucide-react";
import { useEffect, useRef, useState, useSyncExternalStore } from "react";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const links = [
  { href: "/", label: "Home" },
  { href: "/#projects", label: "Projects" },
  { href: "/#experiences", label: "Experiences" },
  { href: "/photos", label: "Photos" },
  { href: "/#about", label: "About" },
];

function subscribeToHash(onChange: () => void) {
  window.addEventListener("hashchange", onChange);
  return () => window.removeEventListener("hashchange", onChange);
}

export function SiteHeader() {
  const pathname = usePathname();
  const hash = useSyncExternalStore(subscribeToHash, () => window.location.hash, () => "");
  const [open, setOpen] = useState(false);
  const header = useRef<HTMLElement>(null);
  const menuButton = useRef<HTMLButtonElement>(null);
  const mobileNav = useRef<HTMLElement>(null);

  useEffect(() => {
    if (!open) return;
    mobileNav.current?.querySelector("a")?.focus();
    function closeOnEscape(event: KeyboardEvent) {
      if (event.key !== "Escape") return;
      setOpen(false);
      menuButton.current?.focus();
    }
    function closeOnOutsideClick(event: PointerEvent) {
      if (event.target instanceof Node && !header.current?.contains(event.target)) setOpen(false);
    }
    window.addEventListener("keydown", closeOnEscape);
    window.addEventListener("pointerdown", closeOnOutsideClick);
    return () => {
      window.removeEventListener("keydown", closeOnEscape);
      window.removeEventListener("pointerdown", closeOnOutsideClick);
    };
  }, [open]);

  function navigationLinks(mobile = false) {
    return links.filter(({ href }) => href !== "/" || mobile).map(({ href, label }) => {
      const section = href.split("#")[1];
      const close = () => setOpen(false);
      if (section && pathname === "/") {
        return <a key={href} href={`#${section}`} aria-current={hash === `#${section}` ? "location" : undefined} onClick={close}>{label}</a>;
      }
      const route = section ? `/${section}` : href;
      const active = route === "/" ? pathname === "/" && (!hash || hash === "#top") : pathname === route || pathname.startsWith(route + "/");
      return <Link key={href} href={href} aria-current={active ? "page" : undefined} onClick={close}>{label}</Link>;
    });
  }

  return (
    <header ref={header} className="editorial-header">
      <div className="editorial-header-inner">
        <Link href="/" className="editorial-brand" aria-label="Emmanuel Pam, home"
          aria-current={pathname === "/" && (!hash || hash === "#top") ? "page" : undefined}
          onClick={() => setOpen(false)}>
          <span className="editorial-brand-mark" aria-hidden="true">EP</span>
          <span className="editorial-brand-name">Emmanuel Pam</span>
        </Link>
        <nav className="editorial-nav" aria-label="Primary navigation">{navigationLinks()}</nav>
        <div className="editorial-header-actions">
          <button type="button" className="editorial-icon-button" aria-label="Open search" title="Search"
            onClick={() => {
              setOpen(false);
              window.dispatchEvent(new CustomEvent("open-command-menu"));
            }}>
            <Search size={17} aria-hidden="true" />
          </button>
          <ThemeToggle />
          <button ref={menuButton} type="button" className="editorial-icon-button editorial-menu-button"
            aria-label={open ? "Close menu" : "Open menu"} aria-expanded={open} aria-controls="mobile-navigation"
            onClick={() => setOpen((value) => !value)}>
            {open ? <X size={20} aria-hidden="true" /> : <Menu size={20} aria-hidden="true" />}
          </button>
        </div>
      </div>
      <nav ref={mobileNav} id="mobile-navigation" aria-label="Mobile navigation" className="editorial-mobile-nav" hidden={!open}>
        {navigationLinks(true)}
      </nav>
    </header>
  );
}

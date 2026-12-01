"use client";

import * as React from "react";
import { Command } from "cmdk";
import { useRouter } from "next/navigation";
import { useTheme } from "next-themes";
import { ArrowRight, Moon, Sun, Monitor, Mail, FolderKanban, CalendarDays, ImageIcon, UserRound, ExternalLink } from "lucide-react";

const pages = [
  { title: "Home", subtitle: "Go to the homepage", href: "/", icon: ArrowRight },
  { title: "Projects", subtitle: "Browse software projects", href: "/#projects", icon: FolderKanban },
  { title: "Experiences", subtitle: "Read my developer journey", href: "/#experiences", icon: CalendarDays },
  { title: "Photography", subtitle: "View my photos", href: "/photos", icon: ImageIcon },
  { title: "About", subtitle: "Learn about me", href: "/#about", icon: UserRound },
];

export function CommandMenu({
  projectItems = [],
  experienceItems = [],
}: {
  projectItems?: { title: string; subtitle: string; href: string }[];
  experienceItems?: { title: string; subtitle: string; href: string }[];
}) {
  const [open, setOpen] = React.useState(false);
  const [search, setSearch] = React.useState("");
  const router = useRouter();
  const { setTheme } = useTheme();
  const projects = projectItems.length > 0 ? projectItems : [
    { title: "Linky", subtitle: "Real-time messaging application", href: "/projects/linky" },
    { title: "Forge", subtitle: "AI agent application", href: "/projects/forge" },
    { title: "Clothing E-Commerce Platform", subtitle: "Full-stack online store", href: "/projects/clothing-e-commerce-platform" },
  ];

  React.useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setOpen((value) => !value);
      }
      if (event.key === "Escape") setOpen(false);
    };
    const openMenu = () => setOpen(true);
    window.addEventListener("keydown", onKeyDown);
    window.addEventListener("open-command-menu", openMenu);
    return () => {
      window.removeEventListener("keydown", onKeyDown);
      window.removeEventListener("open-command-menu", openMenu);
    };
  }, []);

  const run = (action: () => void) => {
    setOpen(false);
    setSearch("");
    action();
  };

  function goToPage(href: string) {
    if (window.location.pathname === "/" && href.startsWith("/#")) {
      window.location.assign(href.slice(1));
    } else {
      router.push(href);
    }
  }

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-[100] flex items-start justify-center bg-black/25 px-4 pt-[14vh]"
      role="dialog"
      aria-modal="true"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget) setOpen(false);
      }}
    >
      <Command
        label="Command menu"
        className="w-full max-w-[560px] overflow-hidden rounded-[14px] border border-border bg-surface p-3 shadow-[0_12px_40px_rgba(0,0,0,0.08)]"
        shouldFilter
      >
        <Command.Input
          value={search}
          onValueChange={setSearch}
          placeholder="Search pages, projects, and actions..."
          className="h-12 w-full border-0 bg-transparent px-2 text-[16px] text-primary outline-none placeholder:text-muted"
          autoFocus
        />
        <Command.List className="max-h-[420px] overflow-y-auto pt-2">
          <Command.Empty className="px-3 py-10 text-center text-sm text-secondary">
            No results found.
          </Command.Empty>
          <Command.Group heading="Pages" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted">
            {pages.map((item) => (
              <Command.Item
                key={item.href}
                value={`${item.title} ${item.subtitle}`}
                onSelect={() => run(() => goToPage(item.href))}
                className="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-secondary data-[selected=true]:bg-[var(--surface-secondary)] data-[selected=true]:text-primary"
              >
                <item.icon size={16} />
                <span className="text-primary">{item.title}</span>
                <span className="ml-auto text-[12px] text-muted">{item.subtitle}</span>
              </Command.Item>
            ))}
          </Command.Group>
          <Command.Group heading="Projects" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted">
            {projects.map((item) => (
              <Command.Item
                key={item.href}
                value={`${item.title} ${item.subtitle}`}
                onSelect={() => run(() => router.push(item.href))}
                className="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm data-[selected=true]:bg-[var(--surface-secondary)]"
              >
                <FolderKanban size={16} className="text-secondary" />
                <span className="text-primary">{item.title}</span>
                <span className="ml-auto text-[12px] text-muted">{item.subtitle}</span>
              </Command.Item>
            ))}
          </Command.Group>
          {experienceItems.length > 0 && (
            <Command.Group heading="Experiences" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted">
              {experienceItems.map((item) => (
                <Command.Item
                  key={item.href}
                  value={`${item.title} ${item.subtitle}`}
                  onSelect={() => run(() => router.push(item.href))}
                  className="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm data-[selected=true]:bg-[var(--surface-secondary)]"
                >
                  <CalendarDays size={16} className="text-secondary" />
                  <span className="text-primary">{item.title}</span>
                </Command.Item>
              ))}
            </Command.Group>
          )}
          <Command.Group heading="Actions" className="[&_[cmdk-group-heading]]:px-2 [&_[cmdk-group-heading]]:pb-1 [&_[cmdk-group-heading]]:pt-2 [&_[cmdk-group-heading]]:text-[11px] [&_[cmdk-group-heading]]:font-medium [&_[cmdk-group-heading]]:uppercase [&_[cmdk-group-heading]]:tracking-[0.08em] [&_[cmdk-group-heading]]:text-muted">
            <Command.Item onSelect={() => run(() => setTheme("light"))} className="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-primary data-[selected=true]:bg-[var(--surface-secondary)]">
              <Sun size={16} /> Switch to light theme
            </Command.Item>
            <Command.Item onSelect={() => run(() => setTheme("dark"))} className="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-primary data-[selected=true]:bg-[var(--surface-secondary)]">
              <Moon size={16} /> Switch to dark theme
            </Command.Item>
            <Command.Item onSelect={() => run(() => setTheme("system"))} className="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-primary data-[selected=true]:bg-[var(--surface-secondary)]">
              <Monitor size={16} /> Use system theme
            </Command.Item>
            <Command.Item
              onSelect={() => run(() => window.open("https://github.com/emmanuelpam03", "_blank", "noopener,noreferrer"))}
              className="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-primary data-[selected=true]:bg-[var(--surface-secondary)]"
            >
              <ExternalLink size={16} /> Open GitHub
            </Command.Item>
            <Command.Item
              onSelect={() => run(() => window.location.assign("mailto:"))}
              className="flex h-[42px] cursor-pointer items-center gap-3 rounded-lg px-2 text-sm text-primary data-[selected=true]:bg-[var(--surface-secondary)]"
            >
              <Mail size={16} /> Send an email
            </Command.Item>
          </Command.Group>
        </Command.List>
      </Command>
    </div>
  );
}

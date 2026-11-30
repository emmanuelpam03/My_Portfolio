import type { CSSProperties } from "react";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Colour direction previews",
  robots: { index: false, follow: false },
};

const directions = [
  {
    name: "Direction A",
    title: "Midnight Blue & Soft Ivory",
    style: {
      "--preview-bg": "#101827",
      "--preview-surface": "#1B2638",
      "--preview-text": "#F5F1E9",
      "--preview-muted": "#B7C1D0",
      "--preview-accent": "#D6B6FF",
      "--preview-border": "#39465A",
    } as CSSProperties,
  },
  {
    name: "Direction B",
    title: "Warm Editorial & Cobalt",
    style: {
      "--preview-bg": "#F5F1E9",
      "--preview-surface": "#EAE4DB",
      "--preview-text": "#25221F",
      "--preview-muted": "#746E68",
      "--preview-accent": "#304FE0",
      "--preview-border": "#D9D2C8",
    } as CSSProperties,
  },
  {
    name: "Direction C",
    title: "Graphite & Burnt Orange",
    style: {
      "--preview-bg": "#191919",
      "--preview-surface": "#262424",
      "--preview-text": "#F0EBE3",
      "--preview-muted": "#B9B2AB",
      "--preview-accent": "#FF916B",
      "--preview-border": "#393535",
    } as CSSProperties,
  },
];

export default function ColourPreviewsPage() {
  return (
    <main className="container-site py-16">
      <header className="mb-12">
        <p className="font-mono text-[11px] uppercase tracking-[0.16em] text-secondary">Colour study / Homepage</p>
        <h1 className="display mt-4 text-[clamp(3.25rem,8vw,7rem)] font-semibold tracking-[-0.06em]">Three directions.</h1>
      </header>
      <div className="grid gap-8">
        {directions.map((direction) => (
          <section
            key={direction.name}
            style={direction.style}
            className="overflow-hidden rounded-[3px] border border-[var(--preview-border)]"
          >
            <div className="flex items-center justify-between border-b border-[var(--preview-border)] px-5 py-4" style={{ background: "var(--preview-surface)", color: "var(--preview-text)" }}>
              <div>
                <p className="font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--preview-muted)" }}>{direction.name}</p>
                <p className="mt-1 text-sm font-medium">{direction.title}</p>
              </div>
              {direction.name === "Direction A" && (
                <span className="rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-[0.08em]" style={{ background: "var(--preview-accent)", color: "#101827" }}>
                  Preferred
                </span>
              )}
            </div>
            <div className="grid min-h-[520px] items-end gap-8 p-6 md:grid-cols-[1.35fr_.65fr] md:p-10" style={{ background: "var(--preview-bg)", color: "var(--preview-text)" }}>
              <div>
                <p className="mb-6 font-mono text-[10px] uppercase tracking-[0.14em]" style={{ color: "var(--preview-muted)" }}>Full-stack developer · Mauritius</p>
                <h2 className="display text-[clamp(3.5rem,9vw,7.5rem)] font-semibold uppercase leading-[0.86] tracking-[-0.075em]">
                  I build
                  <span className="block" style={{ color: "var(--preview-accent)" }}>digital things.</span>
                </h2>
              </div>
              <div className="pb-3">
                <p className="max-w-[420px] text-[16px] leading-7" style={{ color: "var(--preview-muted)" }}>
                  Computer Science student and full-stack developer building practical web applications and learning how software works from end to end.
                </p>
                <button type="button" className="mt-7 h-12 rounded-full px-5 text-sm font-medium" style={{ background: "var(--preview-accent)", color: direction.name === "Direction A" ? "#101827" : "#fff" }}>
                  Explore work
                </button>
              </div>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

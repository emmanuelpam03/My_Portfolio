import type { CSSProperties } from "react";
import type { Metadata } from "next";
import { ArrowUpRight } from "lucide-react";
import { projects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Colour direction previews",
  robots: { index: false, follow: false },
};

const directions = [
  {
    name: "Direction A",
    title: "Midnight Blue & Soft Ivory",
    note: "Dark theme",
    style: {
      "--preview-bg": "#101827",
      "--preview-surface": "#1B2638",
      "--preview-surface-secondary": "#192235",
      "--preview-text": "#F5F1E9",
      "--preview-muted": "#B7C1D0",
      "--preview-accent": "#D6B6FF",
      "--preview-accent-foreground": "#101827",
      "--preview-border": "#39465A",
    } as CSSProperties,
  },
  {
    name: "Direction B",
    title: "Warm Editorial & Cobalt",
    note: "Light theme",
    style: {
      "--preview-bg": "#F5F1E9",
      "--preview-surface": "#FAF7F0",
      "--preview-surface-secondary": "#EAE4DB",
      "--preview-text": "#25221F",
      "--preview-muted": "#746E68",
      "--preview-accent": "#304FE0",
      "--preview-accent-foreground": "#FFFFFF",
      "--preview-border": "#D9D2C8",
    } as CSSProperties,
  },
  {
    name: "Direction C",
    title: "Graphite & Burnt Orange",
    note: "Alternative study",
    style: {
      "--preview-bg": "#191919",
      "--preview-surface": "#262424",
      "--preview-surface-secondary": "#211F1F",
      "--preview-text": "#F0EBE3",
      "--preview-muted": "#B9B2AB",
      "--preview-accent": "#FF916B",
      "--preview-accent-foreground": "#191919",
      "--preview-border": "#393535",
    } as CSSProperties,
  },
];

export default function ColourPreviewsPage() {
  return (
    <main className="container-site colour-study">
      <header className="colour-study-heading">
        <p className="eyebrow">Colour study <span>/</span> One composition</p>
        <h1>A consistent story, three atmospheres.</h1>
        <p>Structure and content stay the same so the colour direction can be judged in context.</p>
      </header>
      <div className="colour-study-list">
        {directions.map((direction) => (
          <section key={direction.name} className="palette-preview" style={direction.style}>
            <header className="palette-preview-heading">
              <div>
                <p>{direction.name}</p>
                <h2>{direction.title}</h2>
              </div>
              <span>{direction.note}</span>
            </header>
            <div className="palette-frame">
              <nav className="palette-nav" aria-label={`${direction.name} sample navigation`}>
                <span>E/P.</span>
                <div><span>Projects</span><span>Experiences</span><span>Photos</span></div>
              </nav>
              <div className="palette-hero">
                <div>
                  <p className="palette-eyebrow">Full-stack developer / Mauritius</p>
                  <h3>I&apos;m Emmanuel.<span>I build useful software.</span></h3>
                </div>
                <div className="palette-intro">
                  <p>Computer Science student and full-stack developer building practical software and documenting what I learn.</p>
                  <span className="palette-action">Explore my work <ArrowUpRight size={12} aria-hidden="true" /></span>
                </div>
              </div>
              <div className="palette-build">
                <header><span>01 / Build</span><span>Things I&apos;ve been making</span></header>
                <div>
                  {projects.map((project, index) => (
                    <p key={project.slug}><span>0{index + 1}</span>{project.name}<span>{project.categories[0]}</span></p>
                  ))}
                </div>
              </div>
              <div className="palette-personal">
                <section>
                  <p className="palette-eyebrow">02 / Learn</p>
                  <h4>Outside the code, the story keeps going.</h4>
                  <p>Conferences, workshops, and moments that shape how I think about building.</p>
                </section>
                <section>
                  <p className="palette-eyebrow">03 / Notice</p>
                  <div className="palette-note">
                    <p>A place for the things I notice away from a screen.</p>
                    <span>Photography / Journal</span>
                  </div>
                </section>
              </div>
              <footer className="palette-footer">
                <p>A good place to start</p>
                <span>Curious about what I&apos;m working on?</span>
                <button type="button">Get in touch <ArrowUpRight size={12} aria-hidden="true" /></button>
              </footer>
            </div>
          </section>
        ))}
      </div>
    </main>
  );
}

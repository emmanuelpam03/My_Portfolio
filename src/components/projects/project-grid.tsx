"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");
  const [active, setActive] = useState(0);
  const categories = ["All", "Full-Stack", "AI", "Frontend", "Backend", "E-Commerce", "Real-Time", "Other"];
  const visible = category === "All"
    ? projects
    : projects.filter((project) => project.categories.includes(category));

  return (
    <>
      <div className="mt-10 flex flex-wrap gap-2 border-y border-border py-5" aria-label="Project categories">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`rounded-full px-3 py-2 font-mono text-[11px] uppercase tracking-[0.08em] ${
              category === item
                ? "bg-accent text-[var(--accent-foreground)]"
                : "border border-border text-secondary hover:border-[var(--strong-border)] hover:text-primary"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="mt-10 grid gap-10 lg:grid-cols-[1fr_42%]">
          <div className="border-t border-border">
            {visible.map((project, index) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                onMouseEnter={() => setActive(index)}
                onFocus={() => setActive(index)}
                className="group grid gap-4 border-b border-border py-7 md:grid-cols-[56px_1fr]"
              >
                <p className="font-mono text-[11px] text-muted">0{index + 1}</p>
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="display text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[0.95] tracking-[-0.055em] transition-transform duration-300 group-hover:translate-x-2">
                      {project.name}
                    </h2>
                    <ArrowUpRight size={20} className="mt-1 shrink-0 text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" />
                  </div>
                  <p className="mt-4 max-w-[560px] text-sm leading-6 text-secondary">{project.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.slice(0, 5).map((technology) => (
                      <span key={technology} className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        {technology}
                      </span>
                    ))}
                  </div>
                </div>
              </Link>
            ))}
          </div>
          <div className="hidden lg:block">
            <div className="sticky top-24 aspect-[4/5] overflow-hidden rounded-[3px] border border-border bg-surface-secondary">
              {visible[active] && (
                <div className="flex h-full items-center p-8">
                  <div className="w-full rounded-[2px] border border-border bg-surface p-5 shadow-[0_24px_60px_rgba(0,0,0,0.12)]">
                    <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">{visible[active].categories.join(" · ")}</p>
                    <p className="display mt-5 text-[clamp(2.25rem,5vw,4.5rem)] font-semibold leading-[0.92] tracking-[-0.06em]">{visible[active].name}</p>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      ) : (
        <div className="mt-8 border-y border-border py-16 text-center text-sm text-secondary">No projects in this category yet.</div>
      )}
    </>
  );
}

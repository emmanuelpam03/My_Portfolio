"use client";

import { useState } from "react";
import type { Project } from "@/data/projects";

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");
  const categories = ["All", "Full-Stack", "AI", "Frontend", "Backend", "E-Commerce", "Real-Time", "Other"];
  const visible = category === "All"
    ? projects
    : projects.filter((project) => project.categories.includes(category));

  return (
    <>
      <div className="mt-10 flex flex-wrap gap-2 border-b border-border pb-6" aria-label="Project categories">
        {categories.map((item) => (
          <button
            key={item}
            type="button"
            onClick={() => setCategory(item)}
            aria-pressed={category === item}
            className={`rounded-md px-3 py-2 text-[13px] ${
              category === item
                ? "bg-accent text-[var(--accent-foreground)]"
                : "border border-border text-secondary hover:text-primary"
            }`}
          >
            {item}
          </button>
        ))}
      </div>

      {visible.length > 0 ? (
        <div className="mt-8 grid gap-x-8 gap-y-12 md:grid-cols-2">
          {visible.map((project) => (
            <article key={project.slug}>
              <a href={`/projects/${project.slug}`} className="group block">
                <div className="aspect-[16/10] overflow-hidden rounded-[10px] border border-border bg-surface-secondary">
                  <div className="flex h-full items-center justify-center">
                    <div className="w-[62%] rounded-lg border border-border bg-surface p-4 shadow-[0_8px_24px_rgba(0,0,0,0.04)] transition-transform duration-200 group-hover:scale-[1.025]">
                      <div className="mb-4 h-1.5 w-12 rounded-full bg-accent/50" />
                      <div className="space-y-2">
                        <div className="h-2 rounded-full bg-border" />
                        <div className="h-2 w-4/5 rounded-full bg-border" />
                        <div className="h-2 w-2/3 rounded-full bg-border" />
                      </div>
                    </div>
                  </div>
                </div>
                <div className="mt-5">
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="text-[21px] font-semibold tracking-[-0.02em]">{project.name}</h2>
                    <span className="mt-1 text-[12px] text-muted">{project.status}</span>
                  </div>
                  <p className="mt-2 max-w-[560px] text-sm leading-6 text-secondary">{project.description}</p>
                  <div className="mt-4 flex flex-wrap gap-2">
                    {project.technologies.slice(0, 5).map((technology) => (
                      <span key={technology} className="rounded-md border border-border bg-surface px-2.5 py-1 text-[12px] text-secondary">
                        {technology}
                      </span>
                    ))}
                  </div>
                </div>
              </a>
            </article>
          ))}
        </div>
      ) : (
        <div className="mt-8 rounded-[12px] border border-border bg-surface px-6 py-16 text-center">
          <p className="text-sm text-secondary">No projects in this category yet.</p>
        </div>
      )}
    </>
  );
}

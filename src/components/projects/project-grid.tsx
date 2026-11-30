"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");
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
        <div className="mt-10 border-t border-border">
            {visible.map((project, index) => (
              <Link
                key={project.slug}
                href={`/projects/${project.slug}`}
                className="group grid gap-4 border-b border-border py-7 md:grid-cols-[56px_1fr_28px]"
              >
                <p className="font-mono text-[11px] text-muted">0{index + 1}</p>
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <h2 className="display text-[clamp(2rem,4vw,3.75rem)] font-semibold leading-[0.95] tracking-[-0.055em] transition-transform duration-300 group-hover:translate-x-2">
                      {project.name}
                    </h2>
                  </div>
                  <p className="mt-4 max-w-[560px] text-sm leading-6 text-secondary">{project.description}</p>
                  <div className="mt-5 flex flex-wrap gap-2">
                    {project.technologies.slice(0, 5).map((technology) => (
                      <span key={technology} className="font-mono text-[10px] uppercase tracking-[0.08em] text-muted">
                        {technology}
                      </span>
                    ))}
                  </div>
                  {project.coverUrl && (
                    <div className="relative mt-7 aspect-[16/8] max-w-[760px] overflow-hidden border border-border bg-surface-secondary">
                      <Image
                        src={project.coverUrl}
                        alt={`${project.name} project`}
                        fill
                        sizes="(max-width: 760px) 100vw, 58vw"
                        className="object-cover transition-transform duration-500 group-hover:scale-[1.02]"
                      />
                    </div>
                  )}
                </div>
                <ArrowUpRight size={20} className="mt-1 justify-self-end text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" />
              </Link>
            ))}
        </div>
      ) : (
        <div className="mt-8 border-y border-border py-16 text-center text-sm text-secondary">No projects in this category yet.</div>
      )}
    </>
  );
}

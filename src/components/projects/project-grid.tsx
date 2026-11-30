"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";

export function ProjectGrid({ projects }: { projects: Project[] }) {
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(projects.flatMap((project) => project.categories))];
  const visible = category === "All"
    ? projects
    : projects.filter((project) => project.categories.includes(category));

  return (
    <>
      {categories.length > 2 && (
        <div className="lagoon-project-filters" aria-label="Filter projects by category">
          {categories.map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item}>
              {item}
            </button>
          ))}
        </div>
      )}

      {visible.length > 0 ? (
        <div className="lagoon-project-grid">
          {visible.slice(0, 2).map((project, index) => (
            <Link
              key={project.slug}
              href={`/projects/${project.slug}`}
              className={`lagoon-project-card lagoon-project-tone-${index}`}
            >
              <span className="lagoon-project-meta">
                0{index + 1} / {project.categories[0] ?? "Project"}
              </span>
              <span className="lagoon-project-meta lagoon-project-status">{project.status}</span>
              <span className="lagoon-project-name">{project.name}</span>
              <span className="lagoon-project-summary">{project.description || project.summary}</span>
              {project.coverUrl && (
                <span className="lagoon-project-cover">
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={project.coverUrl} alt={`${project.name} project`} loading="lazy" />
                </span>
              )}
              {project.technologies.length > 0 && (
                <span className="lagoon-project-technologies">{project.technologies.slice(0, 4).join(" · ")}</span>
              )}
              <ArrowUpRight size={22} className="lagoon-project-arrow" aria-hidden="true" />
            </Link>
          ))}
          {visible.slice(2).map((project) => (
            <Link key={project.slug} href={`/projects/${project.slug}`} className="lagoon-project-more">
              <span className="lagoon-project-more-name">{project.name}</span>
              <span className="lagoon-project-more-summary">{project.description || project.summary}</span>
              <ArrowUpRight size={20} aria-hidden="true" />
            </Link>
          ))}
        </div>
      ) : (
        <div className="lagoon-empty">No published projects in this category yet.</div>
      )}
    </>
  );
}

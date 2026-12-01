"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { Project } from "@/data/projects";

export function ProjectGrid({
  projects,
  showFilters = true,
  featured = false,
}: {
  projects: Project[];
  showFilters?: boolean;
  featured?: boolean;
}) {
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(projects.flatMap((project) => project.categories))];
  const visible = category === "All"
    ? projects
    : projects.filter((project) => project.categories.includes(category));

  return (
    <>
      {showFilters && categories.length > 2 && (
        <div className="lagoon-project-filters" aria-label="Filter projects by category">
          {categories.map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item}>
              {item}
            </button>
          ))}
        </div>
      )}

      {visible.length > 0 ? (
        <div className={`lagoon-project-grid${featured ? " lagoon-project-grid-featured" : ""}`}>
          {visible.map((project, index) => (
            <article key={project.slug} className="lagoon-project-card">
              <Link href={`/projects/${project.slug}`} className="lagoon-project-card-link">
                <span className="lagoon-project-cover">
                  {project.coverUrl ? (
                    <Image
                      src={project.coverUrl}
                      alt={project.coverAlt || `${project.name} project screenshot`}
                      fill
                      sizes={featured ? "(max-width: 760px) 100vw, 33vw" : "(max-width: 760px) 100vw, 50vw"}
                    />
                  ) : (
                    <span className="lagoon-project-cover-empty">Project preview unavailable</span>
                  )}
                </span>
                <span className="lagoon-project-info">
                  <span className="lagoon-project-meta-row">
                    <span className="lagoon-project-meta">
                      {String(index + 1).padStart(2, "0")} / {project.categories[0] ?? "Project"}
                    </span>
                    <span className="lagoon-project-status">{project.status}</span>
                  </span>
                  <span className="lagoon-project-name">{project.name}</span>
                  <span className="lagoon-project-summary">{project.description || project.summary}</span>
                  {project.technologies.length > 0 && (
                    <span className="lagoon-project-technologies">
                      {project.technologies.slice(0, 4).map((technology) => (
                        <span key={technology}>{technology}</span>
                      ))}
                    </span>
                  )}
                  <span className="lagoon-project-detail-link">
                    View project <ArrowUpRight size={16} aria-hidden="true" />
                  </span>
                </span>
              </Link>
              {(project.github || project.live) && (
                <div className="lagoon-project-links" aria-label={`${project.name} external links`}>
                  {project.github && (
                    <a href={project.github} target="_blank" rel="noreferrer">
                      GitHub <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                  {project.live && (
                    <a href={project.live} target="_blank" rel="noreferrer">
                      Live site <ArrowUpRight size={14} aria-hidden="true" />
                    </a>
                  )}
                </div>
              )}
            </article>
          ))}
        </div>
      ) : (
        <div className="lagoon-empty">No published projects in this category yet.</div>
      )}
    </>
  );
}

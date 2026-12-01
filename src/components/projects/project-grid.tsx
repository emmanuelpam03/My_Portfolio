"use client";

import { useState } from "react";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";

type ProjectCard = {
  slug: string;
  name: string;
  summary: string;
  categories: string[];
  technologies: string[];
  status: string;
  github?: string | null;
  live?: string | null;
  coverUrl?: string | null;
  coverAlt?: string | null;
};

export function ProjectGrid({
  projects,
  showFilters = true,
  featured = false,
}: {
  projects: ProjectCard[];
  showFilters?: boolean;
  featured?: boolean;
}) {
  const [category, setCategory] = useState("All");
  const ProjectTitle = featured ? "h3" : "h2";
  const categories = ["All", ...new Set(projects.flatMap((project) => project.categories))];
  const visible = category === "All"
    ? projects
    : projects.filter((project) => project.categories.includes(category));

  return (
    <>
      {showFilters && categories.length > 2 && (
        <div className="editorial-filters" role="group" aria-label="Filter projects by category">
          {categories.map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>
          ))}
        </div>
      )}
      {visible.length > 0 ? (
        <div className={featured ? "editorial-projects is-featured" : "editorial-projects"}>
          {visible.map((project, index) => (
            <article key={project.slug} className="editorial-project">
              <Link href={`/projects/${project.slug}`} className="editorial-media editorial-project-media" aria-label={`View ${project.name}`}>
                {project.coverUrl ? (
                  <Image src={project.coverUrl} alt={project.coverAlt || `${project.name} screenshot`} fill
                    loading={!featured && index < 2 ? "eager" : "lazy"}
                    sizes="(max-width: 760px) 95vw, (max-width: 1280px) 50vw, 650px" />
                ) : (
                  <span className="editorial-project-no-image">Preview unavailable</span>
                )}
              </Link>
              <div className="editorial-project-copy">
                <p className="editorial-meta">{[...project.categories.slice(0, 1), project.status].filter(Boolean).join(" · ")}</p>
                <ProjectTitle><Link href={`/projects/${project.slug}`}>{project.name}</Link></ProjectTitle>
                <p>{project.summary}</p>
                {project.technologies.length > 0 && (
                  <ul className="editorial-tags" aria-label="Technologies">
                    {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
                  </ul>
                )}
                <div className="editorial-project-links">
                  <Link href={`/projects/${project.slug}`} className="editorial-link">View project <ArrowUpRight size={16} aria-hidden="true" /></Link>
                  {!featured && project.github && <a href={project.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>}
                  {!featured && project.live && <a href={project.live} target="_blank" rel="noreferrer">Live site <ArrowUpRight size={14} aria-hidden="true" /></a>}
                </div>
              </div>
            </article>
          ))}
        </div>
      ) : (
        <p className="editorial-empty">{category === "All" ? "Check back soon for new projects." : "No projects in this category yet."}</p>
      )}
    </>
  );
}

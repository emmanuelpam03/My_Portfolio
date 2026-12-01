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
  embedded = false,
}: {
  projects: ProjectCard[];
  embedded?: boolean;
}) {
  const [category, setCategory] = useState("All");
  const ProjectTitle = embedded ? "h3" : "h2";
  const categories = ["All", ...new Set(projects.flatMap((project) => project.categories))];
  const visible = category === "All"
    ? projects
    : projects.filter((project) => project.categories.includes(category));
  const displayed = embedded && category === "All" ? visible.slice(0, 3) : visible;

  return (
    <>
      {categories.length > 2 && (
        <div className="editorial-filters" role="group" aria-label="Filter projects by category">
          {categories.map((item) => (
            <button key={item} type="button" onClick={() => setCategory(item)} aria-pressed={category === item}>{item}</button>
          ))}
        </div>
      )}
      {visible.length > 0 ? (
        <div className={embedded ? "editorial-projects editorial-work-list" : "editorial-projects"}>
          {displayed.map((project, index) => (
            <article key={project.slug} className={project.coverUrl ? "editorial-project has-cover" : "editorial-project"}>
              {project.coverUrl && (
                <Link href={`/projects/${project.slug}`} className="editorial-media editorial-project-media" aria-label={`View ${project.name}`}>
                  <Image src={project.coverUrl} alt={project.coverAlt || `${project.name} screenshot`} fill
                    loading={index === 0 || (!embedded && index === 1) ? "eager" : "lazy"}
                    sizes={embedded
                      ? "(max-width: 760px) 95vw, (max-width: 1100px) 48vw, 500px"
                      : "(max-width: 760px) 95vw, (max-width: 1280px) 50vw, 590px"} />
                </Link>
              )}
              <div className="editorial-project-copy">
                <p className="editorial-meta">
                  {embedded && <span className="editorial-project-number">{String(index + 1).padStart(2, "0")}</span>}
                  {[...project.categories.slice(0, 1), project.status].filter(Boolean).join(" · ")}
                </p>
                <ProjectTitle>
                  <Link href={`/projects/${project.slug}`}>
                    {project.name}{embedded && <ArrowUpRight size={17} aria-hidden="true" />}
                  </Link>
                </ProjectTitle>
                <p>{project.summary}</p>
                {project.technologies.length > 0 && (
                  <ul className="editorial-tags" aria-label="Technologies">
                    {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
                  </ul>
                )}
                {(!embedded || project.github || project.live) && (
                  <div className="editorial-project-links">
                    {!embedded && <Link href={`/projects/${project.slug}`} className="editorial-link">View project <ArrowUpRight size={16} aria-hidden="true" /></Link>}
                    {project.github && <a href={project.github} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={14} aria-hidden="true" /></a>}
                    {project.live && <a href={project.live} target="_blank" rel="noreferrer">Live site <ArrowUpRight size={14} aria-hidden="true" /></a>}
                  </div>
                )}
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

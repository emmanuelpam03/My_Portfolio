import type { Metadata } from "next";
import { ProjectGrid } from "@/components/projects/project-grid";
import { PageEntrance } from "@/components/motion/page-entrance";
import { getPublishedProjects } from "@/lib/queries/public";
import { projects as initialProjects } from "@/data/projects";

export const metadata: Metadata = {
  title: "Projects",
  description: "Software projects by Emmanuel Pam.",
};

export default async function ProjectsPage() {
  const dbProjects = await getPublishedProjects();
  const projects = dbProjects.length > 0
    ? dbProjects.map((project) => ({
        slug: project.slug,
        name: project.title,
        summary: project.summary,
        categories: project.categories.map((category) => category.name),
        technologies: project.technologies.map(({ technology }) => technology.name).sort(),
        status: project.status,
        github: project.githubUrl ?? "",
        live: project.liveUrl ?? undefined,
        coverUrl: project.coverUrl ?? project.coverMedia?.secureUrl ?? null,
        coverAlt: project.coverAlt,
      }))
    : !process.env.DATABASE_URL
      ? initialProjects.map((project) => ({ ...project, technologies: [] }))
      : [];
  return (
    <PageEntrance>
      <div className="editorial-layout editorial-index">
        <header className="editorial-page-header">
          <h1 data-enter>Projects</h1>
          <p data-enter>A collection of things I&apos;ve built, experiments I&apos;ve worked on, and problems I&apos;ve tried to solve.</p>
        </header>
        <ProjectGrid projects={projects} />
      </div>
    </PageEntrance>
  );
}

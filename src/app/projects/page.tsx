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
        description: project.description ?? project.summary,
        categories: project.categories.map((category) => category.name),
        technologies: project.technologies.map((item) => item.technology.name),
        status: project.status === "In progress" ? "In progress" as const : "Completed" as const,
        github: project.githubUrl ?? "",
        coverUrl: project.coverUrl,
      }))
    : !process.env.DATABASE_URL
      ? initialProjects
      : [];
  return (
    <PageEntrance>
      <div className="container-site pt-12 pb-24 md:pt-16">
        <header className="grid min-h-[320px] items-end pb-10 md:grid-cols-[1fr_360px]">
          <div>
            <p data-enter className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Index / 01</p>
            <h1 data-enter className="display display-tight text-[clamp(4.5rem,12vw,9.5rem)] font-semibold uppercase">Projects.</h1>
          </div>
          <p data-enter className="mb-3 max-w-[360px] text-[16px] leading-7 text-secondary">
            Applications, experiments, and lessons from turning ideas into software.
          </p>
        </header>
        <ProjectGrid projects={projects} />
      </div>
    </PageEntrance>
  );
}

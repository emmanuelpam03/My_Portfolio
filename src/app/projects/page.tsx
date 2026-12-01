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
        live: project.liveUrl ?? undefined,
        coverUrl: project.coverUrl ?? project.coverMedia?.secureUrl ?? null,
        coverAlt: project.coverAlt,
      }))
    : !process.env.DATABASE_URL
      ? initialProjects
      : [];
  return (
    <PageEntrance>
      <div className="lagoon-page lagoon-projects-page">
        <header className="lagoon-projects-heading lagoon-section-wrap">
          <h1 data-enter>Things I <span>made.</span></h1>
        </header>
        <div className="lagoon-section-wrap lagoon-projects-content">
          <ProjectGrid projects={projects} />
        </div>
      </div>
    </PageEntrance>
  );
}

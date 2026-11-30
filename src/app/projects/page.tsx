import type { Metadata } from "next";
import { projects } from "@/data/projects";
import { ProjectGrid } from "@/components/projects/project-grid";

export const metadata: Metadata = {
  title: "Projects",
  description: "Software projects by Emmanuel Pam.",
};

export default function ProjectsPage() {
  return (
    <div className="container-site pt-16 md:pt-20">
      <header className="max-w-[720px]">
        <h1 className="editorial text-[36px] font-semibold leading-[1.12] md:text-[48px]">Projects</h1>
        <p className="mt-5 text-[18px] leading-7 text-secondary">
          A collection of applications I've built, experiments I've tried, and problems I've worked on solving.
        </p>
      </header>

      <ProjectGrid projects={projects} />
    </div>
  );
}

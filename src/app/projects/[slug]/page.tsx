import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { projects } from "@/data/projects";

export function generateStaticParams() {
  return projects.map((project) => ({ slug: project.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  return project
    ? { title: project.name, description: project.summary }
    : { title: "Project not found" };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = projects.find((item) => item.slug === slug);
  if (!project) notFound();

  return (
    <article className="container-site pt-16 md:pt-20">
      <a href="/projects" className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary">
        <ArrowLeft size={15} /> Back to projects
      </a>
      <header className="mt-10 max-w-[780px]">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
          {project.categories.join(" · ")}
        </p>
        <h1 className="editorial mt-4 text-[36px] font-semibold leading-[1.12] md:text-[48px]">{project.name}</h1>
        <p className="mt-5 text-[18px] leading-7 text-secondary">{project.description}</p>
        <div className="mt-7 flex flex-wrap gap-3">
          <a href={project.github} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-primary hover:bg-[var(--surface-secondary)]">
            GitHub <ExternalLink size={14} />
          </a>
          {project.live && (
            <a href={project.live} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-[var(--accent-foreground)]">
              View live <ExternalLink size={14} />
            </a>
          )}
        </div>
      </header>

      <div className="mt-12 aspect-[16/8] overflow-hidden rounded-[12px] border border-border bg-surface-secondary">
        <div className="flex h-full items-center justify-center">
          <p className="text-sm text-muted">Project screenshot to be added</p>
        </div>
      </div>

      <div className="mt-14 grid gap-12 md:grid-cols-[220px_1fr]">
        <aside>
          <h2 className="text-sm font-medium text-primary">Details</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-muted">Status</dt>
              <dd className="mt-1 text-secondary">{project.status}</dd>
            </div>
          </dl>
        </aside>
        <div className="container-reading">
          <h2 className="text-[27px] font-semibold tracking-[-0.025em]">Overview</h2>
          <p className="mt-5 text-[16px] leading-7 text-secondary">{project.description}</p>
          {project.slug === "forge" && (
            <p className="mt-4 text-sm leading-6 text-muted">
              RAG is part of the project's direction and should be described as completed only after it has been implemented and verified.
            </p>
          )}
          <h2 className="mt-12 text-[27px] font-semibold tracking-[-0.025em]">Technologies</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {project.technologies.map((technology) => (
              <span key={technology} className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-secondary">
                {technology}
              </span>
            ))}
          </div>
        </div>
      </div>
    </article>
  );
}

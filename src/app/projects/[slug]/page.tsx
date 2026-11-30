import type { Metadata } from "next";
import Link from "next/link";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getPublishedProject } from "@/lib/queries/public";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  return project
    ? { title: project.title, description: project.summary }
    : { title: "Project not found" };
}

export default async function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getPublishedProject(slug);
  if (!project) notFound();

  return (
    <PageEntrance>
    <article className="container-site pt-10 pb-24 md:pt-16">
      <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary">
        <ArrowLeft size={15} /> All projects
      </Link>
      <header className="grid min-h-[420px] items-end pb-12 md:grid-cols-[1fr_360px]">
        <div>
          <p data-enter className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-accent">
            {project.categories.map((category) => category.name).join(" · ") || "Project"}
          </p>
          <h1 data-enter className="display display-tight max-w-[940px] text-[clamp(4rem,10vw,8.5rem)] font-semibold">{project.title}</h1>
        </div>
        <div data-enter className="pb-2">
          <p className="text-[16px] leading-7 text-secondary">{project.description ?? project.summary}</p>
          <div className="mt-7 flex flex-wrap gap-3">
          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg border border-border px-4 text-sm font-medium text-primary hover:bg-[var(--surface-secondary)]">
            GitHub <ExternalLink size={14} />
          </a>}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="inline-flex h-10 items-center gap-2 rounded-lg bg-accent px-4 text-sm font-medium text-[var(--accent-foreground)]">
              View live <ExternalLink size={14} />
            </a>
          )}
          </div>
        </div>
      </header>

      <Reveal>
        <div className="aspect-[16/8] overflow-hidden rounded-[3px] border border-border bg-surface-secondary">
          {project.coverUrl ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img src={project.coverUrl} alt={`${project.title} application preview`} className="h-full w-full object-cover" />
          ) : (
            <div className="flex h-full items-center justify-center p-6">
              <div className="w-[78%] rounded-[3px] border border-border bg-surface p-6 shadow-[0_30px_80px_rgba(0,0,0,0.14)]">
                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">{project.status}</p>
                <p className="display mt-4 text-[clamp(2.25rem,6vw,6rem)] font-semibold leading-[0.9] tracking-[-0.06em]">{project.title}</p>
              </div>
            </div>
          )}
        </div>
      </Reveal>

      <Reveal className="mt-24 grid gap-12 md:grid-cols-[220px_1fr]">
        <aside>
          <h2 className="text-sm font-medium text-primary">Details</h2>
          <dl className="mt-4 space-y-4 text-sm">
            <div>
              <dt className="text-muted">Status</dt>
              <dd className="mt-1 text-secondary">{project.status}</dd>
            </div>
          </dl>
        </aside>
        <div className="max-w-[720px]">
          <h2 className="text-[27px] font-semibold tracking-[-0.025em]">Overview</h2>
          <p className="mt-5 text-[16px] leading-7 text-secondary">{project.overview ?? project.description ?? project.summary}</p>
          {project.slug === "forge" && (
            <p className="mt-4 text-sm leading-6 text-muted">
              RAG is part of the project&apos;s direction and should be described as completed only after it has been implemented and verified.
            </p>
          )}
          <h2 className="mt-12 text-[27px] font-semibold tracking-[-0.025em]">Technologies</h2>
          <div className="mt-5 flex flex-wrap gap-2">
            {project.technologies.map((item) => (
              <span key={item.technology.id} className="rounded-md border border-border bg-surface px-2.5 py-1.5 text-[12px] text-secondary">
                {item.technology.name}
              </span>
            ))}
          </div>
        </div>
      </Reveal>
    </article>
    </PageEntrance>
  );
}

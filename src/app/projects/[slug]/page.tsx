import type { Metadata } from "next";
import Link from "next/link";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getPublishedProject } from "@/lib/queries/public";
import { projects as initialProjects } from "@/data/projects";

type ProjectPageData = {
  slug: string;
  title: string;
  summary: string;
  description: string;
  status: string;
  categories: string[];
  githubUrl: string | null;
  liveUrl: string | null;
  coverUrl: string | null;
  coverAlt: string | null;
  overview: string | null;
  features: string | null;
  implementation: string | null;
  challenges: string | null;
  lessons: string | null;
  technologies: string[];
  images: { url: string; alt: string; caption: string | null }[];
};

async function getProjectPageData(slug: string): Promise<ProjectPageData | null> {
  const project = await getPublishedProject(slug);
  if (project) {
    const images = [
      ...(project.coverUrl
        ? [{ url: project.coverUrl, alt: project.coverAlt ?? `${project.title} project`, caption: null }]
        : []),
      ...project.media.map((item) => ({
        url: item.url,
        alt: item.alt ?? "",
        caption: item.caption,
      })),
    ].filter((image, index, collection) =>
      collection.findIndex((candidate) => candidate.url === image.url) === index
    );

    return {
      slug: project.slug,
      title: project.title,
      summary: project.summary,
      description: project.description ?? project.summary,
      status: project.status,
      categories: project.categories.map((category) => category.name),
      githubUrl: project.githubUrl,
      liveUrl: project.liveUrl,
      coverUrl: project.coverUrl,
      coverAlt: project.coverAlt,
      overview: project.overview,
      features: project.features,
      implementation: project.implementation,
      challenges: project.challenges,
      lessons: project.lessons,
      technologies: project.technologies.map((item) => item.technology.name),
      images,
    };
  }

  if (process.env.DATABASE_URL) return null;
  const projectFallback = initialProjects.find((item) => item.slug === slug);
  if (!projectFallback) return null;

  return {
    slug: projectFallback.slug,
    title: projectFallback.name,
    summary: projectFallback.summary,
    description: projectFallback.description,
    status: projectFallback.status,
    categories: projectFallback.categories,
    githubUrl: projectFallback.github,
    liveUrl: projectFallback.live ?? null,
    coverUrl: null,
    coverAlt: null,
    overview: null,
    features: null,
    implementation: null,
    challenges: null,
    lessons: null,
    technologies: projectFallback.technologies,
    images: [],
  };
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const project = await getProjectPageData(slug);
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
  const project = await getProjectPageData(slug);
  if (!project) notFound();

  return (
    <PageEntrance>
    <article className="container-site pt-10 pb-24 md:pt-16">
      <Link href="/projects" className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary">
        <ArrowLeft size={15} /> All projects
      </Link>
      <header className="project-detail-header">
        <div data-enter>
          <p className="eyebrow">{project.categories.join(" · ") || "Project"}</p>
          <h1 className="project-detail-title">{project.title}</h1>
        </div>
        <div data-enter className="project-detail-intro">
          <p>{project.summary}</p>
          <div className="mt-6 flex flex-wrap gap-3">
          {project.githubUrl && <a href={project.githubUrl} target="_blank" rel="noreferrer" className="text-link border-b border-border">
            GitHub <ExternalLink size={14} />
          </a>}
          {project.liveUrl && (
            <a href={project.liveUrl} target="_blank" rel="noreferrer" className="text-link border-b border-border">
              View live <ExternalLink size={14} />
            </a>
          )}
          </div>
        </div>
      </header>

      {project.images.length > 0 && (
        <Reveal className={`project-gallery project-gallery-count-${Math.min(project.images.length, 3)}`}>
          {project.images.map((image, index) => (
            <figure key={image.url} className={index === 0 ? "project-gallery-primary" : ""}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt={image.alt} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
              {image.caption && <figcaption>{image.caption}</figcaption>}
            </figure>
          ))}
        </Reveal>
      )}

      <Reveal className="project-detail-content">
        <aside className="project-detail-facts">
          <div>
            <p className="project-detail-label">Status</p>
            <p>{project.status}</p>
          </div>
          {project.technologies.length > 0 && <div>
            <p className="project-detail-label">Built with</p>
            <p>{project.technologies.join(" · ")}</p>
          </div>}
        </aside>
        <div className="project-detail-story">
          <section>
            <p className="project-detail-label">Overview</p>
            <h2>{project.overview ?? project.description}</h2>
          </section>
          {[
            ["Features", project.features],
            ["Implementation", project.implementation],
            ["Challenges", project.challenges],
            ["What I learned", project.lessons],
          ].map(([label, content]) => content && (
            <section key={label}>
              <p className="project-detail-label">{label}</p>
              <p className="project-detail-copy">{content}</p>
            </section>
          ))}
          {project.technologies.length > 0 && (
            <section className="project-detail-stack">
              <p className="project-detail-label">Technologies</p>
              <div>{project.technologies.map((technology) => <span key={technology}>{technology}</span>)}</div>
            </section>
          )}
        </div>
      </Reveal>
    </article>
    </PageEntrance>
  );
}

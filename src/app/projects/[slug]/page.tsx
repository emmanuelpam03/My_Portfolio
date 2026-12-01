import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PageEntrance } from "@/components/motion/page-entrance";
import { notFound } from "next/navigation";
import { ArrowLeft, ExternalLink } from "lucide-react";
import { getPublishedProject } from "@/lib/queries/public";
import { projects as initialProjects } from "@/data/projects";
import { ProjectImageGallery, type ProjectGalleryImage } from "@/components/projects/project-image-gallery";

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
  images: ProjectGalleryImage[];
};

async function getProjectPageData(slug: string): Promise<ProjectPageData | null> {
  const project = await getPublishedProject(slug);
  if (project) {
    const images = [
      ...((project.coverUrl ?? project.coverMedia?.secureUrl)
        ? [{
            id: `cover-${project.id}`,
            url: project.coverUrl ?? project.coverMedia?.secureUrl ?? "",
            alt: project.coverAlt ?? project.coverMedia?.alt ?? `${project.title} project cover`,
            caption: project.coverMedia?.caption ?? null,
          }]
        : []),
      ...project.galleryImages.map((item) => ({
        id: item.id,
        url: item.media.secureUrl,
        alt: item.alt ?? item.media.alt ?? "",
        caption: item.caption ?? item.media.caption,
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

async function ProjectDetailContent({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const project = await getProjectPageData(slug);
  if (!project) notFound();

  const sections = [
    ["Overview", project.overview || project.description],
    ["Features", project.features],
    ["Technical implementation", project.implementation],
    ["Challenges and solutions", project.challenges],
    ["Lessons learned", project.lessons],
  ];

  return (
    <PageEntrance>
      <article className="editorial-layout editorial-detail">
        <Link href="/projects" className="editorial-back"><ArrowLeft size={16} aria-hidden="true" /> All projects</Link>
        <header className="editorial-page-header editorial-case-header">
          <p className="editorial-meta" data-enter>{[...project.categories, project.status].filter(Boolean).join(" · ") || "Project"}</p>
          <h1 data-enter>{project.title}</h1>
          <p data-enter>{project.summary}</p>
          {project.technologies.length > 0 && (
            <ul className="editorial-tags" aria-label="Technologies" data-enter>
              {project.technologies.map((technology) => <li key={technology}>{technology}</li>)}
            </ul>
          )}
          {(project.githubUrl || project.liveUrl) && (
            <div className="editorial-actions" data-enter>
              {project.githubUrl && <a className="editorial-button" href={project.githubUrl} target="_blank" rel="noreferrer">GitHub <ExternalLink size={14} aria-hidden="true" /></a>}
              {project.liveUrl && <a className="editorial-button" href={project.liveUrl} target="_blank" rel="noreferrer">View live <ExternalLink size={14} aria-hidden="true" /></a>}
            </div>
          )}
        </header>

        <ProjectImageGallery images={project.images}>
          <div className="editorial-case-story editorial-prose">
            {sections.map(([label, content]) => content && (
              <section key={label}>
                <h2>{label}</h2>
                <p className="editorial-preserve-lines">{content}</p>
              </section>
            ))}
          </div>
        </ProjectImageGallery>
      </article>
    </PageEntrance>
  );
}

function ProjectDetailFallback() {
  return (
    <article className="editorial-layout editorial-detail" role="status" aria-busy="true">
      <p className="text-sm text-secondary">Loading project...</p>
    </article>
  );
}

export default function ProjectDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  return (
    <Suspense fallback={<ProjectDetailFallback />}>
      <ProjectDetailContent params={params} />
    </Suspense>
  );
}

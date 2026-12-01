import { Suspense } from "react";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { ProjectForm, type ProjectFormProject } from "../project-form";

async function ProjectEditor({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const [project, mediaLibrary] = await Promise.all([
    prisma.project.findUnique({
      where: { id },
      include: {
        coverMedia: { select: { secureUrl: true } },
        technologies: { select: { technology: { select: { name: true } } } },
        galleryImages: {
          orderBy: { position: "asc" },
          include: { media: { select: { secureUrl: true, alt: true, caption: true } } },
        },
      },
    }),
    prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, secureUrl: true, alt: true, caption: true },
    }),
  ]);
  if (!project) notFound();
  const formProject: ProjectFormProject = {
    ...project,
    coverUrl: project.coverUrl ?? project.coverMedia?.secureUrl ?? null,
    technologies: project.technologies.map(({ technology }) => technology.name).sort(),
    galleryImages: project.galleryImages.map((image) => ({
      id: image.id,
      mediaId: image.mediaId,
      url: image.media.secureUrl,
      alt: image.alt ?? image.media.alt,
      caption: image.caption ?? image.media.caption,
    })),
  };
  return (
    <ProjectForm
      project={formProject}
      mediaLibrary={mediaLibrary.map(({ secureUrl, ...media }) => ({ ...media, url: secureUrl }))}
    />
  );
}

export default function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Edit project</h1>
      <Suspense fallback={<div className="mt-8 rounded-[14px] border border-border bg-surface px-5 py-8 text-sm text-secondary" role="status" aria-busy="true">Loading project...</div>}>
        <ProjectEditor params={params} />
      </Suspense>
    </div>
  );
}

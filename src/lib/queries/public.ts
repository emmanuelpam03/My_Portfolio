import { prisma } from "@/lib/db/prisma";

export async function getPublishedProjects() {
  try {
    return await prisma.project.findMany({
      where: { published: true },
      orderBy: [{ featuredAt: "asc" }, { featured: "desc" }, { updatedAt: "desc" }],
      include: { categories: true, technologies: { include: { technology: true } }, media: true },
    });
  } catch {
    return [];
  }
}

export async function getPublishedProject(slug: string) {
  try {
    return await prisma.project.findFirst({
      where: { slug, published: true },
      include: { categories: true, technologies: { include: { technology: true } }, media: true },
    });
  } catch {
    return null;
  }
}

export async function getPublishedExperiences() {
  try {
    return await prisma.experience.findMany({
      where: { published: true },
      orderBy: [{ eventDate: "desc" }, { publishedAt: "desc" }],
      include: { projects: true, media: true },
    });
  } catch {
    return [];
  }
}

export async function getPublishedExperience(slug: string) {
  try {
    return await prisma.experience.findFirst({
      where: { slug, published: true },
      include: { projects: true, media: true },
    });
  } catch {
    return null;
  }
}

export async function getPublishedPhotos() {
  try {
    return await prisma.photo.findMany({
      where: { published: true },
      orderBy: [{ position: "asc" }, { createdAt: "desc" }],
    });
  } catch {
    return [];
  }
}

export async function getProfile() {
  try {
    return await prisma.profile.findUnique({ where: { id: "profile" } });
  } catch {
    return null;
  }
}

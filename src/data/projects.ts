export type Project = {
  slug: string;
  name: string;
  summary: string;
  description: string;
  categories: string[];
  technologies: string[];
  status: "Completed" | "In progress";
  github: string;
  live?: string;
  coverUrl?: string | null;
  coverAlt?: string | null;
};

export const projects: Project[] = [
  {
    slug: "linky",
    name: "Linky",
    summary: "A real-time messaging application.",
    description:
      "A real-time messaging application with private conversations, group chats, and live communication features.",
    categories: ["Full-Stack", "Real-Time"],
    technologies: ["Next.js", "TypeScript", "Better Auth", "PostgreSQL", "Prisma", "WebSockets", "Cloudinary"],
    status: "In progress",
    github: "https://github.com/emmanuelpam03/Linky.git",
  },
  {
    slug: "forge",
    name: "Forge",
    summary: "An application for exploring conversational AI and external tools.",
    description:
      "An AI agent application exploring conversational AI, external tools, contextual responses, and retrieval-augmented generation.",
    categories: ["AI", "Full-Stack"],
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Better Auth", "LangChain"],
    status: "In progress",
    github: "https://github.com/emmanuelpam03/forge.git",
  },
  {
    slug: "clothing-e-commerce-platform",
    name: "Clothing E-Commerce Platform",
    summary: "A full-stack clothing store.",
    description:
      "A full-stack online clothing store with customer accounts, product management, shopping cart functionality, order handling, and administrative tools.",
    categories: ["Full-Stack", "E-Commerce"],
    technologies: ["Next.js", "TypeScript", "PostgreSQL", "Prisma", "Authentication", "Cloudinary"],
    status: "Completed",
    github: "https://github.com/emmanuelpam03/clothes_store_E-Commerce.git",
  },
];

export function getProjectTechnologies(project: {
  slug: string;
  githubUrl: string | null;
  technologies: readonly { technology: { name: string } }[];
}) {
  if (project.technologies.length) {
    return project.technologies.map(({ technology }) => technology.name);
  }

  const normalizeRepository = (url: string) => url.replace(/\/$/, "").replace(/\.git$/i, "").toLowerCase();
  const repository = project.githubUrl ? normalizeRepository(project.githubUrl) : null;
  return projects.find((item) =>
    item.slug === project.slug || (repository && normalizeRepository(item.github) === repository),
  )?.technologies ?? [];
}

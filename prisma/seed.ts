import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

async function main() {
  await prisma.profile.upsert({
    where: { id: "profile" },
    update: {},
    create: {
      id: "profile",
      name: "Emmanuel Pam",
      role: "Full-Stack Developer",
      secondaryRole: "Computer Science Student",
      location: "Mauritius",
      university: "Middlesex University Mauritius",
      degree: "BSc Computer Science",
      graduationYear: 2028,
      introduction:
        "I build web applications, experiment with AI, and enjoy learning how things work.",
      currentInterests:
        "AI agents, RAG, PostgreSQL vector search, real-time applications, and modern web architecture.",
      availabilityEnabled: false,
      githubUrl: "https://github.com/emmanuelpam03",
    },
  });

  const initialProjects = [
    {
      title: "Linky",
      slug: "linky",
      summary: "A real-time messaging application.",
      description:
        "A real-time messaging application with private conversations, group chats, and live communication features.",
      status: "In progress",
      githubUrl: "https://github.com/emmanuelpam03/Linky.git",
      published: true,
    },
    {
      title: "Forge",
      slug: "forge",
      summary: "An application for exploring conversational AI and external tools.",
      description:
        "An AI agent application exploring conversational AI, external tools, contextual responses, and retrieval-augmented generation.",
      status: "In progress",
      githubUrl: "https://github.com/emmanuelpam03/forge.git",
      published: true,
    },
    {
      title: "Clothing E-Commerce Platform",
      slug: "clothing-e-commerce-platform",
      summary: "A full-stack clothing store.",
      description:
        "A full-stack online clothing store with customer accounts, product management, shopping cart functionality, order handling, and administrative tools.",
      status: "Completed",
      githubUrl:
        "https://github.com/emmanuelpam03/clothes_store_E-Commerce.git",
      published: true,
    },
  ];

  for (const project of initialProjects) {
    await prisma.project.upsert({
      where: { slug: project.slug },
      update: {},
      create: project,
    });
  }
}

main()
  .catch((error) => {
    console.error(error);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

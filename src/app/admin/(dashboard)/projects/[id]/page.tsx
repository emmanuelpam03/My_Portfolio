import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { ProjectForm } from "../project-form";

export default async function EditProjectPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const project = await prisma.project.findUnique({ where: { id } });
  if (!project) notFound();
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Edit project</h1>
      <ProjectForm project={project} />
    </div>
  );
}

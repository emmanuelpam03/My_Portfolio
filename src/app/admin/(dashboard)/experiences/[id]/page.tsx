import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { ExperienceForm } from "../experience-form";

export default async function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const experience = await prisma.experience.findUnique({ where: { id } });
  if (!experience) notFound();
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Edit experience</h1>
      <ExperienceForm experience={experience} />
    </div>
  );
}

import { Suspense } from "react";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import { prisma } from "@/lib/db/prisma";
import { ExperienceForm } from "../experience-form";

async function ExperienceEditor({ params }: { params: Promise<{ id: string }> }) {
  await connection();
  const { id } = await params;
  const experience = await prisma.experience.findUnique({
    where: { id },
    include: { media: { orderBy: [{ createdAt: "asc" }, { id: "asc" }], select: { id: true, url: true, secureUrl: true, alt: true } } },
  });
  if (!experience) notFound();
  return <ExperienceForm experience={experience} />;
}

export default function EditExperiencePage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Edit experience</h1>
      <Suspense fallback={<div className="mt-8 rounded-[14px] border border-border bg-surface px-5 py-8 text-sm text-secondary" role="status" aria-busy="true">Loading experience...</div>}>
        <ExperienceEditor params={params} />
      </Suspense>
    </div>
  );
}

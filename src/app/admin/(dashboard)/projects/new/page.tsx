import { Suspense } from "react";
import { connection } from "next/server";
import { prisma } from "@/lib/db/prisma";
import { ProjectForm } from "../project-form";

async function NewProjectEditor() {
  await connection();
  const mediaLibrary = await prisma.media.findMany({
    orderBy: { createdAt: "desc" },
    select: { id: true, secureUrl: true, alt: true, caption: true },
  });

  return (
    <ProjectForm
      mediaLibrary={mediaLibrary.map(({ secureUrl, ...media }) => ({ ...media, url: secureUrl }))}
    />
  );
}

export default function NewProjectPage() {
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">New project</h1>
      <Suspense fallback={<div className="mt-8 rounded-[14px] border border-border bg-surface px-5 py-8 text-sm text-secondary" role="status" aria-busy="true">Loading media library...</div>}>
        <NewProjectEditor />
      </Suspense>
    </div>
  );
}

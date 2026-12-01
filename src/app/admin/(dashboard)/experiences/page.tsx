import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { prisma } from "@/lib/db/prisma";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { deleteExperience } from "@/lib/actions/experience-actions";

async function ExperienceList() {
  await connection();
  const experiences = await prisma.experience.findMany({ orderBy: { updatedAt: "desc" } });

  return (
    experiences.length === 0 ? (
      <div className="mt-8 rounded-[14px] border border-border bg-surface px-6 py-16 text-center">
        <p className="text-sm text-secondary">No experiences yet. Create your first experience.</p>
      </div>
    ) : (
      <div className="mt-8 overflow-hidden rounded-[14px] border border-border bg-surface">
        {experiences.map((experience) => (
          <div key={experience.id} className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 last:border-b-0">
            <div>
              <p className="font-medium text-primary">{experience.title}</p>
              <p className="mt-1 text-[13px] text-muted">{experience.published ? "Published" : "Draft"}</p>
            </div>
            <div className="flex items-center gap-4 text-sm">
              <Link href={`/admin/experiences/${experience.id}`} className="text-secondary hover:text-primary">Edit</Link>
              <ConfirmDelete label="Delete" action={async () => { "use server"; await deleteExperience(experience.id); }} />
            </div>
          </div>
        ))}
      </div>
    )
  );
}

function ExperienceListFallback() {
  return (
    <div className="mt-8 rounded-[14px] border border-border bg-surface px-6 py-5 text-sm text-secondary" role="status" aria-busy="true">
      Loading experiences...
    </div>
  );
}

export default function AdminExperiencesPage() {
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Experiences</h1>
          <p className="mt-2 text-sm text-secondary">Manage events and developer journey articles.</p>
        </div>
        <Link href="/admin/experiences/new" className="inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-[var(--accent-foreground)]">New experience</Link>
      </div>
      <Suspense fallback={<ExperienceListFallback />}>
        <ExperienceList />
      </Suspense>
    </div>
  );
}

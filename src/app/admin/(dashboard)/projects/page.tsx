import Link from "next/link";
import { connection } from "next/server";
import { Suspense } from "react";
import { prisma } from "@/lib/db/prisma";
import { ConfirmDelete } from "@/components/admin/confirm-delete";
import { deleteProject } from "@/lib/actions/project-actions";

async function ProjectList() {
  await connection();
  const projects = await prisma.project.findMany({
    orderBy: [{ featured: "desc" }, { updatedAt: "desc" }],
  });

  return (
    <>
      {projects.length === 0 ? (
        <div className="mt-8 rounded-[14px] border border-border bg-surface px-6 py-16 text-center">
          <p className="text-sm text-secondary">No projects yet. Create your first project.</p>
        </div>
      ) : (
        <div className="mt-8 overflow-hidden rounded-[14px] border border-border bg-surface">
          {projects.map((project) => (
            <div key={project.id} className="flex items-center justify-between gap-4 border-b border-border px-5 py-4 last:border-b-0">
              <div className="min-w-0">
                <p className="truncate font-medium text-primary">{project.title}</p>
                <p className="mt-1 text-[13px] text-muted">
                  {project.published ? "Published" : "Draft"} · {project.status}
                </p>
              </div>
              <div className="flex shrink-0 items-center gap-4 text-sm">
                <Link href={`/admin/projects/${project.id}`} className="text-secondary hover:text-primary">Edit</Link>
                <ConfirmDelete
                  label="Delete"
                  action={async () => {
                    "use server";
                    await deleteProject(project.id);
                  }}
                />
              </div>
            </div>
          ))}
        </div>
      )}
    </>
  );
}

function ProjectListFallback() {
  return (
    <div className="mt-8 rounded-[14px] border border-border bg-surface px-6 py-5 text-sm text-secondary" role="status" aria-busy="true">
      Loading projects...
    </div>
  );
}

export default function AdminProjectsPage() {
  return (
    <div>
      <div className="flex items-end justify-between gap-4">
        <div>
          <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Projects</h1>
          <p className="mt-2 text-sm text-secondary">Create and manage portfolio projects.</p>
        </div>
        <Link href="/admin/projects/new" className="inline-flex h-10 items-center rounded-lg bg-accent px-4 text-sm font-medium text-[var(--accent-foreground)]">
          New project
        </Link>
      </div>
      <Suspense fallback={<ProjectListFallback />}>
        <ProjectList />
      </Suspense>
    </div>
  );
}

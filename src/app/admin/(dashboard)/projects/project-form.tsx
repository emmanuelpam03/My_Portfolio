"use client";

import type { Project } from "@prisma/client";
import { saveProject } from "@/lib/actions/project-actions";

export function ProjectForm({ project }: { project?: Project }) {
  return (
    <form action={saveProject} className="mt-8 space-y-6">
      {project && <input type="hidden" name="id" value={project.id} />}
      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium text-primary">
          Title
          <input name="title" defaultValue={project?.title} required className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="text-sm font-medium text-primary">
          Slug
          <input name="slug" defaultValue={project?.slug} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 font-mono text-sm" />
        </label>
      </div>
      <label className="block text-sm font-medium text-primary">
        Summary
        <textarea name="summary" defaultValue={project?.summary} required maxLength={300} rows={2} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm" />
      </label>
      <label className="block text-sm font-medium text-primary">
        Description
        <textarea name="description" defaultValue={project?.description ?? ""} rows={5} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm" />
      </label>
      <div className="grid gap-5 md:grid-cols-3">
        <label className="text-sm font-medium text-primary">
          Status
          <input name="status" defaultValue={project?.status ?? "Completed"} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="text-sm font-medium text-primary">
          GitHub URL
          <input name="githubUrl" type="url" defaultValue={project?.githubUrl ?? ""} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="text-sm font-medium text-primary">
          Live URL
          <input name="liveUrl" type="url" defaultValue={project?.liveUrl ?? ""} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
      </div>
      {[
        ["Overview", "overview"],
        ["Features", "features"],
        ["Technical implementation", "implementation"],
        ["Challenges and solutions", "challenges"],
        ["Lessons learned", "lessons"],
      ].map(([label, name]) => (
        <label key={name} className="block text-sm font-medium text-primary">
          {label}
          <textarea name={name} defaultValue={(project as unknown as Record<string, string | null> | undefined)?.[name] ?? ""} rows={5} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm" />
        </label>
      ))}
      <div className="flex flex-wrap gap-6">
        <label className="flex items-center gap-2 text-sm text-secondary">
          <input type="checkbox" name="featured" value="true" defaultChecked={project?.featured} />
          Featured on homepage
        </label>
        <label className="flex items-center gap-2 text-sm text-secondary">
          <input type="checkbox" name="published" value="true" defaultChecked={project?.published} />
          Published
        </label>
      </div>
      <button type="submit" className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)]">
        Save project
      </button>
    </form>
  );
}

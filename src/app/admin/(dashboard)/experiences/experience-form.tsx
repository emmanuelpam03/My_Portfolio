"use client";

import type { Experience } from "@prisma/client";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { saveExperience } from "@/lib/actions/experience-actions";

export function ExperienceForm({ experience }: { experience?: Experience }) {
  return (
    <form action={saveExperience} className="mt-8 space-y-6">
      {experience && <input type="hidden" name="id" value={experience.id} />}
      <div className="grid gap-5 md:grid-cols-2">
        <label className="text-sm font-medium text-primary">
          Title
          <input name="title" defaultValue={experience?.title} required className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="text-sm font-medium text-primary">
          Slug
          <input name="slug" defaultValue={experience?.slug} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 font-mono text-sm" />
        </label>
      </div>
      <label className="block text-sm font-medium text-primary">
        Summary
        <textarea name="summary" defaultValue={experience?.summary} required rows={3} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm" />
      </label>
      <div className="grid gap-5 md:grid-cols-3">
        <label className="text-sm font-medium text-primary">
          Category
          <input name="category" defaultValue={experience?.category ?? ""} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="text-sm font-medium text-primary">
          Event date
          <input name="eventDate" type="date" defaultValue={experience?.eventDate ? experience.eventDate.toISOString().slice(0, 10) : ""} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
        <label className="text-sm font-medium text-primary">
          Location
          <input name="location" defaultValue={experience?.location ?? ""} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
        </label>
      </div>
      <div>
        <p className="mb-2 text-sm font-medium text-primary">Article</p>
        <RichTextEditor name="content" defaultValue={experience?.content ?? ""} />
      </div>
      <label className="flex items-center gap-2 text-sm text-secondary">
        <input type="checkbox" name="published" value="true" defaultChecked={experience?.published} />
        Published
      </label>
      <button type="submit" className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)]">
        Save experience
      </button>
    </form>
  );
}

"use client";

import type { Experience } from "@prisma/client";
import { startTransition, useActionState, useState, type ChangeEvent } from "react";
import { RichTextEditor } from "@/components/editor/rich-text-editor";
import { createExperienceImageUploadSignature, registerExperienceImage, saveExperience } from "@/lib/actions/experience-actions";
import { maxUploadImageBytes, uploadDirectImage } from "@/lib/media/direct-upload";

type ExperiencePhoto = { id: string; url: string; alt: string | null };
type EditableExperience = Experience & { media: (ExperiencePhoto & { secureUrl: string })[] };
const acceptedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export function ExperienceForm({ experience }: { experience?: EditableExperience }) {
  const savedCover = experience?.media.find((image) =>
    image.secureUrl === experience.coverUrl || image.url === experience.coverUrl,
  );
  const [images, setImages] = useState<ExperiencePhoto[]>(experience?.media.map((image) => ({
    ...image, url: image.secureUrl,
  })) ?? []);
  const [coverId, setCoverId] = useState(savedCover?.id ?? "");
  const [legacyCover, setLegacyCover] = useState(savedCover ? null : experience?.coverUrl ?? null);
  const [coverAlt, setCoverAlt] = useState(experience?.coverAlt ?? "");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [saveError, formAction, saving] = useActionState(saveExperience, "");
  const busy = uploading || saving;

  async function uploadPhotos(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    if (busy || files.length === 0) return;
    if (images.length + files.length > 30) {
      setUploadError("Each experience can have up to 30 photos.");
      return;
    }

    setUploading(true);
    setUploadError("");
    const uploaded: ExperiencePhoto[] = [];
    const failures: string[] = [];
    try {
      for (const file of files) {
        if (!acceptedTypes.includes(file.type) || file.size === 0 || file.size > maxUploadImageBytes) {
          failures.push(`${file.name}: choose a JPG, PNG, WebP, or AVIF image up to 10 MB.`);
          continue;
        }
        try {
          const credentials = await createExperienceImageUploadSignature();
          const receipt = await uploadDirectImage(file, credentials);
          uploaded.push(await registerExperienceImage(receipt));
        } catch (error) {
          failures.push(`${file.name}: ${error instanceof Error ? error.message : "Upload failed."}`);
        }
      }
      setImages((current) => [...current, ...uploaded]);
      setUploadError(failures.join("\n"));
    } finally {
      setUploading(false);
    }
  }

  const selectedCoverId = coverId || (legacyCover ? "" : images[0]?.id ?? "");
  return (
    <form action={formAction} aria-busy={busy} className="mt-8 space-y-6" onSubmit={(event) => {
      event.preventDefault();
      if (busy) return;
      const data = new FormData(event.currentTarget);
      startTransition(() => formAction(data));
    }}>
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
      <fieldset disabled={busy} className="space-y-4 rounded-[14px] border border-border bg-surface p-5">
        <legend className="px-1 text-sm font-medium text-primary">Experience photos</legend>
        <label className="block text-sm text-primary">
          Add photos
          <input type="file" multiple accept={acceptedTypes.join(",")} onChange={uploadPhotos} className="mt-2 block w-full text-sm" />
        </label>
        <p className="text-xs text-secondary">JPG, PNG, WebP, or AVIF, up to 10 MB each. The cover also appears in the experience list.</p>
        {legacyCover && !selectedCoverId && (
          <div className="flex items-center gap-4 text-sm">
            <span>Existing cover</span>
            <button type="button" className="text-secondary underline" onClick={() => { setLegacyCover(null); setCoverAlt(""); }}>Remove cover</button>
          </div>
        )}
        {images.length > 0 && (
          <ul className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {images.map((image) => (
              <li key={image.id} className="min-w-0 rounded-lg border border-border p-2">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={image.url} alt={image.alt ?? ""} className="aspect-[4/3] w-full rounded object-cover" />
                <div className="mt-2 flex flex-wrap items-center justify-between gap-2 text-xs">
                  {selectedCoverId === image.id ? <span className="font-medium text-primary">Cover</span> : (
                    <button type="button" className="text-secondary underline" onClick={() => { setCoverId(image.id); setCoverAlt(image.alt ?? ""); }}>Use as cover</button>
                  )}
                  <button type="button" className="text-[var(--error)] underline" onClick={() => {
                    setImages((current) => current.filter((item) => item.id !== image.id));
                    if (selectedCoverId === image.id) {
                      setCoverId("");
                      setCoverAlt("");
                    }
                  }}>Remove</button>
                </div>
              </li>
            ))}
          </ul>
        )}
        {selectedCoverId && (
          <label className="block text-sm text-primary">
            Cover photo alternative text
            <input name="coverAlt" value={coverAlt} onChange={(event) => setCoverAlt(event.target.value)} maxLength={300}
              className="mt-2 h-10 w-full rounded-lg border border-border bg-background px-3 text-sm" />
          </label>
        )}
        {uploading && <p role="status" className="text-sm text-secondary">Uploading photos…</p>}
        {uploadError && <p role="alert" className="whitespace-pre-line text-sm text-[var(--error)]">{uploadError}</p>}
      </fieldset>
      <input type="hidden" name="managePhotos" value="true" />
      <input type="hidden" name="coverMediaId" value={selectedCoverId} />
      {legacyCover && <input type="hidden" name="keepLegacyCover" value="true" />}
      {images.map(({ id }) => <input key={id} type="hidden" name="mediaId" value={id} />)}
      <label className="flex items-center gap-2 text-sm text-secondary">
        <input type="checkbox" name="published" value="true" defaultChecked={experience?.published} />
        Published
      </label>
      {saveError && <p role="alert" className="text-sm text-[var(--error)]">{saveError}</p>}
      <button type="submit" disabled={busy} className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)]">
        {saving ? "Saving…" : "Save experience"}
      </button>
    </form>
  );
}

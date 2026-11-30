"use client";

import Image from "next/image";
import { useActionState, useEffect, useRef, useState, type ChangeEvent } from "react";
import { ArrowDown, ArrowUp, ImagePlus, Trash2, X } from "lucide-react";
import {
  createProjectImageUploadSignature,
  registerProjectImage,
  saveProject,
} from "@/lib/actions/project-actions";

type MediaLibraryItem = {
  id: string;
  url: string;
  alt: string | null;
  caption: string | null;
};

type ProjectGalleryItem = {
  id: string;
  mediaId: string;
  url: string;
  alt: string | null;
  caption: string | null;
};

export type ProjectFormProject = {
  id: string;
  title: string;
  slug: string;
  summary: string;
  description: string | null;
  status: string;
  githubUrl: string | null;
  liveUrl: string | null;
  featured: boolean;
  published: boolean;
  coverUrl: string | null;
  coverAlt: string | null;
  coverMediaId: string | null;
  overview: string | null;
  features: string | null;
  implementation: string | null;
  challenges: string | null;
  lessons: string | null;
  galleryImages: ProjectGalleryItem[];
};

type GalleryDraftItem = {
  key: string;
  mediaId: string | null;
  url: string;
  pendingUrl: string | null;
  alt: string;
  caption: string;
  uploading: boolean;
  error: string | null;
};

type CoverSelection = {
  action: "none" | "keep" | "remove" | "media";
  mediaId: string | null;
  url: string | null;
};

type ProjectFormValues = {
  title: string;
  slug: string;
  summary: string;
  description: string;
  status: string;
  githubUrl: string;
  liveUrl: string;
  overview: string;
  features: string;
  implementation: string;
  challenges: string;
  lessons: string;
  featured: boolean;
  published: boolean;
};

type LibraryTarget =
  | { type: "cover" }
  | { type: "gallery-add" }
  | { type: "gallery-replace"; key: string }
  | null;

const initialActionState = { status: "idle" as const, message: "" };
const maxImageSizeBytes = 10 * 1024 * 1024;
const allowedImageTypes = new Set(["image/jpeg", "image/png", "image/webp", "image/avif"]);
const narrativeFields = [
  { label: "Overview", name: "overview" },
  { label: "Features", name: "features" },
  { label: "Technical implementation", name: "implementation" },
  { label: "Challenges and solutions", name: "challenges" },
  { label: "Lessons learned", name: "lessons" },
] as const;

function getFileError(file: File) {
  if (!allowedImageTypes.has(file.type)) {
    return "Choose a JPG, PNG, WebP, or AVIF image.";
  }
  if (file.size > maxImageSizeBytes) {
    return "Each image must be 10 MB or smaller.";
  }
  return null;
}

function getErrorMessage(error: unknown) {
  return error instanceof Error ? error.message : "Image upload failed. Please try again.";
}

async function uploadProjectImage(file: File) {
  const credentials = await createProjectImageUploadSignature();
  const data = new FormData();
  data.set("file", file);
  data.set("api_key", credentials.apiKey);
  data.set("timestamp", String(credentials.timestamp));
  data.set("folder", credentials.folder);
  data.set("allowed_formats", credentials.allowedFormats.join(","));
  data.set("signature", credentials.signature);

  const response = await fetch(
    `https://api.cloudinary.com/v1_1/${encodeURIComponent(credentials.cloudName)}/image/upload`,
    { method: "POST", body: data },
  );
  const body: unknown = await response.json();
  if (!response.ok) {
    const message = typeof body === "object" && body !== null &&
      "error" in body && typeof body.error === "object" && body.error !== null &&
      "message" in body.error && typeof body.error.message === "string"
      ? body.error.message
      : "Cloudinary could not upload this image.";
    throw new Error(message);
  }

  if (typeof body !== "object" || body === null ||
      !("public_id" in body) || typeof body.public_id !== "string" ||
      !("version" in body) || typeof body.version !== "number" ||
      !("signature" in body) || typeof body.signature !== "string") {
    throw new Error("Cloudinary returned an invalid upload response.");
  }

  return registerProjectImage({
    publicId: body.public_id,
    version: body.version,
    signature: body.signature,
  });
}

export function ProjectForm({
  project,
  mediaLibrary,
}: {
  project?: ProjectFormProject;
  mediaLibrary: MediaLibraryItem[];
}) {
  const [actionState, formAction, pending] = useActionState(saveProject, initialActionState);
  const [formValues, setFormValues] = useState<ProjectFormValues>({
    title: project?.title ?? "",
    slug: project?.slug ?? "",
    summary: project?.summary ?? "",
    description: project?.description ?? "",
    status: project?.status ?? "Completed",
    githubUrl: project?.githubUrl ?? "",
    liveUrl: project?.liveUrl ?? "",
    overview: project?.overview ?? "",
    features: project?.features ?? "",
    implementation: project?.implementation ?? "",
    challenges: project?.challenges ?? "",
    lessons: project?.lessons ?? "",
    featured: project?.featured ?? false,
    published: project?.published ?? false,
  });
  const [galleryItems, setGalleryItems] = useState<GalleryDraftItem[]>(
    project?.galleryImages.map((image) => ({
      key: image.id,
      mediaId: image.mediaId,
      url: image.url,
      pendingUrl: null,
      alt: image.alt ?? "",
      caption: image.caption ?? "",
      uploading: false,
      error: null,
    })) ?? [],
  );
  const [libraryItems, setLibraryItems] = useState(mediaLibrary);
  const [cover, setCover] = useState<CoverSelection>({
    action: project?.coverUrl ? "keep" : "none",
    mediaId: project?.coverMediaId ?? null,
    url: project?.coverUrl ?? null,
  });
  const [coverAlt, setCoverAlt] = useState(project?.coverAlt ?? "");
  const [coverPreview, setCoverPreview] = useState<string | null>(null);
  const [coverUploading, setCoverUploading] = useState(false);
  const [coverError, setCoverError] = useState<string | null>(null);
  const [galleryError, setGalleryError] = useState<string | null>(null);
  const [libraryTarget, setLibraryTarget] = useState<LibraryTarget>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const libraryDialogRef = useRef<HTMLDialogElement>(null);
  const previewUrlsRef = useRef(new Set<string>());

  const hasIncompleteGalleryUpload = galleryItems.some((item) => !item.mediaId);
  const hasPendingUpload = coverUploading || galleryItems.some((item) => item.uploading);
  const galleryManifest = JSON.stringify(
    galleryItems
      .filter((item): item is GalleryDraftItem & { mediaId: string } => Boolean(item.mediaId))
      .map(({ mediaId, alt, caption }) => ({ mediaId, alt, caption })),
  );
  useEffect(() => {
    const dialog = libraryDialogRef.current;
    if (libraryTarget && dialog && !dialog.open) dialog.showModal();
    if (!libraryTarget && dialog?.open) dialog.close();
  }, [libraryTarget]);

  useEffect(() => () => {
    for (const url of previewUrlsRef.current) URL.revokeObjectURL(url);
    previewUrlsRef.current.clear();
  }, []);

  function createPreview(file: File) {
    const url = URL.createObjectURL(file);
    previewUrlsRef.current.add(url);
    return url;
  }

  function revokePreview(url: string | null) {
    if (url && previewUrlsRef.current.delete(url)) URL.revokeObjectURL(url);
  }

  function clearCoverPreview() {
    revokePreview(coverPreview);
    setCoverPreview(null);
  }

  function updateProjectValue<Key extends keyof ProjectFormValues>(
    key: Key,
    value: ProjectFormValues[Key],
  ) {
    setFormValues((current) => ({ ...current, [key]: value }));
  }

  async function handleCoverUpload(event: ChangeEvent<HTMLInputElement>) {
    const file = event.currentTarget.files?.[0];
    event.currentTarget.value = "";
    if (!file) return;

    const fileError = getFileError(file);
    if (fileError) {
      setCoverError(fileError);
      return;
    }

    const preview = createPreview(file);
    setCoverError(null);
    setCoverPreview(preview);
    setCoverUploading(true);
    try {
      const media = await uploadProjectImage(file);
      setCover({ action: "media", mediaId: media.id, url: media.url });
      setCoverAlt((value) => value || media.alt || `${project?.title ?? "Project"} cover image`);
      setLibraryItems((items) => items.some((item) => item.id === media.id) ? items : [media, ...items]);
      setCoverPreview(null);
      revokePreview(preview);
    } catch (error) {
      setCoverError(getErrorMessage(error));
      setCoverPreview(null);
      revokePreview(preview);
    } finally {
      setCoverUploading(false);
    }
  }

  async function handleGalleryUpload(event: ChangeEvent<HTMLInputElement>) {
    const files = Array.from(event.currentTarget.files ?? []);
    event.currentTarget.value = "";
    setGalleryError(null);

    for (const file of files) {
      const fileError = getFileError(file);
      if (fileError) {
        setGalleryError(fileError);
        continue;
      }

      const key = crypto.randomUUID();
      const preview = createPreview(file);
      setGalleryItems((items) => [
        ...items,
        {
          key,
          mediaId: null,
          url: preview,
          pendingUrl: null,
          alt: "",
          caption: "",
          uploading: true,
          error: null,
        },
      ]);
      void uploadNewGalleryImage(key, file, preview);
    }
  }

  async function uploadNewGalleryImage(key: string, file: File, preview: string) {
    try {
      const media = await uploadProjectImage(file);
      setGalleryItems((items) => items.map((item) => item.key === key
        ? { ...item, mediaId: media.id, url: media.url, uploading: false }
        : item));
      setLibraryItems((items) => items.some((item) => item.id === media.id) ? items : [media, ...items]);
      revokePreview(preview);
    } catch (error) {
      setGalleryItems((items) => items.map((item) => item.key === key
        ? { ...item, uploading: false, error: getErrorMessage(error) }
        : item));
    }
  }

  async function replaceGalleryImage(key: string, file: File) {
    const fileError = getFileError(file);
    if (fileError) {
      setGalleryItems((items) => items.map((item) => item.key === key ? { ...item, error: fileError } : item));
      return;
    }

    const preview = createPreview(file);
    setGalleryItems((items) => items.map((item) => item.key === key
      ? { ...item, pendingUrl: preview, uploading: true, error: null }
      : item));
    try {
      const media = await uploadProjectImage(file);
      setGalleryItems((items) => items.map((item) => item.key === key
        ? {
            ...item,
            mediaId: media.id,
            url: media.url,
            pendingUrl: null,
            uploading: false,
            alt: item.alt || media.alt || "",
          }
        : item));
      setLibraryItems((items) => items.some((item) => item.id === media.id) ? items : [media, ...items]);
      revokePreview(preview);
    } catch (error) {
      setGalleryItems((items) => items.map((item) => item.key === key
        ? { ...item, pendingUrl: null, uploading: false, error: getErrorMessage(error) }
        : item));
      revokePreview(preview);
    }
  }

  function selectLibraryImage(media: MediaLibraryItem) {
    if (!libraryTarget) return;
    setGalleryError(null);
    if (libraryTarget.type === "cover") {
      setCover({ action: "media", mediaId: media.id, url: media.url });
      setCoverAlt((value) => value || media.alt || `${project?.title ?? "Project"} cover image`);
      clearCoverPreview();
    } else if (libraryTarget.type === "gallery-add") {
      if (galleryItems.some((item) => item.mediaId === media.id)) {
        setGalleryError("That image is already in this gallery.");
        return;
      }
      setGalleryItems((items) => [
        ...items,
        {
          key: crypto.randomUUID(),
          mediaId: media.id,
          url: media.url,
          pendingUrl: null,
          alt: media.alt ?? "",
          caption: media.caption ?? "",
          uploading: false,
          error: null,
        },
      ]);
    } else {
      if (galleryItems.some((item) => item.key !== libraryTarget.key && item.mediaId === media.id)) {
        setGalleryError("That image is already in this gallery.");
        return;
      }
      setGalleryItems((items) => items.map((item) => item.key === libraryTarget.key
        ? { ...item, mediaId: media.id, url: media.url, pendingUrl: null, error: null, alt: item.alt || media.alt || "" }
        : item));
    }
    setLibraryTarget(null);
  }

  function removeGalleryImage(key: string) {
    const item = galleryItems.find((entry) => entry.key === key);
    if (!item) return;
    revokePreview(item.pendingUrl);
    if (item.url.startsWith("blob:")) revokePreview(item.url);
    setGalleryItems((items) => items.filter((entry) => entry.key !== key));
    setGalleryError(null);
  }

  function moveGalleryImage(key: string, offset: -1 | 1) {
    setGalleryItems((items) => {
      const index = items.findIndex((item) => item.key === key);
      const destination = index + offset;
      if (index < 0 || destination < 0 || destination >= items.length) return items;
      const reordered = [...items];
      [reordered[index], reordered[destination]] = [reordered[destination], reordered[index]];
      return reordered;
    });
  }

  function removeCover() {
    setCover({ action: "remove", mediaId: null, url: null });
    setCoverError(null);
    clearCoverPreview();
    if (coverInputRef.current) coverInputRef.current.value = "";
  }

  return (
    <>
      <form action={formAction} className="mt-8 space-y-8">
        {project && <input type="hidden" name="id" value={project.id} />}
        <input type="hidden" name="coverAction" value={cover.action} />
        <input type="hidden" name="coverMediaId" value={cover.mediaId ?? ""} />
        <input type="hidden" name="galleryManifest" value={galleryManifest} />

        <section className="space-y-5 rounded-[14px] border border-border bg-surface p-5" aria-labelledby="cover-image-heading">
          <div>
            <h2 id="cover-image-heading" className="text-lg font-semibold text-primary">Cover image</h2>
            <p className="mt-1 text-sm text-secondary">Choose an existing media item or upload a genuine project screenshot. Drafts may be saved without one.</p>
          </div>
          <div className="grid gap-5 lg:grid-cols-[minmax(0,1.4fr)_minmax(220px,0.6fr)]">
            <div className="relative aspect-[16/9] overflow-hidden rounded-xl border border-border bg-[var(--surface-secondary)]">
              {(coverPreview || cover.url) ? (
                <Image
                  src={coverPreview || cover.url || ""}
                  alt={coverAlt || "Project cover preview"}
                  fill
                  sizes="(max-width: 900px) 100vw, 65vw"
                  className="object-contain"
                  unoptimized={Boolean(coverPreview)}
                />
              ) : (
                <div className="flex h-full items-center justify-center px-6 text-center text-sm text-secondary">
                  No cover image selected
                </div>
              )}
            </div>
            <div className="flex flex-col gap-3">
              <label className="text-sm font-medium text-primary" htmlFor="project-cover-upload">
                Upload cover image
              </label>
              <input
                ref={coverInputRef}
                id="project-cover-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                onChange={handleCoverUpload}
                disabled={coverUploading}
                className="block w-full text-sm text-secondary file:mr-3 file:rounded-lg file:border-0 file:bg-[var(--surface-secondary)] file:px-3 file:py-2 file:text-sm file:font-medium file:text-primary"
              />
              <button type="button" onClick={() => setLibraryTarget({ type: "cover" })} disabled={coverUploading} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm text-primary hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-50">
                <ImagePlus size={16} aria-hidden="true" /> Choose from media library
              </button>
              <button type="button" onClick={removeCover} disabled={coverUploading || (!cover.url && !coverPreview)} className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg border border-border px-3 text-sm text-secondary hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-50">
                <Trash2 size={15} aria-hidden="true" /> Remove cover
              </button>
              <label className="text-sm font-medium text-primary" htmlFor="project-cover-alt">Alternative text</label>
              <input
                id="project-cover-alt"
                name="coverAlt"
                value={coverAlt}
                onChange={(event) => setCoverAlt(event.target.value)}
                maxLength={300}
                className="h-[44px] w-full rounded-lg border border-border bg-[var(--background)] px-3 text-sm"
              />
              <p className="text-xs leading-5 text-secondary">A descriptive label helps visitors using screen readers.</p>
              {coverUploading && <p role="status" className="text-sm text-secondary">Uploading cover image...</p>}
              {coverError && <p role="alert" className="text-sm text-[var(--error)]">{coverError}</p>}
              <p className="text-xs leading-5 text-secondary">JPG, PNG, WebP, or AVIF · 10 MB maximum per image.</p>
            </div>
          </div>
        </section>

        <section className="space-y-5 rounded-[14px] border border-border bg-surface p-5" aria-labelledby="project-gallery-heading">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <h2 id="project-gallery-heading" className="text-lg font-semibold text-primary">Project gallery</h2>
              <p className="mt-1 text-sm text-secondary">Upload multiple screenshots, reuse library images, and arrange them in display order.</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <label htmlFor="project-gallery-upload" className="inline-flex min-h-10 cursor-pointer items-center gap-2 rounded-lg bg-accent px-3 text-sm font-medium text-[var(--accent-foreground)]">
                <ImagePlus size={16} aria-hidden="true" /> Upload screenshots
              </label>
              <input
                id="project-gallery-upload"
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif"
                multiple
                onChange={handleGalleryUpload}
                className="sr-only"
              />
              <button type="button" onClick={() => setLibraryTarget({ type: "gallery-add" })} className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-border px-3 text-sm text-primary hover:bg-[var(--surface-hover)]">
                Choose from library
              </button>
            </div>
          </div>

          {galleryItems.length > 0 ? (
            <ol className="grid gap-5 xl:grid-cols-2">
              {galleryItems.map((item, index) => {
                const previewUrl = item.pendingUrl || item.url;
                return (
                  <li key={item.key} className="min-w-0 rounded-xl border border-border p-4">
                    <div className="relative aspect-[16/10] overflow-hidden rounded-lg bg-[var(--surface-secondary)]">
                      <Image
                        src={previewUrl}
                        alt={item.alt || `Screenshot ${index + 1} preview`}
                        fill
                        sizes="(max-width: 1280px) 100vw, 50vw"
                        className="object-contain"
                        unoptimized={previewUrl.startsWith("blob:")}
                      />
                    </div>
                    <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
                      <span className="text-xs font-medium uppercase tracking-wide text-secondary">Screenshot {index + 1}</span>
                      <div className="flex items-center gap-1">
                        <button type="button" onClick={() => moveGalleryImage(item.key, -1)} disabled={index === 0} aria-label={`Move screenshot ${index + 1} up`} className="rounded-md p-2 text-secondary hover:bg-[var(--surface-hover)] disabled:opacity-40">
                          <ArrowUp size={16} aria-hidden="true" />
                        </button>
                        <button type="button" onClick={() => moveGalleryImage(item.key, 1)} disabled={index === galleryItems.length - 1} aria-label={`Move screenshot ${index + 1} down`} className="rounded-md p-2 text-secondary hover:bg-[var(--surface-hover)] disabled:opacity-40">
                          <ArrowDown size={16} aria-hidden="true" />
                        </button>
                        <label className="cursor-pointer rounded-md px-2 py-2 text-xs font-medium text-primary hover:bg-[var(--surface-hover)]">
                          Replace upload
                          <input
                            type="file"
                            accept="image/jpeg,image/png,image/webp,image/avif"
                            disabled={item.uploading}
                            onChange={(event) => {
                              const file = event.currentTarget.files?.[0];
                              event.currentTarget.value = "";
                              if (file) void replaceGalleryImage(item.key, file);
                            }}
                            className="sr-only"
                          />
                        </label>
                        <button type="button" onClick={() => setLibraryTarget({ type: "gallery-replace", key: item.key })} disabled={item.uploading} className="rounded-md px-2 py-2 text-xs font-medium text-primary hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-50">
                          Replace from library
                        </button>
                        <button type="button" onClick={() => removeGalleryImage(item.key)} disabled={item.uploading} aria-label={`Remove screenshot ${index + 1}`} className="rounded-md p-2 text-[var(--error)] hover:bg-[var(--surface-hover)] disabled:opacity-40">
                          <Trash2 size={15} aria-hidden="true" />
                        </button>
                      </div>
                    </div>
                    {item.uploading && <p role="status" className="mt-2 text-sm text-secondary">Uploading image...</p>}
                    {item.error && <p role="alert" className="mt-2 text-sm text-[var(--error)]">{item.error}</p>}
                    <div className="mt-3 grid gap-3 sm:grid-cols-2">
                      <label className="text-xs font-medium text-secondary">
                        Alternative text (optional)
                        <input
                          value={item.alt}
                          onChange={(event) => setGalleryItems((items) => items.map((entry) => entry.key === item.key ? { ...entry, alt: event.target.value } : entry))}
                          maxLength={300}
                          className="mt-1 h-10 w-full rounded-lg border border-border bg-[var(--background)] px-3 text-sm text-primary"
                        />
                      </label>
                      <label className="text-xs font-medium text-secondary">
                        Caption (optional)
                        <input
                          value={item.caption}
                          onChange={(event) => setGalleryItems((items) => items.map((entry) => entry.key === item.key ? { ...entry, caption: event.target.value } : entry))}
                          maxLength={500}
                          className="mt-1 h-10 w-full rounded-lg border border-border bg-[var(--background)] px-3 text-sm text-primary"
                        />
                      </label>
                    </div>
                  </li>
                );
              })}
            </ol>
          ) : (
            <div className="rounded-lg border border-dashed border-border px-5 py-8 text-center text-sm text-secondary">
              No screenshots added yet.
            </div>
          )}
          {galleryError && <p role="alert" className="text-sm text-[var(--error)]">{galleryError}</p>}
          <p className="text-xs leading-5 text-secondary">Uploaded images are saved in Cloudinary and remain available in the media library when removed from a project.</p>
        </section>

        <section className="space-y-6 rounded-[14px] border border-border bg-surface p-5">
          <div className="grid gap-5 md:grid-cols-2">
            <label className="text-sm font-medium text-primary">
              Title
              <input name="title" value={formValues.title} onChange={(event) => updateProjectValue("title", event.target.value)} required minLength={2} maxLength={120} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-[var(--background)] px-3 text-sm" />
            </label>
            <label className="text-sm font-medium text-primary">
              Slug
              <input name="slug" value={formValues.slug} onChange={(event) => updateProjectValue("slug", event.target.value)} required pattern="[a-z0-9]+(?:-[a-z0-9]+)*" className="mt-2 h-[44px] w-full rounded-lg border border-border bg-[var(--background)] px-3 font-mono text-sm" />
            </label>
          </div>
          <label className="block text-sm font-medium text-primary">
            Summary
            <textarea name="summary" value={formValues.summary} onChange={(event) => updateProjectValue("summary", event.target.value)} required minLength={10} maxLength={300} rows={2} className="mt-2 w-full rounded-lg border border-border bg-[var(--background)] px-3 py-3 text-sm" />
          </label>
          <label className="block text-sm font-medium text-primary">
            Description
            <textarea name="description" value={formValues.description} onChange={(event) => updateProjectValue("description", event.target.value)} maxLength={5000} rows={5} className="mt-2 w-full rounded-lg border border-border bg-[var(--background)] px-3 py-3 text-sm" />
          </label>
          <div className="grid gap-5 md:grid-cols-3">
            <label className="text-sm font-medium text-primary">
              Status
              <input name="status" value={formValues.status} onChange={(event) => updateProjectValue("status", event.target.value)} maxLength={50} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-[var(--background)] px-3 text-sm" />
            </label>
            <label className="text-sm font-medium text-primary">
              GitHub URL
              <input name="githubUrl" type="url" value={formValues.githubUrl} onChange={(event) => updateProjectValue("githubUrl", event.target.value)} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-[var(--background)] px-3 text-sm" />
            </label>
            <label className="text-sm font-medium text-primary">
              Live URL
              <input name="liveUrl" type="url" value={formValues.liveUrl} onChange={(event) => updateProjectValue("liveUrl", event.target.value)} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-[var(--background)] px-3 text-sm" />
            </label>
          </div>
          {narrativeFields.map(({ label, name }) => (
            <label key={name} className="block text-sm font-medium text-primary">
              {label}
              <textarea name={name} value={formValues[name]} onChange={(event) => updateProjectValue(name, event.target.value)} maxLength={10000} rows={5} className="mt-2 w-full rounded-lg border border-border bg-[var(--background)] px-3 py-3 text-sm" />
            </label>
          ))}
          <div className="flex flex-wrap gap-6">
            <label className="flex items-center gap-2 text-sm text-secondary">
              <input type="checkbox" name="featured" value="true" checked={formValues.featured} onChange={(event) => updateProjectValue("featured", event.target.checked)} />
              Featured on homepage
            </label>
            <label className="flex items-center gap-2 text-sm text-secondary">
              <input type="checkbox" name="published" value="true" checked={formValues.published} onChange={(event) => updateProjectValue("published", event.target.checked)} />
              Published
            </label>
          </div>
          <p className="text-xs text-secondary">Published projects need a cover image. Drafts may be saved without one.</p>
          {actionState.status === "error" && (
            <p role="alert" className="rounded-lg border border-[var(--error)] px-4 py-3 text-sm text-[var(--error)]">
              {actionState.message}
            </p>
          )}
          <button
            type="submit"
            disabled={pending || hasPendingUpload || hasIncompleteGalleryUpload}
            className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)] disabled:cursor-wait disabled:opacity-60"
          >
            {pending ? "Saving project..." : hasPendingUpload ? "Uploading images..." : "Save project"}
          </button>
        </section>
      </form>

      <dialog
        ref={libraryDialogRef}
        aria-labelledby="project-media-picker-title"
        onCancel={() => setLibraryTarget(null)}
        className="m-auto max-h-[85vh] w-[min(94vw,900px)] max-w-none rounded-2xl border border-border bg-surface p-0 text-primary backdrop:bg-black/55"
      >
        <div className="p-5 sm:p-7">
          <div className="mb-5 flex items-start justify-between gap-4">
            <div>
              <h2 id="project-media-picker-title" className="text-xl font-semibold">
                Choose from media library
              </h2>
              <p className="mt-1 text-sm text-secondary">Select an image already stored in Cloudinary.</p>
            </div>
            <button type="button" onClick={() => setLibraryTarget(null)} aria-label="Close media library" className="rounded-lg p-2 text-secondary hover:bg-[var(--surface-hover)]">
              <X size={18} aria-hidden="true" />
            </button>
          </div>
          {libraryItems.length > 0 ? (
            <div className="grid max-h-[65vh] gap-4 overflow-y-auto sm:grid-cols-2 lg:grid-cols-3">
              {libraryItems.map((media) => {
                const alreadyInGallery = galleryItems.some((item) => item.mediaId === media.id);
                return (
                  <button
                    key={media.id}
                    type="button"
                    disabled={alreadyInGallery && libraryTarget?.type !== "cover"}
                    onClick={() => selectLibraryImage(media)}
                    className="min-w-0 rounded-xl border border-border p-2 text-left hover:bg-[var(--surface-hover)] disabled:cursor-not-allowed disabled:opacity-50"
                  >
                    <span className="relative block aspect-[4/3] overflow-hidden rounded-lg bg-[var(--surface-secondary)]">
                      <Image src={media.url} alt={media.alt ?? media.caption ?? "Media library image"} fill sizes="(max-width: 700px) 90vw, 30vw" className="object-cover" />
                    </span>
                    <span className="mt-2 block truncate text-sm font-medium">{media.caption || media.alt || "Image"}</span>
                    {alreadyInGallery && libraryTarget?.type !== "cover" && <span className="text-xs text-secondary">Already in gallery</span>}
                  </button>
                );
              })}
            </div>
          ) : (
            <p className="rounded-lg border border-dashed border-border px-5 py-10 text-center text-sm text-secondary">
              Your media library is empty. Upload a cover image or screenshot to add one.
            </p>
          )}
        </div>
      </dialog>
    </>
  );
}

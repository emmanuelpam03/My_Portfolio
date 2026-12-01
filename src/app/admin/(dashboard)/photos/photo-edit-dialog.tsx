"use client";

import { useId, useRef, useState, type FormEvent } from "react";
import { updatePhoto } from "@/lib/actions/photo-actions";

const fieldClass = "mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm";

export function PhotoEditDialog({ id, title, alt, caption }: {
  id: string;
  title: string;
  alt: string;
  caption: string | null;
}) {
  const headingId = useId();
  const dialog = useRef<HTMLDialogElement>(null);
  const form = useRef<HTMLFormElement>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (saving) return;
    const details = new FormData(event.currentTarget);
    setSaving(true);
    setError("");
    try {
      const result = await updatePhoto(id, details);
      if (result.error) {
        setError(result.error);
        return;
      }
      dialog.current?.close();
    } catch {
      setError("Couldn’t save your changes. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <>
      <button
        type="button"
        className="text-sm text-secondary hover:text-primary hover:underline"
        aria-label={`Edit ${title}`}
        onClick={() => {
          form.current?.reset();
          setError("");
          dialog.current?.showModal();
        }}
      >
        Edit
      </button>
      <dialog
        ref={dialog}
        aria-labelledby={headingId}
        onCancel={(event) => { if (saving) event.preventDefault(); }}
        className="m-auto max-h-[85vh] w-[calc(100%-40px)] max-w-[480px] rounded-[16px] border border-border bg-surface p-6 text-primary backdrop:bg-black/55"
      >
        <h2 id={headingId} className="text-xl font-semibold">Edit photo</h2>
        <form ref={form} onSubmit={save} aria-busy={saving} className="mt-4 space-y-4">
          <label className="block text-sm font-medium">
            Title
            <input name="title" defaultValue={title} required minLength={2} maxLength={160} className={fieldClass} />
          </label>
          <label className="block text-sm font-medium">
            Alternative text
            <input name="alt" defaultValue={alt} required minLength={3} maxLength={300} className={fieldClass} />
          </label>
          <label className="block text-sm font-medium">
            Caption
            <textarea name="caption" defaultValue={caption ?? ""} rows={3} maxLength={500} className={fieldClass} />
          </label>
          {error && <p role="alert" className="text-sm text-[var(--error)]">{error}</p>}
          <div className="flex justify-end gap-3">
            <button type="button" disabled={saving} onClick={() => dialog.current?.close()} className="h-10 rounded-lg border border-border px-4 text-sm">
              Cancel
            </button>
            <button type="submit" disabled={saving} className="h-10 rounded-lg bg-accent px-4 text-sm font-medium text-[var(--accent-foreground)]">
              {saving ? "Saving…" : "Save changes"}
            </button>
          </div>
        </form>
      </dialog>
    </>
  );
}

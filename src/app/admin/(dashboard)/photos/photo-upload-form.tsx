"use client";

import { useRef, useState, type FormEvent } from "react";
import { createPhotoUploadSignature, saveUploadedPhoto } from "@/lib/actions/photo-actions";
import { maxUploadImageBytes, uploadDirectImage, type ImageUploadReceipt } from "@/lib/media/direct-upload";
import { readPhotoDetails } from "@/lib/media/photo-details";

const acceptedTypes = ["image/jpeg", "image/png", "image/webp", "image/avif"];

export function PhotoUploadForm() {
  const receipt = useRef<ImageUploadReceipt | null>(null);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState<{ text: string; error: boolean } | null>(null);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const form = event.currentTarget;
    const data = new FormData(form);
    const file = data.get("file");
    if (!(file instanceof File) || file.size === 0 || !acceptedTypes.includes(file.type)) {
      setMessage({ text: "Choose a JPG, PNG, WebP, or AVIF image up to 10 MB.", error: true });
      return;
    }
    if (file.size > maxUploadImageBytes) {
      setMessage({ text: "This photo exceeds 10 MB. Choose a smaller copy.", error: true });
      return;
    }
    const details = readPhotoDetails(data);
    if (!details.success) {
      setMessage({ text: details.error.issues[0].message, error: true });
      return;
    }
    data.delete("file");

    setPending(true);
    setMessage(null);
    try {
      if (!receipt.current) {
        const result = await createPhotoUploadSignature();
        if (!result.credentials) throw new Error(result.error);
        receipt.current = await uploadDirectImage(file, result.credentials);
      }

      const result = await saveUploadedPhoto(receipt.current, data);
      if (result.error) throw new Error(result.error);

      form.reset();
      receipt.current = null;
      setMessage({ text: "Photo uploaded.", error: false });
    } catch (error) {
      setMessage({ text: error instanceof Error ? error.message : "Photo upload failed. Please try again.", error: true });
    } finally {
      setPending(false);
    }
  }

  return (
    <form onSubmit={submit} aria-busy={pending} className="mt-8 grid gap-5 rounded-[14px] border border-border bg-surface p-5 md:grid-cols-2">
      <label className="text-sm font-medium text-primary md:col-span-2">
        Image
        <input
          name="file"
          type="file"
          accept={acceptedTypes.join(",")}
          aria-describedby="photo-upload-formats"
          onChange={() => {
            receipt.current = null;
            setMessage(null);
          }}
          disabled={pending}
          required
          className="mt-2 block w-full text-sm"
        />
        <span id="photo-upload-formats" className="mt-2 block font-normal text-secondary">JPG, PNG, WebP, or AVIF, up to 10 MB.</span>
      </label>
      <label className="text-sm font-medium text-primary">
        Title
        <input name="title" minLength={2} maxLength={160} disabled={pending} required className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
      </label>
      <label className="text-sm font-medium text-primary">
        Alternative text
        <input name="alt" minLength={3} maxLength={300} disabled={pending} required className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
      </label>
      <label className="text-sm font-medium text-primary md:col-span-2">
        Caption
        <textarea name="caption" rows={3} maxLength={500} disabled={pending} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm" />
      </label>
      <button type="submit" disabled={pending} className="h-11 w-fit rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)]">{pending ? "Uploading…" : "Upload photo"}</button>
      {message && (
        <p role={message.error ? "alert" : "status"} className={message.error ? "text-sm text-[var(--error)] md:col-span-2" : "text-sm text-primary md:col-span-2"}>
          {message.text}
        </p>
      )}
    </form>
  );
}

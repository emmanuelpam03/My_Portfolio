"use client";

import Image from "next/image";
import { useRef, useState, type FormEvent } from "react";
import { createPortraitUploadSignature, saveProfilePortrait } from "@/lib/actions/profile-actions";
import { maxUploadImageBytes, uploadDirectImage, type ImageUploadReceipt } from "@/lib/media/direct-upload";

type MediaOption = {
  id: string;
  publicId: string;
  secureUrl: string;
  alt: string | null;
  caption: string | null;
};

const formats = ["image/jpeg", "image/png", "image/webp", "image/avif"];
const field = "mt-2 w-full rounded-lg border border-border bg-background px-3 py-2 text-sm";

export function PortraitForm({ slot, portraitId, alt, mediaLibrary }: {
  slot: "home" | "about";
  portraitId?: string | null;
  alt?: string | null;
  mediaLibrary: MediaOption[];
}) {
  const page = slot === "home" ? "Home" : "About";
  const currentPortrait = mediaLibrary.find((media) => media.id === portraitId);
  const fileInput = useRef<HTMLInputElement>(null);
  const receipt = useRef<ImageUploadReceipt | undefined>(undefined);
  const [pending, setPending] = useState(false);
  const [feedback, setFeedback] = useState<{ status: "success" | "error"; message: string } | null>(null);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (pending) return;
    const data = new FormData(event.currentTarget);
    const file = data.get("file");
    const newImage = file instanceof File && file.name ? file : null;
    if (newImage && (!formats.includes(newImage.type) || newImage.size === 0 || newImage.size > maxUploadImageBytes)) {
      setFeedback({ status: "error", message: "Choose a JPG, PNG, WebP, or AVIF image up to 10 MB." });
      return;
    }

    setPending(true);
    setFeedback(null);
    try {
      if (newImage && !receipt.current) {
        const signed = await createPortraitUploadSignature();
        if (!signed.credentials) throw new Error(signed.error);
        receipt.current = await uploadDirectImage(newImage, signed.credentials);
      }
      const result = await saveProfilePortrait({
        slot,
        mediaId: newImage ? "" : String(data.get("mediaId") ?? ""),
        alt: String(data.get("alt") ?? ""),
      }, newImage ? receipt.current : undefined);
      if (result.status === "success") {
        receipt.current = undefined;
        if (fileInput.current) fileInput.current.value = "";
      }
      setFeedback(result);
    } catch (error) {
      setFeedback({ status: "error", message: error instanceof Error ? error.message : "Couldn’t save the portrait. Please try again." });
    } finally {
      setPending(false);
    }
  }

  return (
    <form
      key={portraitId ?? "initials"}
      onSubmit={save}
      aria-label={`${page} portrait settings`}
      aria-busy={pending}
      className="space-y-4 rounded-[14px] border border-border bg-surface p-5"
    >
      <h3 className="font-semibold text-primary">{page} portrait</h3>
      {currentPortrait && (
        <div className="relative aspect-square w-24 overflow-hidden rounded-lg border border-border">
          <Image src={currentPortrait.secureUrl} alt={alt || currentPortrait.alt || `Current ${page} portrait`} fill sizes="96px" className="object-cover" />
        </div>
      )}
      <label className="block text-sm text-primary">
        Media library
        <select name="mediaId" className={field} defaultValue={portraitId ?? ""} disabled={pending}>
          <option value="">Show initials</option>
          {mediaLibrary.map((media) => (
            <option key={media.id} value={media.id}>{media.alt || media.caption || media.publicId}</option>
          ))}
        </select>
      </label>
      <label className="block text-sm text-primary">
        Or upload a new image
        <input
          ref={fileInput}
          name="file"
          type="file"
          accept={formats.join(",")}
          className="mt-2 block w-full text-sm"
          disabled={pending}
          onChange={() => { receipt.current = undefined; }}
        />
      </label>
      <label className="block text-sm text-primary">
        Alternative text
        <input name="alt" defaultValue={alt ?? ""} maxLength={300} className={field} disabled={pending} />
      </label>
      <button type="submit" disabled={pending} className="h-10 rounded-lg bg-accent px-4 text-sm font-medium text-[var(--accent-foreground)]">
        {pending ? "Saving…" : `Save ${page} portrait`}
      </button>
      {feedback && (
        <p role={feedback.status === "error" ? "alert" : "status"} className={feedback.status === "error" ? "text-sm text-[var(--error)]" : "text-sm text-primary"}>
          {feedback.message}
        </p>
      )}
    </form>
  );
}

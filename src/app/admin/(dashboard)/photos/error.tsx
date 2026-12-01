"use client";

export default function AdminPhotosError({
  error,
  retry,
}: {
  error: Error & { digest?: string };
  retry: () => void;
}) {
  return (
    <section className="rounded-[14px] border border-border bg-surface p-5">
      <h1 className="text-xl font-semibold text-primary">Photography couldn’t load</h1>
      <p className="mt-2 text-sm text-secondary">Reload the gallery to check whether your photo was saved before uploading it again.</p>
      {error.digest && <p className="mt-2 text-sm text-secondary">Error reference {error.digest}</p>}
      <button type="button" onClick={retry} className="mt-4 h-11 rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)]">
        Reload gallery
      </button>
    </section>
  );
}

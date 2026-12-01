"use client";

import { useRef, useState } from "react";

export function ConfirmDelete({
  label,
  action,
}: {
  label: string;
  action: () => Promise<void>;
}) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState(false);

  async function confirm() {
    setDeleting(true);
    setError(false);
    try {
      await action();
      dialogRef.current?.close();
    } catch {
      setError(true);
    } finally {
      setDeleting(false);
    }
  }

  return (
    <>
      <button
        type="button"
        onClick={() => {
          setError(false);
          dialogRef.current?.showModal();
        }}
        className="text-sm text-[var(--error)] hover:underline"
      >
        {label}
      </button>
      <dialog
        ref={dialogRef}
        onCancel={(event) => { if (deleting) event.preventDefault(); }}
        className="m-auto w-[calc(100%-40px)] max-w-[420px] rounded-[16px] border border-border bg-surface p-6 text-primary shadow-[0_12px_40px_rgba(0,0,0,0.12)]"
      >
        <h2 className="text-[21px] font-semibold">Delete this item?</h2>
        <p className="mt-2 text-sm leading-6 text-secondary">
          This action cannot be undone.
        </p>
        {error && <p role="alert" className="mt-2 text-sm text-[var(--error)]">Couldn’t delete this item. Please try again.</p>}
        <div className="mt-6 flex justify-end gap-3">
          <button
            type="button"
            onClick={() => dialogRef.current?.close()}
            disabled={deleting}
            className="h-10 rounded-lg border border-border px-4 text-sm"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={confirm}
            disabled={deleting}
            className="h-10 rounded-lg bg-[var(--error)] px-4 text-sm font-medium text-[var(--accent-foreground)] disabled:opacity-60"
          >
            {deleting ? "Deleting..." : "Delete"}
          </button>
        </div>
      </dialog>
    </>
  );
}

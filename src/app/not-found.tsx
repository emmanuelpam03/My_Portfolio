import Link from "next/link";

export default function NotFound() {
  return (
    <div className="container-site py-24 text-center">
      <p className="text-[13px] text-muted">404</p>
      <h1 className="editorial mt-3 text-[36px] font-semibold">Page not found</h1>
      <p className="mt-4 text-sm text-secondary">The page may have moved or is no longer published.</p>
      <Link href="/" className="mt-7 inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm text-primary hover:bg-[var(--surface-secondary)]">
        Return home
      </Link>
    </div>
  );
}

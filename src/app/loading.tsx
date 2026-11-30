export default function Loading() {
  return (
    <div className="container-site animate-pulse pt-16 md:pt-20">
      <div className="h-3 w-32 rounded bg-[var(--surface-secondary)]" />
      <div className="mt-6 h-12 w-2/3 max-w-[520px] rounded bg-[var(--surface-secondary)]" />
      <div className="mt-6 h-5 w-full max-w-[680px] rounded bg-[var(--surface-secondary)]" />
    </div>
  );
}

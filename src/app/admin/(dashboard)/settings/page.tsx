import Link from "next/link";

export default function AdminSettingsPage() {
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Settings</h1>
      <p className="mt-2 text-sm text-secondary">Site-wide portfolio settings are managed from Profile.</p>
      <Link href="/admin/profile" className="mt-6 inline-flex h-10 items-center rounded-lg border border-border px-4 text-sm text-primary hover:bg-[var(--surface-secondary)]">
        Edit profile and social links
      </Link>
    </div>
  );
}

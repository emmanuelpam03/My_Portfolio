import Link from "next/link";

export default function AdminDashboardPage() {
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Dashboard</h1>
      <p className="mt-2 text-sm text-secondary">Manage Emmanuel&apos;s portfolio content.</p>
      <div className="mt-8 grid gap-4 sm:grid-cols-2">
        {[
          ["/admin/projects", "Projects", "Create, edit, draft, and publish projects"],
          ["/admin/experiences", "Experiences", "Manage events and journal articles"],
          ["/admin/photos", "Photography", "Upload and arrange photo collections"],
          ["/admin/profile", "Profile", "Update bio, links, availability, and education"],
        ].map(([href, title, description]) => (
          <Link key={href} href={href} className="rounded-[14px] border border-border bg-surface p-5 hover:border-[var(--strong-border)]">
            <h2 className="text-[19px] font-semibold">{title}</h2>
            <p className="mt-2 text-sm leading-6 text-secondary">{description}</p>
          </Link>
        ))}
      </div>
    </div>
  );
}

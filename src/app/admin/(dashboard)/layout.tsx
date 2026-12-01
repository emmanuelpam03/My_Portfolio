import type { ReactNode } from "react";
import Link from "next/link";
import { Suspense } from "react";
import { requireAdmin } from "@/lib/auth/server";

export const instant = false;

async function AuthorizedAdminLayout({ children }: { children: ReactNode }) {
  await requireAdmin();

  return (
    <div className="admin-dashboard container-site py-10">
      <div className="grid gap-8 md:grid-cols-[220px_1fr]">
        <aside className="h-fit rounded-[14px] border border-border bg-surface p-3">
          <nav className="flex flex-col text-sm" aria-label="Admin navigation">
            {[
              ["/admin", "Overview"],
              ["/admin/projects", "Projects"],
              ["/admin/experiences", "Experiences"],
              ["/admin/photos", "Photography"],
              ["/admin/profile", "Profile"],
              ["/admin/settings", "Settings"],
            ].map(([href, label]) => (
              <Link key={href} href={href} className="rounded-lg px-3 py-2.5 text-secondary hover:bg-[var(--surface-hover)] hover:text-primary focus-visible:bg-[var(--surface-hover)] focus-visible:text-primary">
                {label}
              </Link>
            ))}
          </nav>
        </aside>
        <div>{children}</div>
      </div>
    </div>
  );
}

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<div className="container-site py-10 text-sm text-secondary" role="status" aria-busy="true">Checking administrator access...</div>}>
      <AuthorizedAdminLayout>{children}</AuthorizedAdminLayout>
    </Suspense>
  );
}

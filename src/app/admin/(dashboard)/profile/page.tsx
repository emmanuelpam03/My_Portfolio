import { prisma } from "@/lib/db/prisma";
import { saveProfile } from "@/lib/actions/profile-actions";

export default async function AdminProfilePage() {
  const profile = await prisma.profile.findUnique({ where: { id: "profile" } });

  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Profile and settings</h1>
      <p className="mt-2 text-sm text-secondary">Update public portfolio information and links.</p>
      <form action={saveProfile} className="mt-8 space-y-6">
        <div className="grid gap-5 md:grid-cols-2">
          {[
            ["name", "Name", profile?.name ?? "Emmanuel Pam"],
            ["role", "Primary role", profile?.role ?? "Full-Stack Developer"],
            ["secondaryRole", "Secondary role", profile?.secondaryRole ?? "Computer Science Student"],
            ["location", "Location", profile?.location ?? "Mauritius"],
            ["university", "University", profile?.university ?? "Middlesex University Mauritius"],
            ["degree", "Degree", profile?.degree ?? "BSc Computer Science"],
          ].map(([name, label, value]) => (
            <label key={name} className="text-sm font-medium text-primary">
              {label}
              <input name={name} defaultValue={value} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
            </label>
          ))}
          <label className="text-sm font-medium text-primary">
            Expected graduation year
            <input name="graduationYear" type="number" min="2000" max="2100" defaultValue={profile?.graduationYear ?? 2028} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
          </label>
        </div>
        {[
          ["introduction", "Homepage introduction", profile?.introduction ?? ""],
          ["about", "About text", profile?.about ?? ""],
          ["currentInterests", "Currently exploring", profile?.currentInterests ?? ""],
          ["availability", "Availability status", profile?.availability ?? ""],
        ].map(([name, label, value]) => (
          <label key={name} className="block text-sm font-medium text-primary">
            {label}
            <textarea name={name} defaultValue={value} rows={4} className="mt-2 w-full rounded-lg border border-border bg-surface px-3 py-3 text-sm" />
          </label>
        ))}
        <div className="grid gap-5 md:grid-cols-3">
          {[
            ["githubUrl", "GitHub URL", profile?.githubUrl ?? ""],
            ["linkedinUrl", "LinkedIn URL", profile?.linkedinUrl ?? ""],
            ["email", "Email", profile?.email ?? ""],
          ].map(([name, label, value]) => (
            <label key={name} className="text-sm font-medium text-primary">
              {label}
              <input name={name} type={name === "email" ? "email" : "url"} defaultValue={value} className="mt-2 h-[44px] w-full rounded-lg border border-border bg-surface px-3 text-sm" />
            </label>
          ))}
        </div>
        <label className="flex items-center gap-2 text-sm text-secondary">
          <input type="checkbox" name="availabilityEnabled" value="true" defaultChecked={profile?.availabilityEnabled} />
          Show availability status
        </label>
        <button type="submit" className="h-11 rounded-lg bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)]">
          Save profile
        </button>
      </form>
    </div>
  );
}

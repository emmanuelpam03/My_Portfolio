import { Suspense } from "react";
import { prisma } from "@/lib/db/prisma";
import { projects as initialProjects } from "@/data/projects";
import { getPortfolioTechStack } from "@/lib/portfolio-tech-stack";
import { ProfileForm } from "./profile-form";
import { PortraitForm } from "./portrait-form";

async function ProfileEditor() {
  const [profile, mediaLibrary] = await Promise.all([
    prisma.profile.findUnique({ where: { id: "profile" } }),
    prisma.media.findMany({
      orderBy: { createdAt: "desc" },
      select: { id: true, publicId: true, secureUrl: true, alt: true, caption: true },
    }),
  ]);

  return (
    <>
      <section aria-labelledby="profile-portraits-heading" className="mt-8">
        <h2 id="profile-portraits-heading" className="text-xl font-semibold">Page portraits</h2>
        <div className="mt-4 grid gap-4 lg:grid-cols-2">
          <PortraitForm slot="home" portraitId={profile?.homePortraitId} alt={profile?.homePortraitAlt} mediaLibrary={mediaLibrary} />
          <PortraitForm slot="about" portraitId={profile?.aboutPortraitId} alt={profile?.aboutPortraitAlt} mediaLibrary={mediaLibrary} />
        </div>
      </section>
      <ProfileForm
        initialValues={{
          name: profile?.name ?? "Emmanuel Pam",
          role: profile?.role ?? "Full-Stack Developer",
          secondaryRole: profile?.secondaryRole ?? "Computer Science Student",
          location: profile?.location ?? "Mauritius",
          university: profile?.university ?? "Middlesex University Mauritius",
          degree: profile?.degree ?? "BSc Computer Science",
          graduationYear: profile?.graduationYear ?? 2028,
          introduction: profile?.introduction ?? "",
          about: profile?.about ?? "",
          currentInterests: profile?.currentInterests ?? "",
          techStack: profile?.techStack?.length
            ? profile.techStack
            : getPortfolioTechStack([], initialProjects.flatMap((project) => project.technologies)),
          availability: profile?.availability ?? "",
          githubUrl: profile?.githubUrl ?? "",
          linkedinUrl: profile?.linkedinUrl ?? "",
          email: profile?.email ?? "",
          availabilityEnabled: profile?.availabilityEnabled ?? false,
        }}
      />
    </>
  );
}

function ProfileEditorFallback() {
  return (
    <div className="mt-8 rounded-[14px] border border-border bg-surface px-5 py-8 text-sm text-secondary" role="status" aria-busy="true">
      Loading profile settings...
    </div>
  );
}

export default function AdminProfilePage() {
  return (
    <div>
      <h1 className="text-[32px] font-semibold tracking-[-0.025em]">Profile and settings</h1>
      <p className="mt-2 text-sm text-secondary">Update public portfolio information and links.</p>
      <Suspense fallback={<ProfileEditorFallback />}>
        <ProfileEditor />
      </Suspense>
    </div>
  );
}

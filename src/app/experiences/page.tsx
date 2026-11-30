import type { Metadata } from "next";
import { getPublishedExperiences } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "Experiences",
  description: "Emmanuel Pam's conferences, workshops, events, and developer journey.",
};

export default async function ExperiencesPage() {
  const experiences = await getPublishedExperiences();
  return (
    <div className="container-site pt-16 md:pt-20">
      <header className="max-w-[720px]">
        <h1 className="editorial text-[36px] font-semibold leading-[1.12] md:text-[48px]">Experiences</h1>
        <p className="mt-5 text-[18px] leading-7 text-secondary">
          Conferences, workshops, events, and moments that shape my journey as a developer.
        </p>
      </header>
      {experiences.length === 0 ? (
        <div className="mt-12 rounded-[12px] border border-border bg-surface px-6 py-16 text-center">
          <p className="text-base font-medium text-primary">No experiences published yet</p>
          <p className="mt-2 text-sm text-secondary">New experiences will appear here as they are added.</p>
        </div>
      ) : (
        <div className="mt-12 divide-y divide-border border-y border-border">
          {experiences.map((experience) => (
            <a key={experience.id} href={`/experiences/${experience.slug}`} className="grid gap-3 py-7 md:grid-cols-[160px_1fr]">
              <p className="text-[13px] text-muted">
                {experience.eventDate ? experience.eventDate.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" }) : experience.category ?? "Experience"}
              </p>
              <div>
                <h2 className="text-[21px] font-semibold">{experience.title}</h2>
                <p className="mt-2 text-sm leading-6 text-secondary">{experience.summary}</p>
              </div>
            </a>
          ))}
        </div>
      )}
    </div>
  );
}

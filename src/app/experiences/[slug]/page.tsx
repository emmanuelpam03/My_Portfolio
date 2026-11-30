import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublishedExperience } from "@/lib/queries/public";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const experience = await getPublishedExperience(slug);
  return experience ? { title: experience.title, description: experience.summary } : { title: "Experience not found" };
}

export default async function ExperienceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const experience = await getPublishedExperience(slug);
  if (!experience) notFound();

  return (
    <article className="container-site pt-16 md:pt-20">
      <a href="/experiences" className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary">
        <ArrowLeft size={15} /> Back to experiences
      </a>
      <header className="container-reading mx-0 mt-10 md:ml-[220px]">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
          {experience.category ?? "Experience"}
        </p>
        <h1 className="editorial mt-4 text-[36px] font-semibold leading-[1.12] md:text-[48px]">{experience.title}</h1>
        <p className="mt-5 text-[18px] leading-7 text-secondary">{experience.summary}</p>
        {(experience.eventDate || experience.location) && (
          <p className="mt-4 text-[13px] text-muted">
            {experience.eventDate?.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric" })}
            {experience.eventDate && experience.location ? " · " : ""}
            {experience.location}
          </p>
        )}
      </header>
      {experience.coverUrl && (
        // eslint-disable-next-line @next/next/no-img-element
        <img src={experience.coverUrl} alt={experience.coverAlt ?? ""} className="mt-12 aspect-[16/8] w-full rounded-[12px] border border-border object-cover" />
      )}
      {experience.content && (
        <div className="container-reading mt-12 text-[16px] leading-7 text-secondary [&_h2]:mt-8 [&_h2]:mb-3 [&_h2]:text-[27px] [&_h2]:font-semibold [&_h2]:text-primary [&_p]:mb-5 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: experience.content }} />
      )}
    </article>
  );
}

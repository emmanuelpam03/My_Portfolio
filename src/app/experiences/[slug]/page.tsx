import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ArrowLeft } from "lucide-react";
import { getPublishedExperience } from "@/lib/queries/public";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";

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
    <PageEntrance>
    <article className="container-site pt-10 pb-24 md:pt-16">
      <Link href="/experiences" className="inline-flex items-center gap-2 text-sm text-secondary hover:text-primary">
        <ArrowLeft size={15} /> Back to experiences
      </Link>
      <header data-enter className="mt-16 max-w-[980px]">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-accent">
          {experience.category ?? "Experience"}
        </p>
        <h1 className="display mt-5 text-[clamp(4rem,10vw,8.5rem)] font-semibold leading-[0.88] tracking-[-0.07em]">{experience.title}</h1>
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
        <Reveal><img src={experience.coverUrl} alt={experience.coverAlt ?? ""} className="mt-12 aspect-[16/8] w-full rounded-[3px] border border-border object-cover" /></Reveal>
      )}
      {experience.content && (
        <Reveal><div className="container-reading mt-16 text-[17px] leading-8 text-secondary [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:display [&_h2]:text-[32px] [&_h2]:font-semibold [&_h2]:text-primary [&_p]:mb-6 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: experience.content }} /></Reveal>
      )}
    </article>
    </PageEntrance>
  );
}

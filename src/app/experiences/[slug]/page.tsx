import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { getPublishedExperience } from "@/lib/queries/public";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";

export async function generateMetadata({ params }: { params: Promise<{ slug: string }> }): Promise<Metadata> {
  const { slug } = await params;
  const experience = await getPublishedExperience(slug);
  return experience ? { title: experience.title, description: experience.summary } : { title: "Experience not found" };
}

function getExperienceImages(experience: NonNullable<Awaited<ReturnType<typeof getPublishedExperience>>>) {
  return [
    ...(experience.coverUrl
      ? [{ url: experience.coverUrl, alt: experience.coverAlt ?? "", caption: null }]
      : []),
    ...experience.media.map((item) => ({
      url: item.url,
      alt: item.alt ?? "",
      caption: item.caption,
    })),
  ].filter((image, index, collection) =>
    collection.findIndex((candidate) => candidate.url === image.url) === index
  );
}

async function ExperienceDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const experience = await getPublishedExperience(slug);
  if (!experience) notFound();
  const images = getExperienceImages(experience);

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
      {images.length > 0 && (
        <Reveal className="experience-gallery">
          {images.map((image, index) => (
            <figure key={image.url}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={image.url} alt={image.alt} loading={index === 0 ? "eager" : "lazy"} decoding="async" />
              {image.caption && <figcaption>{image.caption}</figcaption>}
            </figure>
          ))}
        </Reveal>
      )}
      {experience.content && (
        <Reveal><div className="container-reading mt-16 text-[17px] leading-8 text-secondary [&_h2]:mt-10 [&_h2]:mb-4 [&_h2]:display [&_h2]:text-[32px] [&_h2]:font-semibold [&_h2]:text-primary [&_p]:mb-6 [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5" dangerouslySetInnerHTML={{ __html: experience.content }} /></Reveal>
      )}
    </article>
    </PageEntrance>
  );
}

function ExperienceDetailFallback() {
  return (
    <article className="container-site pt-10 pb-24 md:pt-16" role="status" aria-busy="true">
      <p className="text-sm text-secondary">Loading experience...</p>
    </article>
  );
}

export default function ExperienceDetailPage({ params }: { params: Promise<{ slug: string }> }) {
  return (
    <Suspense fallback={<ExperienceDetailFallback />}>
      <ExperienceDetailContent params={params} />
    </Suspense>
  );
}

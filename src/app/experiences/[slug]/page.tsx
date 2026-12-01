import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { ArrowLeft } from "lucide-react";
import { getPublishedExperience } from "@/lib/queries/public";
import { PageEntrance } from "@/components/motion/page-entrance";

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
      url: item.secureUrl,
      alt: item.alt ?? "",
      caption: item.caption,
    })),
  ].filter((image, index, collection) =>
      collection.findIndex((candidate) => candidate.url.replace(/^http:/, "https:") === image.url.replace(/^http:/, "https:")) === index
  );
}

async function ExperienceDetailContent({ params }: { params: Promise<{ slug: string }> }) {
  const { slug } = await params;
  const experience = await getPublishedExperience(slug);
  if (!experience) notFound();
  const [cover, ...photos] = getExperienceImages(experience);
  const content = experience.content ?? "";
  const opening = photos.length ? content.match(/^\s*<p(?:\s[^>]*)?>[\s\S]*?<\/p>/i)?.[0] : undefined;
  const inlinePhoto = opening ? photos[0] : undefined;
  const remainingPhotos = inlinePhoto ? photos.slice(1) : photos;

  function figure(image: NonNullable<typeof cover>, lead = false) {
    return (
      <figure key={image.url} className={lead ? "editorial-feature-image" : "editorial-article-image"}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={image.url} alt={image.alt} loading={lead ? "eager" : "lazy"} decoding="async" />
        {image.caption && <figcaption>{image.caption}</figcaption>}
      </figure>
    );
  }

  return (
    <PageEntrance>
      <article className="editorial-layout editorial-detail">
        <Link href="/#experiences" className="editorial-back"><ArrowLeft size={16} aria-hidden="true" /> All experiences</Link>
        <header className="editorial-page-header editorial-article-header">
          <p data-enter className="editorial-meta">
            {[experience.category ?? "Experience",
              experience.eventDate?.toLocaleDateString("en-US", { year: "numeric", month: "long", day: "numeric", timeZone: "UTC" }),
              experience.location].filter(Boolean).join(" · ")}
          </p>
          <h1 data-enter>{experience.title}</h1>
          <p data-enter>{experience.summary}</p>
        </header>
        {cover && figure(cover, true)}
        <div className="editorial-article editorial-prose">
          {opening && <div dangerouslySetInnerHTML={{ __html: opening }} />}
          {inlinePhoto && figure(inlinePhoto)}
          {content && <div dangerouslySetInnerHTML={{ __html: opening ? content.slice(opening.length) : content }} />}
          {remainingPhotos.map((photo) => figure(photo))}
        </div>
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

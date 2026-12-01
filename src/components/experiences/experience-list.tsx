import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import type { getPublishedExperiences } from "@/lib/queries/public";
import { Reveal } from "@/components/motion/reveal";

export function ExperienceList({ items, embedded = false }: {
  items: Awaited<ReturnType<typeof getPublishedExperiences>>;
  embedded?: boolean;
}) {
  const Title = embedded ? "h3" : "h2";
  const experiences = items.toSorted((first, second) =>
    (second.eventDate ?? second.publishedAt ?? second.createdAt).getTime() -
    (first.eventDate ?? first.publishedAt ?? first.createdAt).getTime(),
  );
  return experiences.length === 0 ? (
    <p className="editorial-empty">Check back soon for stories from the events and workshops I&apos;ve attended.</p>
  ) : (
    <div className="editorial-experiences">
      {experiences.map((experience) => {
        const image = experience.coverUrl ?? experience.media[0]?.secureUrl;
        const href = `/experiences/${experience.slug}`;
        return (
          <Reveal key={experience.id}>
            <article className={image ? "editorial-event has-image" : "editorial-event"}>
              {image && (
                <Link href={href} className="editorial-media editorial-event-media" aria-label={`Read ${experience.title}`}>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img src={image} alt={experience.coverAlt ?? experience.media[0]?.alt ?? ""} loading="lazy" decoding="async" />
                </Link>
              )}
              <div>
                <p className="editorial-meta">
                  {experience.eventDate && <><time dateTime={experience.eventDate.toISOString()}>{experience.eventDate.toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" })}</time>{" · "}</>}
                  {experience.category ?? "Experience"}
                </p>
                <Title><Link href={href}>{experience.title}{embedded && <ArrowUpRight size={16} aria-hidden="true" />}</Link></Title>
                {experience.location && <p className="editorial-event-location">{experience.location}</p>}
                <p>{experience.summary}</p>
                {!embedded && <Link href={href} className="editorial-link">Read the experience <ArrowUpRight size={16} aria-hidden="true" /></Link>}
              </div>
            </article>
          </Reveal>
        );
      })}
    </div>
  );
}

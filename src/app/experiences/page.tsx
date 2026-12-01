import type { Metadata } from "next";
import Link from "next/link";
import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import { getPublishedExperiences } from "@/lib/queries/public";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "Experiences",
  description: "Emmanuel Pam's conferences, workshops, events, and developer journey.",
};

export default async function ExperiencesPage() {
  const experiences = await getPublishedExperiences();
  return (
    <PageEntrance>
      <div className="lagoon-page lagoon-experiences-page">
        <header className="lagoon-experiences-heading lagoon-section-wrap">
          <h1 data-enter>The <span>road</span> so far.</h1>
        </header>
        {experiences.length === 0 ? (
          <div className="lagoon-section-wrap lagoon-empty">Check back soon for stories from the events and workshops I&apos;ve attended.</div>
        ) : (
          <div id="lagoon-experience-list" className="lagoon-experience-list lagoon-section-wrap">
              {experiences.map((experience) => {
                const eventImage = experience.coverUrl ?? experience.media[0]?.secureUrl;
                return (
                <Reveal key={experience.id}>
                  <article className="lagoon-event-card">
                    {eventImage && (
                      <Link
                        href={`/experiences/${experience.slug}`}
                        className="lagoon-event-image"
                        aria-label={`Read ${experience.title}`}
                      >
                        <Image
                          src={eventImage}
                          alt={experience.coverAlt ?? experience.media[0]?.alt ?? `${experience.title} event photograph`}
                          fill
                          sizes="(max-width: 760px) 100vw, 36vw"
                        />
                      </Link>
                    )}
                    <div className="lagoon-event-content">
                      <p className="lagoon-timeline-date">
                        {experience.eventDate?.toLocaleDateString("en-US", { month: "long", year: "numeric" }) ?? "Experience"}
                      </p>
                      <p className="lagoon-event-category">{experience.category ?? "Experience"}</p>
                      <h2>{experience.title}</h2>
                      {experience.location && <p className="lagoon-event-location">{experience.location}</p>}
                      <p className="lagoon-event-summary">{experience.summary}</p>
                      <Link href={`/experiences/${experience.slug}`} className="lagoon-event-link">
                        Read the experience <ArrowUpRight size={16} aria-hidden="true" />
                      </Link>
                    </div>
                  </article>
                </Reveal>
                );
              })}
          </div>
        )}
      </div>
    </PageEntrance>
  );
}

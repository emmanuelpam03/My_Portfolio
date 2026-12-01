import type { Metadata } from "next";
import Link from "next/link";
import { ArrowUpRight } from "lucide-react";
import { getPublishedExperiences } from "@/lib/queries/public";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";
import { TimelineProgress } from "@/components/experiences/timeline-progress";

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
          <div className="lagoon-timeline-wrap lagoon-section-wrap">
            <div className="lagoon-timeline-rail" aria-hidden="true"><TimelineProgress /></div>
            <div id="lagoon-experience-list" className="lagoon-timeline-list">
              {experiences.map((experience, index) => (
                <Reveal key={experience.id}>
                  <article className={`lagoon-timeline-entry lagoon-event-tone-${index % 3}`}>
                    <p className="lagoon-timeline-date">
                      {experience.eventDate
                        ? experience.eventDate.toLocaleDateString("en-US", { month: "short", year: "numeric" })
                        : experience.category ?? "Experience"}
                    </p>
                    <Link href={`/experiences/${experience.slug}`} className="lagoon-event-card">
                      <span className="lagoon-event-category">{experience.category ?? "Experience"}</span>
                      <h2>{experience.title}</h2>
                      {experience.location && <p className="lagoon-event-location">{experience.location}</p>}
                      <p className="lagoon-event-summary">{experience.summary}</p>
                      <span className="lagoon-event-link">Read the field note <ArrowUpRight size={16} aria-hidden="true" /></span>
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          </div>
        )}
      </div>
    </PageEntrance>
  );
}

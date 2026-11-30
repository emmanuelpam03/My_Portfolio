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
    <div className="container-site pt-12 pb-24 md:pt-16">
      <header className="grid min-h-[360px] items-end pb-10 md:grid-cols-[1fr_360px]">
        <div>
          <p data-enter className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted">Journal / 02</p>
          <h1 data-enter className="display display-tight text-[clamp(4.25rem,12vw,10rem)] font-semibold">Journey.</h1>
        </div>
        <p data-enter className="mb-3 max-w-[360px] text-[16px] leading-7 text-secondary">
          Conferences, hackathons, workshops, and moments that shape the work.
        </p>
      </header>
      {experiences.length === 0 ? (
        <div className="mt-12 border-y border-border py-16 text-center">
          <p className="display text-[clamp(2.25rem,5vw,4rem)] font-semibold tracking-[-0.05em]">The next chapter is unwritten.</p>
          <p className="mt-3 text-sm text-secondary">New experiences will appear here as they are added.</p>
        </div>
      ) : (
        <div className="mt-12 border-t border-border">
          {experiences.map((experience, index) => (
            <Reveal key={experience.id}>
              <Link
                href={`/experiences/${experience.slug}`}
                className={`group grid gap-5 border-b border-border py-8 md:items-start ${
                  experience.coverUrl || experience.media[0]?.url
                    ? "md:grid-cols-[72px_140px_minmax(0,1fr)_220px_32px]"
                    : "md:grid-cols-[72px_140px_minmax(0,1fr)_32px]"
                }`}
              >
                <p className="font-mono text-[11px] text-muted">0{index + 1}</p>
                <p className="text-[13px] text-muted">
                  {experience.eventDate ? experience.eventDate.toLocaleDateString("en-US", { year: "numeric", month: "short", day: "numeric" }) : experience.category ?? "Experience"}
                </p>
                <div>
                  <h2 className="display text-[clamp(2rem,5vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.055em]">{experience.title}</h2>
                  <p className="mt-4 max-w-[680px] text-sm leading-6 text-secondary">{experience.summary}</p>
                </div>
                {(experience.coverUrl || experience.media[0]?.url) && (
                  <div className="experience-entry-image relative">
                    <Image
                      src={experience.coverUrl ?? experience.media[0]?.url ?? ""}
                      alt={experience.coverAlt ?? experience.media[0]?.alt ?? ""}
                      fill
                      sizes="(max-width: 760px) 100vw, 220px"
                    />
                  </div>
                )}
                <ArrowUpRight className="justify-self-end text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" />
              </Link>
            </Reveal>
          ))}
        </div>
      )}
    </div>
    </PageEntrance>
  );
}

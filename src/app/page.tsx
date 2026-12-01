import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProfile, getPublishedPhotos, getPublishedProjects } from "@/lib/queries/public";
import { projects as initialProjects } from "@/data/projects";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";
import { ProjectGrid } from "@/components/projects/project-grid";
import type { Project } from "@/data/projects";

export default async function Home() {
  const [profile, dbProjects, [journalPhoto]] = await Promise.all([
    getProfile(),
    getPublishedProjects(),
    getPublishedPhotos(0, 1),
  ]);
  const projects: Project[] = dbProjects.length > 0
    ? dbProjects.slice(0, 3).map((project) => ({
        slug: project.slug,
        name: project.title,
        summary: project.summary,
        description: project.description ?? project.summary,
        categories: project.categories.map((category) => category.name),
        technologies: project.technologies.map((item) => item.technology.name),
        status: project.status === "In progress" ? "In progress" as const : "Completed" as const,
        github: project.githubUrl ?? "",
        live: project.liveUrl ?? undefined,
        coverUrl: project.coverUrl ?? project.coverMedia?.secureUrl ?? null,
        coverAlt: project.coverAlt,
      }))
    : !process.env.DATABASE_URL
      ? initialProjects.slice(0, 3)
      : [];
  const name = profile?.name ?? "Emmanuel";
  const portrait = profile?.homePortrait;
  const role = [profile?.role, profile?.secondaryRole].filter(Boolean).join(" · ") ||
    "Full-stack developer · Computer Science student";
  const introduction = profile?.introduction ??
    "I enjoy shaping a rough idea into a polished digital product, from the first question to the final details.";

  return (
    <PageEntrance>
      <div className="lagoon-page lagoon-home">
        <section className="lagoon-home-hero" aria-labelledby="home-title">
          <div className="lagoon-hero-copy">
            <p data-enter className="lagoon-hero-eyebrow">{role}</p>
            <h1 data-enter id="home-title">
              Hi, I&apos;m {name}. <span>I build useful software.</span>
            </h1>
            <p data-enter className="lagoon-hero-intro">{introduction}</p>
            <div data-enter className="lagoon-hero-actions">
              <Link href="/projects" className="lagoon-button lagoon-button-coral">
                Explore my projects <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/about#contact" className="lagoon-button lagoon-button-outline">
                Get in touch
              </Link>
            </div>
          </div>
          {portrait && (
            <figure className="lagoon-home-portrait">
              <Image
                src={portrait.secureUrl}
                alt={profile?.homePortraitAlt || portrait.alt || `Portrait of ${name}`}
                fill
                priority
                sizes="(max-width: 760px) 190px, 300px"
                className="lagoon-portrait-image"
              />
            </figure>
          )}
        </section>

        <section className="lagoon-home-work lagoon-section-wrap" aria-labelledby="home-work-title">
          <header className="lagoon-section-heading">
            <p className="lagoon-kicker">01 / Selected work</p>
            <h2 id="home-work-title">A few things I’ve <span>built.</span></h2>
            <Link href="/projects" className="lagoon-text-link">
              Every project <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </header>
          {projects.length > 0 ? (
            <ProjectGrid projects={projects} showFilters={false} featured />
          ) : (
            <p className="lagoon-empty">Published projects will appear here.</p>
          )}
        </section>

        <section className="lagoon-home-outside" aria-label="Experiences and life offline">
          <div className="lagoon-section-wrap lagoon-outside-inner">
            <Reveal>
              <p className="lagoon-kicker">02 / The road so far</p>
              <h2>Life beyond the <span>laptop.</span></h2>
              <p>Conferences, workshops, and curious detours—each one shaping how I think and build.</p>
              <Link href="/experiences" className="lagoon-button lagoon-button-outline">
                See where I&apos;ve been <ArrowRight size={16} aria-hidden="true" />
              </Link>
            </Reveal>
            <Reveal className="lagoon-outside-photo">
              {journalPhoto ? (
                <Link href="/photos" aria-label="Open the photography journal">
                  <Image src={journalPhoto.url} alt={journalPhoto.alt} fill sizes="(max-width: 700px) 90vw, 440px" />
                  <span>{journalPhoto.caption || journalPhoto.title}</span>
                </Link>
              ) : (
                <Link href="/photos" className="lagoon-outside-note">
                  Life happens away from the screen.
                  <span>Open the photo journal <ArrowUpRight size={15} aria-hidden="true" /></span>
                </Link>
              )}
            </Reveal>
          </div>
        </section>

        <section className="lagoon-home-contact lagoon-section-wrap">
          <p className="lagoon-kicker">03 / A little more</p>
          <h2>Good work starts with a good conversation.</h2>
          <div>
            <Link href="/about" className="lagoon-button lagoon-button-coral">
              A bit about me <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/about#contact" className="lagoon-text-link">Get in touch <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
        </section>
      </div>
    </PageEntrance>
  );
}

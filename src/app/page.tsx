import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProfile, getPublishedPhotos, getPublishedProjects } from "@/lib/queries/public";
import { projects as initialProjects } from "@/data/projects";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";
import { ProjectGrid } from "@/components/projects/project-grid";

export default async function Home() {
  const [profile, published, [journalPhoto]] = await Promise.all([
    getProfile(), getPublishedProjects(), getPublishedPhotos(0, 1),
  ]);
  const featured = published.filter((project) => project.featured);
  const projects = published.length
    ? (featured.length ? featured : published).slice(0, 3).map((project) => ({
        slug: project.slug,
        name: project.title,
        summary: project.summary,
        categories: project.categories.map((category) => category.name),
        technologies: project.technologies.map(({ technology }) => technology.name).sort(),
        status: project.status,
        github: project.githubUrl,
        live: project.liveUrl,
        coverUrl: project.coverUrl ?? project.coverMedia?.secureUrl,
        coverAlt: project.coverAlt,
      }))
    : process.env.DATABASE_URL ? [] : initialProjects.slice(0, 3).map((project) => ({ ...project, technologies: [] }));
  const name = profile?.name ?? "Emmanuel Pam";
  const firstName = name.split(/\s+/)[0];
  const portrait = profile?.homePortrait;
  const initials = name.split(/\s+/).slice(0, 2).map((part) => part[0]).join("");

  return (
    <PageEntrance>
      <div className="editorial-layout">
        <section className="editorial-home-hero" aria-labelledby="home-title">
          <div className="editorial-hero-copy">
            <p data-enter className="editorial-meta">Hey, I&apos;m {firstName}</p>
            <h1 data-enter id="home-title">Building things<br className="editorial-hero-break" /> for the <em>web.</em></h1>
            <p data-enter className="editorial-lead">
              {profile?.introduction || "I'm Emmanuel Pam, a Computer Science student and full-stack developer. I enjoy building web applications, exploring AI, and turning ideas into useful products."}
            </p>
            <div data-enter className="editorial-actions">
              <Link href="/projects" className="editorial-button is-primary">Explore my projects <ArrowRight size={16} aria-hidden="true" /></Link>
              <Link href="/about" className="editorial-button">More about me</Link>
            </div>
            {profile?.availabilityEnabled && (
              <p data-enter className="editorial-availability">{profile.availability || "Open to internship opportunities"}</p>
            )}
          </div>
          {portrait ? (
            <figure className="editorial-hero-portrait" data-enter>
              <Image src={portrait.secureUrl} alt={profile?.homePortraitAlt || portrait.alt || `Portrait of ${name}`} fill preload sizes="(max-width: 760px) 90vw, 405px" />
            </figure>
          ) : (
            <div className="editorial-hero-portrait editorial-portrait-type" data-enter>
              <span className="editorial-portrait-initials" aria-hidden="true">{initials}</span>
              <div>
                <p>{name}</p>
                <p>{profile?.role || "Full-stack developer"}{profile?.location ? ` · ${profile.location}` : ""}</p>
              </div>
            </div>
          )}
        </section>

        <section className="editorial-section editorial-selected" aria-labelledby="home-work-title">
          <header className="editorial-section-header">
            <div>
              <h2 id="home-work-title">Selected Projects</h2>
              <p>Some of the applications I&apos;ve built and what I learned along the way.</p>
            </div>
            <Link href="/projects" className="editorial-link">All projects <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </header>
          <ProjectGrid projects={projects} showFilters={false} featured />
        </section>

        <Reveal className="editorial-section editorial-home-journal">
          <div>
            <h2>Life beyond the laptop.</h2>
            <p>Conferences, workshops, and the things I notice when I step away from the screen.</p>
            <Link href="/experiences" className="editorial-link">Explore experiences <ArrowUpRight size={16} aria-hidden="true" /></Link>
          </div>
          <Link href="/photos" className="editorial-journal-link">
            {journalPhoto && (
              <span className="editorial-media">
                <Image src={journalPhoto.url} alt={journalPhoto.alt} fill sizes="(max-width: 760px) 100vw, 540px" />
              </span>
            )}
            <span className="editorial-link">Open the photo journal <ArrowUpRight size={16} aria-hidden="true" /></span>
          </Link>
        </Reveal>
      </div>
    </PageEntrance>
  );
}

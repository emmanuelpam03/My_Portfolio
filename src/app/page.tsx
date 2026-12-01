import Image from "next/image";
import Link from "next/link";
import { ArrowDown, ArrowUpRight } from "lucide-react";
import { getProfile, getPublishedExperiences, getPublishedPhotos, getPublishedProjects } from "@/lib/queries/public";
import { projects as initialProjects } from "@/data/projects";
import { AboutContent } from "@/components/layout/about-content";
import { PageEntrance } from "@/components/motion/page-entrance";
import { ExperienceList } from "@/components/experiences/experience-list";
import { ProjectGrid } from "@/components/projects/project-grid";

export default async function Home() {
  const [profile, published, experiences, [journalPhoto]] = await Promise.all([
    getProfile(), getPublishedProjects(), getPublishedExperiences(), getPublishedPhotos(0, 1),
  ]);
  const projects = published.length
    ? [...published.filter((project) => project.featured), ...published.filter((project) => !project.featured)].map((project) => ({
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
    : process.env.DATABASE_URL ? [] : initialProjects.map((project) => ({ ...project, technologies: [] }));
  const name = profile?.name ?? "Emmanuel Pam";
  const portrait = profile?.homePortrait;
  const initials = name.trim().split(/\s+/).slice(0, 2).map((part) => part[0]).join("");
  const byline = [profile?.role || "Full-stack developer", profile?.location].filter(Boolean).join(" · ");

  return (
    <PageEntrance>
      <div className="editorial-layout editorial-home">
        <section className="editorial-home-hero" aria-labelledby="home-title">
          <div className="editorial-home-identity" data-enter>
            <span className="editorial-home-avatar">
              {portrait ? (
                <Image src={portrait.secureUrl} alt={profile?.homePortraitAlt || portrait.alt || ""} fill preload sizes="56px" />
              ) : (
                <span aria-hidden="true">{initials}</span>
              )}
            </span>
            <div>
              <p className="editorial-home-name">{name}</p>
              <p className="editorial-meta">{byline}</p>
            </div>
          </div>
          <h1 data-enter id="home-title">Building things for the <em>web.</em></h1>
          <p data-enter className="editorial-lead">
            {profile?.introduction || "I'm Emmanuel Pam, a Computer Science student and full-stack developer. I enjoy building web applications, exploring AI, and turning ideas into useful products."}
          </p>
          <div data-enter className="editorial-actions">
            <a href="#projects" className="editorial-button is-primary">Explore my projects <ArrowDown size={16} aria-hidden="true" /></a>
            <a href="#about" className="editorial-button">More about me</a>
          </div>
          {profile?.availabilityEnabled && (
            <p data-enter className="editorial-availability">{profile.availability || "Open to internship opportunities"}</p>
          )}
        </section>

        <section id="projects" tabIndex={-1} className="editorial-home-section" aria-labelledby="home-work-title">
          <header className="editorial-section-header">
            <div>
              <h2 id="home-work-title">Projects</h2>
              <p>Some of the applications I&apos;ve built and what I learned along the way.</p>
            </div>
          </header>
          <ProjectGrid projects={projects} embedded />
        </section>

        <section id="experiences" tabIndex={-1} className="editorial-home-section" aria-labelledby="home-experiences-title">
          <header className="editorial-section-header">
            <div>
              <h2 id="home-experiences-title">Experiences</h2>
              <p>Events, opportunities, and moments that have helped me grow.</p>
            </div>
          </header>
          <ExperienceList items={experiences} embedded />
        </section>

        <div id="about" tabIndex={-1} className="editorial-home-section">
          <AboutContent profile={profile} projects={published} embedded />
        </div>

        <section className="editorial-home-section editorial-home-journal" aria-labelledby="home-journal-title">
          <div>
            <h2 id="home-journal-title">Life, offline.</h2>
            <p>Places, people, and little moments worth remembering.</p>
          </div>
          <Link href="/photos" className="editorial-journal-link">
            {journalPhoto && (
              <span className="editorial-media">
                <Image src={journalPhoto.url} alt={journalPhoto.alt} fill sizes="(max-width: 760px) 95vw, 540px" />
              </span>
            )}
            <span className="editorial-link">Open the photo journal <ArrowUpRight size={16} aria-hidden="true" /></span>
          </Link>
        </section>
      </div>
    </PageEntrance>
  );
}

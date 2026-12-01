import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProfile, getPublishedExperiences, getPublishedProjects } from "@/lib/queries/public";
import { projects as initialProjects } from "@/data/projects";
import { AboutContent } from "@/components/layout/about-content";
import { PageEntrance } from "@/components/motion/page-entrance";
import { ExperienceList } from "@/components/experiences/experience-list";
import { ProjectGrid } from "@/components/projects/project-grid";

export default async function Home() {
  const [profile, published, experiences] = await Promise.all([
    getProfile(), getPublishedProjects(), getPublishedExperiences(),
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
  const byline = [
    profile?.role || "Full-stack developer",
    profile?.secondaryRole || "Computer Science student",
    profile?.location,
  ].filter(Boolean).join(" · ");

  return (
    <PageEntrance>
      <div className="editorial-layout editorial-home">
        <section className="editorial-home-hero" aria-labelledby="home-title">
          <div className="editorial-home-identity" data-enter>
            {portrait && (
              <span className="editorial-home-avatar">
                <Image src={portrait.secureUrl} alt={profile?.homePortraitAlt || portrait.alt || ""} fill preload sizes="56px" />
              </span>
            )}
            <div>
              <h1 id="home-title">{name}</h1>
              <p className="editorial-meta">{byline}</p>
            </div>
          </div>
          <p data-enter className="editorial-lead">
            {profile?.introduction || "I'm a Computer Science student. I build full-stack web applications and explore practical uses of AI."}
          </p>
          <div data-enter className="editorial-home-actions">
            <Link href="#projects" className="editorial-button is-primary">
              Selected work <ArrowRight size={16} aria-hidden="true" />
            </Link>
            <Link href="/about#contact" className="editorial-link">
              Contact <ArrowUpRight size={16} aria-hidden="true" />
            </Link>
          </div>
          {profile?.availabilityEnabled && (
            <p data-enter className="editorial-availability">{profile.availability || "Open to internship opportunities"}</p>
          )}
        </section>

        <section id="projects" tabIndex={-1} className="editorial-home-section" aria-labelledby="home-work-title">
          <header className="editorial-section-header">
            <h2 id="home-work-title">Projects</h2>
          </header>
          <ProjectGrid projects={projects} embedded />
        </section>

        <section id="experiences" tabIndex={-1} className="editorial-home-section" aria-labelledby="home-experiences-title">
          <header className="editorial-section-header">
            <h2 id="home-experiences-title">Experiences</h2>
          </header>
          <ExperienceList items={experiences} embedded />
        </section>

        <div id="about" tabIndex={-1} className="editorial-home-section">
          <AboutContent profile={profile} embedded />
        </div>
      </div>
    </PageEntrance>
  );
}

import Image from "next/image";
import Link from "next/link";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProfile, getPublishedPhotos, getPublishedProjects } from "@/lib/queries/public";
import { getPortfolioTechStack } from "@/lib/portfolio-tech-stack";
import { projects as initialProjects } from "@/data/projects";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";

type HomeProject = {
  name: string;
  description: string;
  category: string;
  slug: string;
  coverUrl?: string | null;
  coverAlt?: string | null;
};

function OrbitMark() {
  return (
    <div className="lagoon-orbit lagoon-orbit-home" aria-hidden="true">
      <svg viewBox="0 0 200 200">
        <defs>
          <path id="lagoon-orbit-text" d="M100 100m0 80a80 80 0 1 1 0-160a80 80 0 1 1 0 160" />
        </defs>
        <circle cx="100" cy="100" r="100" />
        <text>
          <textPath href="#lagoon-orbit-text" startOffset="50%" textAnchor="middle">
            FULL-STACK
          </textPath>
        </text>
      </svg>
    </div>
  );
}

export default async function Home() {
  const [profile, dbProjects, photos] = await Promise.all([
    getProfile(),
    getPublishedProjects(),
    getPublishedPhotos(0, 2),
  ]);
  const projects: HomeProject[] = dbProjects.length > 0
    ? dbProjects.slice(0, 3).map((project) => ({
        name: project.title,
        description: project.description ?? project.summary,
        category: project.categories[0]?.name ?? "Project",
        slug: project.slug,
        coverUrl: project.coverUrl ?? project.coverMedia?.secureUrl ?? null,
        coverAlt: project.coverAlt,
      }))
    : !process.env.DATABASE_URL
      ? initialProjects.slice(0, 3).map((project) => ({
          name: project.name,
          description: project.description,
          category: project.categories[0] ?? "Project",
          slug: project.slug,
        }))
      : [];
  const projectTechnologies = dbProjects.flatMap((project) =>
    project.technologies.map((item) => item.technology.name),
  );
  const technologies = profile?.techStack?.length
    ? profile.techStack
    : getPortfolioTechStack(projectTechnologies, initialProjects.flatMap((project) => project.technologies));
  const portrait = photos[0];
  const journalPhoto = photos[1];
  const name = profile?.name ?? "Emmanuel";
  const introduction = profile?.introduction ??
    `Full-stack developer and Computer Science student at ${profile?.university ?? "Middlesex University Mauritius"}. I enjoy shaping a rough idea into a polished digital product.`;

  return (
    <PageEntrance>
      <div className="lagoon-page lagoon-home">
        <section className="lagoon-home-hero" aria-labelledby="home-title">
          <div className="lagoon-hero-circle lagoon-hero-circle-large" aria-hidden="true" />
          <div className="lagoon-hero-circle lagoon-hero-circle-small" aria-hidden="true" />
          <div className="lagoon-portrait">
            {portrait ? (
              <Image
                src={portrait.url}
                alt={portrait.alt}
                fill
                priority
                sizes="(max-width: 700px) 68vw, 320px"
                className="lagoon-portrait-image"
              />
            ) : (
              <span className="lagoon-portrait-monogram" aria-hidden="true">
                {name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}
              </span>
            )}
            {portrait && (portrait.caption || portrait.title) && (
              <span className="lagoon-portrait-caption">{portrait.caption || portrait.title}</span>
            )}
          </div>
          <OrbitMark />

          <div className="lagoon-hero-copy">
            <p data-enter className="lagoon-hero-eyebrow">
              Hello, I&apos;m {name}
            </p>
            <h1 data-enter id="home-title">
              Better questions. <span>Better software.</span>
            </h1>
            <p data-enter className="lagoon-hero-intro">{introduction}</p>
            <div data-enter className="lagoon-hero-actions">
              <Link href="/projects" className="lagoon-button lagoon-button-coral">
                Explore my work <ArrowRight size={17} aria-hidden="true" />
              </Link>
              <Link href="/photos" className="lagoon-button lagoon-button-outline">
                Life, off-screen
              </Link>
            </div>
          </div>

          {technologies.length > 0 && (
            <div className="lagoon-tech-strip">
              <p className="lagoon-tech-label">My tech stack</p>
              <div
                className="lagoon-tech-viewport"
                role="region"
                aria-label="Technologies used across my projects"
                tabIndex={0}
              >
                <div className="lagoon-tech-track">
                  {[0, 1].map((copy) => (
                    <ul
                      key={copy}
                      className="lagoon-tech-list"
                      aria-hidden={copy === 1 ? true : undefined}
                      aria-label={copy === 0 ? "Project technologies" : undefined}
                    >
                      {technologies.map((technology) => (
                        <li key={technology}>
                          {technology}
                          <span className="lagoon-tech-dot" aria-hidden="true">·</span>
                        </li>
                      ))}
                    </ul>
                  ))}
                </div>
              </div>
            </div>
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
            <div className="lagoon-home-projects">
              {projects.map((project, index) => (
                <Reveal key={project.slug}>
                  <Link href={`/projects/${project.slug}`} className={`lagoon-home-project lagoon-project-tone-${index % 3}`}>
                    <span className="lagoon-project-meta">0{index + 1} / {project.category}</span>
                    <span className="lagoon-project-name">{project.name}</span>
                    <span className="lagoon-project-summary">{project.description}</span>
                    {project.coverUrl && (
                      <span className="lagoon-project-cover">
                        <Image src={project.coverUrl} alt={project.coverAlt || `${project.name} project cover`} fill sizes="(max-width: 760px) 100vw, 40vw" />
                      </span>
                    )}
                    <ArrowUpRight className="lagoon-project-arrow" size={22} aria-hidden="true" />
                  </Link>
                </Reveal>
              ))}
            </div>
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

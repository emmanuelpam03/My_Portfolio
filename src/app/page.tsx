import Image from "next/image";
import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { getProfile, getPublishedExperiences, getPublishedPhotos, getPublishedProjects } from "@/lib/queries/public";
import { projects as initialProjects } from "@/data/projects";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";

type HomeProject = {
  name: string;
  description: string;
  category: string;
  slug: string;
  coverUrl?: string | null;
};

export default async function Home() {
  const [profile, dbProjects, experiences, photos] = await Promise.all([
    getProfile(),
    getPublishedProjects(),
    getPublishedExperiences(),
    getPublishedPhotos(),
  ]);
  const projects: HomeProject[] = dbProjects.length > 0
    ? dbProjects.slice(0, 3).map((project) => ({
        name: project.title,
        description: project.description ?? project.summary,
        category: project.categories[0]?.name ?? "Project",
        slug: project.slug,
        coverUrl: project.coverUrl,
      }))
    : !process.env.DATABASE_URL
      ? initialProjects.slice(0, 3).map((project) => ({
          name: project.name,
          description: project.description,
          category: project.categories[0] ?? "Project",
          slug: project.slug,
        }))
      : [];

  return (
    <PageEntrance>
      <div>
        <section className="container-site home-intro">
          <div className="home-intro-main">
            <p data-enter className="eyebrow">
              <span className="eyebrow-mark" aria-hidden="true" />
              {profile?.role ?? "Full-stack developer"} <span aria-hidden="true">/</span> {profile?.location ?? "Mauritius"}
            </p>
            <h1 data-enter className="home-title">
              I&apos;m Emmanuel.
              <span>I build useful software.</span>
            </h1>
          </div>
          <div data-enter className="home-intro-aside">
            <p className="home-intro-copy">
              {profile?.introduction ??
                "I enjoy building useful software, learning new technologies, and documenting my journey as a developer."}
            </p>
            <p className="home-intro-meta">
              {profile?.secondaryRole ?? "Computer Science student"} · {profile?.university ?? "Middlesex University Mauritius"}
            </p>
            {profile?.availabilityEnabled && profile.availability && (
              <p className="availability-note"><span aria-hidden="true" />{profile.availability}</p>
            )}
            <Link href="/projects" className="text-link home-work-link">
              Explore my work <ArrowDownRight size={16} aria-hidden="true" />
            </Link>
          </div>
          <div className="home-thread" aria-label="Three parts of my journey">
            <Link href="/projects"><span>01</span> Build</Link>
            <Link href="/experiences"><span>02</span> Learn</Link>
            <Link href="/photos"><span>03</span> Notice</Link>
          </div>
        </section>

        <section className="container-site work-section" aria-labelledby="selected-work">
          <Reveal className="section-heading">
            <div>
              <p className="eyebrow">01 <span>/</span> Build</p>
              <h2 id="selected-work" className="section-title">Things I&apos;ve been making</h2>
            </div>
            <Link href="/projects" className="text-link section-heading-link">
              All projects <ArrowUpRight size={15} aria-hidden="true" />
            </Link>
          </Reveal>

          {projects.length > 0 ? (
            <div className="work-list">
              {projects.map((project, index) => (
                <Reveal key={project.slug}>
                  <article className="work-entry">
                    <Link href={`/projects/${project.slug}`} className="work-entry-link">
                      <div className="work-entry-number">0{index + 1}</div>
                      <div className="work-entry-body">
                        <div className="work-entry-titleline">
                          <h3>{project.name}</h3>
                          <span className="work-entry-category">{project.category}</span>
                        </div>
                        <p>{project.description}</p>
                      </div>
                      {project.coverUrl ? (
                        <div className="work-entry-image">
                          <Image
                            src={project.coverUrl}
                            alt={`${project.name} project`}
                            width={720}
                            height={450}
                            sizes="(max-width: 760px) 100vw, 36vw"
                          />
                        </div>
                      ) : (
                        <span className="work-entry-arrow" aria-hidden="true">
                          <ArrowUpRight size={19} />
                        </span>
                      )}
                    </Link>
                  </article>
                </Reveal>
              ))}
            </div>
          ) : (
            <p className="editorial-empty">Projects will appear here as they&apos;re published.</p>
          )}
        </section>

        <section className="journey-section" aria-label="Learning and noticing">
          <div className="container-site journey-grid">
            <Reveal className="journey-note">
              <p className="eyebrow">02 <span>/</span> Learn</p>
              <h2>Outside the code, the story keeps going.</h2>
              <p>Conferences, workshops, and moments that shape how I think about building.</p>
              {experiences.length > 0 ? (
                <div className="journey-latest">
                  <p className="journey-latest-label">Latest note</p>
                  <Link href={`/experiences/${experiences[0].slug}`} className="text-link">
                    {experiences[0].title} <ArrowUpRight size={15} aria-hidden="true" />
                  </Link>
                </div>
              ) : (
                <Link href="/experiences" className="text-link journey-quiet-link">
                  Read about experiences <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              )}
            </Reveal>

            <Reveal className="noticing-note">
              <div className="noticing-note-top">
                <p className="eyebrow">03 <span>/</span> Notice</p>
                <Link href="/photos" className="text-link">
                  Photography <ArrowUpRight size={15} aria-hidden="true" />
                </Link>
              </div>
              {photos.length > 0 ? (
                <Link href="/photos" className="noticing-photo">
                  <Image
                    src={photos[0].url}
                    alt={photos[0].alt}
                    width={800}
                    height={520}
                    sizes="(max-width: 760px) 100vw, 48vw"
                  />
                  {(photos[0].caption || photos[0].title) && (
                    <span>{photos[0].caption || photos[0].title}</span>
                  )}
                </Link>
              ) : (
                <div className="noticing-copy">
                  <p className="editorial">A place for the things I notice away from a screen.</p>
                  <Link href="/photos" className="text-link">See the photo journal <ArrowUpRight size={15} aria-hidden="true" /></Link>
                </div>
              )}
            </Reveal>
          </div>
        </section>

        <section className="container-site closing-note">
          <Reveal className="closing-note-inner">
            <p className="eyebrow">A good place to start</p>
            <h2>Curious about what I&apos;m working on?</h2>
            <div className="closing-links">
              <Link href="/about" className="text-link">A little about me <ArrowUpRight size={15} aria-hidden="true" /></Link>
              <a href={profile?.email ? `mailto:${profile.email}` : "/about#contact"} className="text-link">Get in touch <ArrowUpRight size={15} aria-hidden="true" /></a>
            </div>
          </Reveal>
        </section>
      </div>
    </PageEntrance>
  );
}

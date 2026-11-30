import Image from "next/image";
import Link from "next/link";
import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { ArrowRight, ArrowUpRight } from "lucide-react";
import { getProfile, getPublishedPhotos, getPublishedProjects } from "@/lib/queries/public";
import { getPortfolioTechStack } from "@/lib/portfolio-tech-stack";
import { projects as initialProjects } from "@/data/projects";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "About",
  description: "About Emmanuel Pam, a full-stack developer and Computer Science student.",
};

export default async function AboutPage() {
  "use cache";
  cacheLife("hours");
  cacheTag("about-page");

  const [profile, photos, publishedProjects] = await Promise.all([
    getProfile(),
    getPublishedPhotos(),
    getPublishedProjects(),
  ]);
  const portrait = photos[0];
  const projectTechnologies = publishedProjects.flatMap((project) =>
    project.technologies.map((item) => item.technology.name),
  );
  const technologies = profile?.techStack?.length
    ? profile.techStack
    : getPortfolioTechStack(projectTechnologies, initialProjects.flatMap((project) => project.technologies));
  const aboutParagraphs = (profile?.about ?? "").split(/\n+/).map((text) => text.trim()).filter(Boolean);
  const [aboutIntroduction, ...aboutBodyParagraphs] = aboutParagraphs;
  const name = profile?.name ?? "Emmanuel";

  return (
    <PageEntrance>
      <div className="lagoon-page lagoon-about-page lagoon-section-wrap">
        <section className="lagoon-about-hero">
          <Reveal className="lagoon-about-portrait">
            {portrait ? (
              <Image
                src={portrait.url}
                alt={portrait.alt}
                fill
                priority
                sizes="(max-width: 760px) 90vw, 420px"
                className="lagoon-portrait-image"
              />
            ) : (
              <span className="lagoon-about-monogram" aria-hidden="true">
                {name.split(/\s+/).map((part) => part[0]).slice(0, 2).join("")}
              </span>
            )}
            {portrait && (portrait.caption || portrait.title) && (
              <span className="lagoon-about-photo-caption">{portrait.caption || portrait.title}</span>
            )}
          </Reveal>

          <div className="lagoon-about-copy">
            <h1 data-enter>Hi, I&apos;m <span>{name}.</span></h1>
            <p data-enter className="lagoon-about-intro">{aboutIntroduction ?? "Curious by default, I enjoy learning how things work and making them useful for someone else."}</p>
            {aboutBodyParagraphs.map((paragraph, index) => (
              <p key={`${index}-${paragraph.slice(0, 18)}`} className="lagoon-about-body">{paragraph}</p>
            ))}
            {profile?.currentInterests && (
              <p className="lagoon-about-interests">
                <span>Currently exploring</span>{profile.currentInterests}
              </p>
            )}
            {technologies.length > 0 && (
              <div className="lagoon-about-stack" aria-label="My tech stack">
                {technologies.slice(0, 10).map((technology, index) => (
                  <span key={technology} className={index === 3 ? "is-coral" : ""}>{technology}</span>
                ))}
              </div>
            )}
            <Link href="/about#contact" className="lagoon-button lagoon-button-outline">
              Get in touch <ArrowRight size={16} aria-hidden="true" />
            </Link>
          </div>
        </section>

        <section id="contact" className="lagoon-about-contact" aria-labelledby="about-contact-title">
          <div>
            <p className="lagoon-kicker">Say hello</p>
            <h2 id="about-contact-title">Let&apos;s make something useful.</h2>
          </div>
          <div className="lagoon-about-contact-links">
            {profile?.email && <a href={`mailto:${profile.email}`}>Email <ArrowUpRight size={16} aria-hidden="true" /></a>}
            <a href={profile?.githubUrl ?? "https://github.com/emmanuelpam03"} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>
            {profile?.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
        </section>
      </div>
    </PageEntrance>
  );
}

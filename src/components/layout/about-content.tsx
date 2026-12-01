import Image from "next/image";
import { ArrowUpRight } from "lucide-react";
import type { getProfile, getPublishedProjects } from "@/lib/queries/public";
import { getPortfolioTechStack } from "@/lib/portfolio-tech-stack";
import { projects as initialProjects } from "@/data/projects";
import { Reveal } from "@/components/motion/reveal";

const skillGroups = [
  { label: "Frontend", match: /react|next\.|vue|angular|svelte|tailwind|css|html|gsap|javascript|typescript|framer/i },
  { label: "Backend", match: /node|express|fastapi|django|laravel|spring|php|python|rest|websocket|graphql|auth|\.net/i },
  { label: "Databases", match: /postgres|mysql|sqlite|redis|mongodb|supabase|neon|prisma|drizzle|sql/i },
  { label: "AI and Tools", match: /./ },
];

export function AboutContent({ profile, projects, embedded = false }: {
  profile: Awaited<ReturnType<typeof getProfile>>;
  projects: Awaited<ReturnType<typeof getPublishedProjects>>;
  embedded?: boolean;
}) {
  const Title = embedded ? "h2" : "h1";
  const SectionTitle = embedded ? "h3" : "h2";
  const SkillTitle = embedded ? "h4" : "h3";
  const skills = profile?.techStack?.length
    ? profile.techStack
    : getPortfolioTechStack(projects.flatMap((project) => project.technologies.map((item) => item.technology.name)), initialProjects.flatMap((project) => project.technologies));
  const groups = skillGroups.map(({ label }, index) => ({
    label,
    skills: skills.filter((skill) => skillGroups.findIndex(({ match }) => match.test(skill)) === index),
  })).filter((group) => group.skills.length);
  const name = profile?.name || "Emmanuel Pam";
  const biography = (profile?.about ?? "").split(/\n+/).map((text) => text.trim()).filter(Boolean);
  const portrait = profile?.aboutPortrait;

  return (
    <>
      <section className={portrait ? "editorial-about has-portrait" : "editorial-about"} aria-labelledby="about-title">
        {portrait && (
          <figure className="editorial-about-portrait" data-enter>
            <Image src={portrait.secureUrl} alt={profile?.aboutPortraitAlt || portrait.alt || `Portrait of ${name}`} fill loading={embedded ? "lazy" : "eager"} sizes="(max-width: 760px) 90vw, 420px" />
          </figure>
        )}
        <div className="editorial-about-copy editorial-prose">
          <header className="editorial-page-header">
            {!embedded && <p data-enter className="editorial-meta">About</p>}
            <Title id="about-title" data-enter>{embedded ? "About" : name}</Title>
            {profile?.role && <p data-enter>{profile.role}{profile.location ? ` · ${profile.location}` : ""}</p>}
          </header>
          {(biography.length ? biography : ["Curious by default, I enjoy learning how things work and making them useful for someone else."]).map((paragraph, index) => <p key={index}>{paragraph}</p>)}
          {(profile?.degree || profile?.university || profile?.currentInterests) && (
            <dl className="editorial-about-facts">
              {(profile?.degree || profile?.university) && (
                <div><dt>Education</dt><dd>{[profile.degree, profile.university].filter(Boolean).join(" · ")}{profile.graduationYear ? ` · Class of ${profile.graduationYear}` : ""}</dd></div>
              )}
              {profile?.currentInterests && <div><dt>Currently exploring</dt><dd>{profile.currentInterests}</dd></div>}
            </dl>
          )}
        </div>
      </section>

      <Reveal className="editorial-section editorial-about-skills">
        <SectionTitle>Technical skills</SectionTitle>
        <div className="editorial-skills">
          {groups.map((group) => (
            <div key={group.label}>
              <SkillTitle>{group.label}</SkillTitle>
              <ul>{group.skills.map((skill) => <li key={skill}>{skill}</li>)}</ul>
            </div>
          ))}
        </div>
      </Reveal>

      {!embedded && (
        <section id="contact" className="editorial-section editorial-about-contact" aria-labelledby="contact-title">
          <h2 id="contact-title">Get in touch.</h2>
          <div className="editorial-actions">
            {profile?.email && <a className="editorial-link" href={`mailto:${profile.email}`}>Email <ArrowUpRight size={16} aria-hidden="true" /></a>}
            <a className="editorial-link" href={profile?.githubUrl || "https://github.com/emmanuelpam03"} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>
            {profile?.linkedinUrl && <a className="editorial-link" href={profile.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </div>
        </section>
      )}
    </>
  );
}

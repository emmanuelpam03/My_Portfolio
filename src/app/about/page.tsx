import type { Metadata } from "next";
import { getProfile } from "@/lib/queries/public";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";

export const metadata: Metadata = {
  title: "About",
  description: "About Emmanuel Pam, a full-stack developer and Computer Science student.",
};

export default async function AboutPage() {
  const profile = await getProfile();
  return (
    <PageEntrance>
    <div className="container-site pt-12 pb-24 md:pt-16">
      <header className="grid min-h-[420px] items-end pb-12 md:grid-cols-[220px_1fr]">
        <p data-enter className="mb-5 font-mono text-[11px] uppercase tracking-[0.16em] text-muted md:mb-3">Profile / 05</p>
        <h1 data-enter className="display display-tight text-[clamp(4.25rem,11vw,9.5rem)] font-semibold">
          Curious by<br />default.
        </h1>
      </header>
      <Reveal className="grid gap-12 border-t border-border pt-12 md:grid-cols-[220px_1fr]">
        <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-muted">A little context</p>
        <div className="max-w-[760px]">
          <p className="editorial text-[clamp(2.25rem,5vw,4.75rem)] leading-[1]">
            Building useful software and learning how things work.
          </p>
          <div className="mt-10 space-y-6 text-[16px] leading-8 text-secondary">
            <p>
              I&apos;m {profile?.name ?? "Emmanuel Pam"}, a Computer Science student at {profile?.university ?? "Middlesex University Mauritius"}
              {" "}and a full-stack developer based in {profile?.location ?? "Mauritius"}.
            </p>
            <p>
              I enjoy building practical web applications, working with authentication and
              application security, experimenting with real-time systems, and learning about AI
              agents, retrieval-augmented generation, relational databases, and vector search.
            </p>
            <p>
              This portfolio documents projects and developer experiences as I continue learning.
            </p>
          </div>
          <section className="mt-16 border-t border-border pt-8" aria-labelledby="education">
            <h2 id="education" className="text-[21px] font-semibold">Education</h2>
            <div className="mt-5 border-l border-border pl-5">
              <p className="font-medium text-primary">BSc Computer Science</p>
              <p className="mt-1 text-sm text-secondary">{profile?.university ?? "Middlesex University Mauritius"}</p>
              <p className="mt-2 text-[13px] text-muted">Expected graduation: {profile?.graduationYear ?? 2028}</p>
            </div>
          </section>
          <section id="contact" className="mt-12 border-t border-border pt-8 scroll-mt-24" aria-labelledby="contact-heading">
            <h2 id="contact-heading" className="text-[21px] font-semibold">Contact</h2>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <a href={profile?.githubUrl ?? "https://github.com/emmanuelpam03"} target="_blank" rel="noreferrer" className="text-secondary underline decoration-border underline-offset-4 hover:text-primary">
                GitHub
              </a>
              {profile?.linkedinUrl && (
                <a href={profile.linkedinUrl} target="_blank" rel="noreferrer" className="text-secondary underline decoration-border underline-offset-4 hover:text-primary">
                  LinkedIn
                </a>
              )}
              {profile?.email && (
                <a href={`mailto:${profile.email}`} className="text-secondary underline decoration-border underline-offset-4 hover:text-primary">
                  Email
                </a>
              )}
            </div>
          </section>
        </div>
      </Reveal>
    </div>
    </PageEntrance>
  );
}

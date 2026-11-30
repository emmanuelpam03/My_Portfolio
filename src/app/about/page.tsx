import type { Metadata } from "next";
import { getProfile } from "@/lib/queries/public";

export const metadata: Metadata = {
  title: "About",
  description: "About Emmanuel Pam, a full-stack developer and Computer Science student.",
};

export default async function AboutPage() {
  const profile = await getProfile();
  return (
    <div className="container-site pt-16 md:pt-20">
      <div className="grid gap-12 md:grid-cols-[220px_1fr]">
        <aside>
          <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-secondary">About</p>
        </aside>
        <div className="container-reading mx-0">
          <h1 className="editorial text-[36px] font-semibold leading-[1.12] md:text-[48px]">
            Building useful software and learning how things work.
          </h1>
          <div className="mt-8 space-y-6 text-[16px] leading-7 text-secondary">
            <p>
              I'm {profile?.name ?? "Emmanuel Pam"}, a Computer Science student at {profile?.university ?? "Middlesex University Mauritius"}
              and a full-stack developer based in {profile?.location ?? "Mauritius"}.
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
          <section className="mt-12 border-t border-border pt-8" aria-labelledby="education">
            <h2 id="education" className="text-[21px] font-semibold">Education</h2>
            <div className="mt-5 border-l border-border pl-5">
              <p className="font-medium text-primary">BSc Computer Science</p>
              <p className="mt-1 text-sm text-secondary">{profile?.university ?? "Middlesex University Mauritius"}</p>
              <p className="mt-2 text-[13px] text-muted">Expected graduation: {profile?.graduationYear ?? 2028}</p>
            </div>
          </section>
          <section className="mt-12 border-t border-border pt-8" aria-labelledby="contact">
            <h2 id="contact" className="text-[21px] font-semibold">Contact</h2>
            <div className="mt-5 flex flex-wrap gap-x-6 gap-y-3 text-sm">
              <a href="https://github.com/emmanuelpam03" target="_blank" rel="noreferrer" className="text-secondary underline decoration-border underline-offset-4 hover:text-primary">
                GitHub
              </a>
              <span className="text-muted">Email to be configured in the CMS</span>
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}

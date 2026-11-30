import Link from "next/link";
import { ArrowDownRight, ArrowUpRight } from "lucide-react";
import { getProfile, getPublishedProjects, getPublishedExperiences } from "@/lib/queries/public";
import { PageEntrance } from "@/components/motion/page-entrance";
import { Reveal } from "@/components/motion/reveal";

export default async function Home() {
  const [profile, dbProjects, experiences] = await Promise.all([
    getProfile(),
    getPublishedProjects(),
    getPublishedExperiences(),
  ]);
  const projects = dbProjects.length > 0
    ? dbProjects.slice(0, 3).map((project) => ({
        name: project.title,
        description: project.description ?? project.summary,
        category: project.categories[0]?.name ?? "Project",
        slug: project.slug,
        coverUrl: project.coverUrl,
      }))
    : [
        ["Linky", "Real-time conversations, private spaces, and live communication.", "Full-Stack", "linky", null],
        ["Forge", "Conversational AI and tools for an agent-first experience.", "AI / Full-Stack", "forge", null],
        ["Clothing E-Commerce", "A complete store for products, accounts, carts, and orders.", "Full-Stack", "clothing-e-commerce-platform", null],
      ].map(([name, description, category, slug, coverUrl]) => ({ name, description, category, slug, coverUrl }));

  return (
    <PageEntrance>
      <div className="overflow-hidden">
        <section className="container-site pt-12 pb-20 md:min-h-[calc(100vh-76px)] md:pb-12">
          <div className="grid min-h-[620px] items-end gap-10 md:grid-cols-[minmax(0,1.35fr)_minmax(280px,.65fr)]">
            <div>
              <p data-enter className="mb-8 flex items-center gap-3 text-[12px] font-medium uppercase tracking-[0.16em] text-secondary">
                <span className="size-2 rounded-full bg-accent" />
                {profile?.role ?? "Full-stack developer"} · {profile?.location ?? "Mauritius"}
              </p>
              <h1 data-enter className="display display-tight max-w-[980px] text-[clamp(4.25rem,11vw,8.5rem)] font-semibold uppercase">
                I build
                <span className="block text-accent">digital things.</span>
              </h1>
            </div>
            <div data-enter className="pb-2 md:pb-10">
              <p className="max-w-[420px] text-[17px] leading-7 text-secondary">
                {profile?.introduction ??
                  "I'm Emmanuel Pam, a Computer Science student and full-stack developer building practical web applications and learning how software works from end to end."}
              </p>
              <p className="mt-4 text-[13px] text-muted">
                Studying at {profile?.university ?? "Middlesex University Mauritius"} · 2028
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <Link href="/projects" className="group inline-flex h-12 items-center gap-3 rounded-full bg-accent px-5 text-sm font-medium text-[var(--accent-foreground)]">
                  Explore work
                  <ArrowDownRight size={16} className="transition-transform duration-200 group-hover:translate-x-1 group-hover:translate-y-1" />
                </Link>
                <Link href="/about" className="inline-flex h-12 items-center rounded-full border border-border px-5 text-sm font-medium text-primary hover:border-[var(--strong-border)]">
                  About me
                </Link>
              </div>
            </div>
          </div>
        </section>

        <section className="container-site border-t border-border py-24 md:py-32" aria-labelledby="selected-projects">
          <Reveal className="mb-12 flex items-end justify-between gap-6">
            <div>
              <p className="mb-4 text-[12px] font-medium uppercase tracking-[0.16em] text-muted">01 / Selected work</p>
              <h2 id="selected-projects" className="display text-[clamp(3.25rem,8vw,6.5rem)] font-semibold tracking-[-0.06em]">
                Built to use.
              </h2>
            </div>
            <Link href="/projects" className="group hidden items-center gap-2 text-sm text-secondary sm:flex">
              All projects
              <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" />
            </Link>
          </Reveal>

          <div className="space-y-24 md:space-y-32">
            {projects.map((project, index) => (
              <Reveal key={project.slug}>
                <article className={`grid items-center gap-8 md:grid-cols-12 ${index % 2 === 1 ? "md:text-right" : ""}`}>
                  <div className={`md:col-span-7 ${index % 2 === 1 ? "md:col-start-6" : ""}`}>
                    <Link href={`/projects/${project.slug}`} className="group block">
                      <div className="relative aspect-[16/10] overflow-hidden rounded-[3px] border border-border bg-surface-secondary">
                        {project.coverUrl ? (
                          // eslint-disable-next-line @next/next/no-img-element
                          <img src={project.coverUrl} alt={`${project.name} application preview`} className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
                        ) : (
                          <div className="absolute inset-5 overflow-hidden rounded-[2px] border border-border bg-surface shadow-[0_24px_60px_rgba(0,0,0,0.12)] transition-transform duration-500 group-hover:-translate-y-1">
                            <div className="flex h-9 items-center border-b border-border px-3">
                              <div className="flex gap-1.5">
                                <span className="size-2 rounded-full bg-border" />
                                <span className="size-2 rounded-full bg-border" />
                                <span className="size-2 rounded-full bg-border" />
                              </div>
                            </div>
                            <div className="grid h-[calc(100%-36px)] grid-cols-[18%_82%]">
                              <div className="border-r border-border p-3">
                                <div className="mb-4 h-2 w-8 rounded-full bg-accent/60" />
                                <div className="space-y-2">
                                  <div className="h-1.5 rounded-full bg-border" />
                                  <div className="h-1.5 w-4/5 rounded-full bg-border" />
                                  <div className="h-1.5 w-3/5 rounded-full bg-border" />
                                </div>
                              </div>
                              <div className="p-5 md:p-8">
                                <p className="font-mono text-[10px] uppercase tracking-[0.12em] text-accent">{project.category}</p>
                                <p className="display mt-3 max-w-[420px] text-[clamp(1.5rem,4vw,3.75rem)] font-semibold tracking-[-0.05em]">{project.name}</p>
                              </div>
                            </div>
                          </div>
                        )}
                      </div>
                    </Link>
                  </div>
                  <div className={`md:col-span-4 ${index % 2 === 1 ? "md:col-start-1 md:row-start-1" : ""}`}>
                    <p className="font-mono text-[11px] uppercase tracking-[0.14em] text-muted">0{index + 1} / {project.category}</p>
                    <h3 className="display mt-4 text-[clamp(2.25rem,5vw,4.25rem)] font-semibold leading-[0.95] tracking-[-0.055em]">{project.name}</h3>
                    <p className={`mt-5 max-w-[440px] text-[15px] leading-7 text-secondary ${index % 2 === 1 ? "md:ml-auto" : ""}`}>{project.description}</p>
                    <Link href={`/projects/${project.slug}`} className="group mt-7 inline-flex items-center gap-2 text-sm font-medium text-primary">
                      View project
                      <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" />
                    </Link>
                  </div>
                </article>
              </Reveal>
            ))}
          </div>
        </section>

        <section className="container-site border-t border-border py-24 md:py-32">
          <Reveal className="grid gap-10 md:grid-cols-[220px_1fr]">
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-muted">02 / Now</p>
            <div>
              <p className="editorial max-w-[900px] text-[clamp(2.5rem,6vw,5.25rem)] leading-[0.98]">
                Currently exploring AI agents, RAG, and what happens at the intersection of software and context.
              </p>
              {profile?.currentInterests && (
                <p className="mt-8 max-w-[620px] text-[15px] leading-7 text-secondary">{profile.currentInterests}</p>
              )}
            </div>
          </Reveal>
        </section>

        {experiences.length > 0 && (
          <section className="container-site border-t border-border py-24 md:py-32" aria-labelledby="latest-experiences">
            <Reveal className="mb-12">
              <p className="mb-4 text-[12px] font-medium uppercase tracking-[0.16em] text-muted">03 / Beyond the code</p>
              <h2 id="latest-experiences" className="display text-[clamp(3.25rem,8vw,7rem)] font-semibold tracking-[-0.06em]">The journey, lately.</h2>
            </Reveal>
            <div className="border-t border-border">
              {experiences.slice(0, 3).map((experience, index) => (
                <Reveal key={experience.id}>
                  <Link href={`/experiences/${experience.slug}`} className="group grid gap-5 border-b border-border py-8 md:grid-cols-[100px_1fr_100px] md:items-center">
                    <p className="font-mono text-[11px] text-muted">0{index + 1}</p>
                    <div>
                      <h3 className="display text-[clamp(1.75rem,4vw,3.25rem)] font-semibold tracking-[-0.045em]">{experience.title}</h3>
                      <p className="mt-3 max-w-[680px] text-sm leading-6 text-secondary">{experience.summary}</p>
                    </div>
                    <ArrowUpRight className="justify-self-end text-muted transition-transform duration-300 group-hover:-translate-y-1 group-hover:translate-x-1 group-hover:text-accent" />
                  </Link>
                </Reveal>
              ))}
            </div>
          </section>
        )}

        <section className="container-site border-t border-border py-24 md:py-32">
          <Reveal className="grid gap-8 md:grid-cols-[220px_1fr]">
            <p className="text-[12px] font-medium uppercase tracking-[0.16em] text-muted">04 / A little about me</p>
            <div>
              <p className="editorial max-w-[900px] text-[clamp(2.5rem,6vw,5.25rem)] leading-[0.98]">
                I care about useful software, thoughtful details, and understanding how things work.
              </p>
              <Link href="/about" className="group mt-8 inline-flex items-center gap-2 text-sm font-medium">
                Read more
                <ArrowUpRight size={15} className="transition-transform duration-200 group-hover:-translate-y-1 group-hover:translate-x-1" />
              </Link>
            </div>
          </Reveal>
        </section>
      </div>
    </PageEntrance>
  );
}

import { getProfile, getPublishedProjects, getPublishedExperiences } from "@/lib/queries/public";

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
      }))
    : [
        ["Linky", "A real-time messaging application with private conversations and group chats.", "Full-Stack", "linky"],
        ["Forge", "An AI agent application exploring conversational AI and external tools.", "AI / Full-Stack", "forge"],
        ["Clothing E-Commerce", "A full-stack clothing store with accounts, products, cart, and orders.", "Full-Stack", "clothing-e-commerce-platform"],
      ].map(([name, description, category, slug]) => ({ name, description, category, slug }));

  return (
    <div>
      <section className="container-site pt-20 md:pt-[104px]">
        <p className="mb-7 text-[12px] font-medium uppercase tracking-[0.12em] text-secondary">
          {profile?.role ?? "Full-stack developer"} · {profile?.location ?? "Mauritius"}
        </p>
        <h1 className="editorial max-w-[760px] text-[42px] leading-[1.04] font-semibold sm:text-[52px] md:text-[64px]">
          Hey, I'm {profile?.name?.split(" ")[0] ?? "Emmanuel"}.
        </h1>
        <p className="mt-7 max-w-[720px] text-[18px] leading-[1.65] text-secondary md:text-[21px]">
          {profile?.introduction ??
            "I'm a Computer Science student and full-stack developer. I enjoy building web applications, experimenting with AI, and learning how to turn ideas into useful products."}
        </p>
        <p className="mt-4 text-sm text-muted">
          Currently studying at {profile?.university ?? "Middlesex University Mauritius"}.
        </p>
        <div className="mt-9 flex flex-wrap items-center gap-3">
          <a href="/projects" className="inline-flex h-11 items-center rounded-lg bg-accent px-[18px] text-sm font-medium text-[var(--accent-foreground)] hover:bg-[var(--accent-hover)]">
            Explore my work
          </a>
          <a href="/about" className="inline-flex h-11 items-center rounded-lg border border-border px-[18px] text-sm font-medium text-primary hover:bg-[var(--surface-secondary)]">
            Get in touch
          </a>
          <a href="https://github.com/emmanuelpam03" target="_blank" rel="noreferrer" className="ml-1 text-sm font-medium text-secondary underline decoration-border underline-offset-4 hover:text-primary">
            GitHub
          </a>
        </div>
      </section>

      <section className="container-site mt-24 md:mt-[104px]" aria-labelledby="selected-projects">
        <div className="mb-8 flex items-end justify-between gap-6">
          <div>
            <h2 id="selected-projects" className="text-[27px] font-semibold leading-[1.2] tracking-[-0.025em] md:text-[32px]">
              Selected Projects
            </h2>
            <p className="mt-2 text-sm leading-6 text-secondary">A few things I've built and learned from.</p>
          </div>
          <a href="/projects" className="hidden text-sm font-medium text-secondary underline decoration-border underline-offset-4 hover:text-primary sm:block">
            View all
          </a>
        </div>
        <div className="grid gap-8 md:grid-cols-3">
          {projects.map((project) => (
            <a key={project.slug} href={`/projects/${project.slug}`} className="group block">
              <div className="aspect-[16/10] overflow-hidden rounded-[10px] border border-border bg-surface-secondary">
                <div className="flex h-full items-center justify-center p-6">
                  <div className="w-full max-w-[180px] rounded-lg border border-border bg-surface p-3 shadow-[0_8px_24px_rgba(0,0,0,0.04)]">
                    <div className="mb-3 h-1.5 w-10 rounded-full bg-accent/50" />
                    <div className="space-y-2">
                      <div className="h-2 rounded-full bg-border" />
                      <div className="h-2 w-4/5 rounded-full bg-border" />
                      <div className="h-2 w-2/3 rounded-full bg-border" />
                    </div>
                  </div>
                </div>
              </div>
              <div className="mt-4">
                <div className="flex items-start justify-between gap-4">
                  <h3 className="text-[19px] font-semibold tracking-[-0.02em]">{project.name}</h3>
                  <span className="mt-1 whitespace-nowrap text-[12px] text-muted">{project.category}</span>
                </div>
                <p className="mt-2 text-sm leading-6 text-secondary">{project.description}</p>
              </div>
            </a>
          ))}
        </div>
      </section>

      <section className="container-site mt-24 border-t border-border pt-12 md:mt-[104px]">
        <div className="grid gap-6 md:grid-cols-[220px_1fr]">
          <h2 className="text-[27px] font-semibold tracking-[-0.025em]">Currently exploring</h2>
          <p className="max-w-[620px] text-base leading-7 text-secondary">
            {profile?.currentInterests ??
              "AI agents, retrieval-augmented generation, PostgreSQL vector search, real-time applications, and modern full-stack architecture."}
          </p>
        </div>
      </section>

      {experiences.length > 0 && (
        <section className="container-site mt-24 md:mt-[104px]" aria-labelledby="latest-experiences">
          <div className="mb-8 flex items-end justify-between gap-6">
            <div>
              <h2 id="latest-experiences" className="text-[27px] font-semibold tracking-[-0.025em] md:text-[32px]">
                Beyond the Code
              </h2>
              <p className="mt-2 text-sm text-secondary">Moments that have shaped my journey as a developer.</p>
            </div>
            <a href="/experiences" className="hidden text-sm text-secondary underline decoration-border underline-offset-4 hover:text-primary sm:block">View all</a>
          </div>
          <div className="divide-y divide-border border-y border-border">
            {experiences.slice(0, 3).map((experience) => (
              <a key={experience.id} href={`/experiences/${experience.slug}`} className="grid gap-3 py-6 md:grid-cols-[180px_1fr]">
                <p className="text-[13px] text-muted">{experience.category ?? "Experience"}</p>
                <div>
                  <h3 className="text-[19px] font-semibold">{experience.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-secondary">{experience.summary}</p>
                </div>
              </a>
            ))}
          </div>
        </section>
      )}

      <section className="container-site mt-24 md:mt-[104px]">
        <div className="grid gap-8 border-t border-border pt-12 md:grid-cols-[220px_1fr]">
          <p className="text-sm font-medium text-secondary">A little about me</p>
          <div>
            <p className="editorial max-w-[640px] text-[28px] leading-[1.35] font-medium">
              I'm interested in how useful software is designed, built, secured, and maintained.
            </p>
            <a href="/about" className="mt-5 inline-block text-sm font-medium text-primary underline decoration-border underline-offset-4 hover:text-accent">
              Read more
            </a>
          </div>
        </div>
      </section>
    </div>
  );
}

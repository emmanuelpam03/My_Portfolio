import type { Metadata } from "next";
import { getPublishedExperiences } from "@/lib/queries/public";
import { PageEntrance } from "@/components/motion/page-entrance";
import { ExperienceList } from "@/components/experiences/experience-list";

export const metadata: Metadata = {
  title: "Experiences",
  description: "Emmanuel Pam's conferences, workshops, events, and developer journey.",
};

export default async function ExperiencesPage() {
  const experiences = await getPublishedExperiences();
  return (
    <PageEntrance>
      <div className="editorial-layout editorial-index">
        <header className="editorial-page-header">
          <h1 data-enter>Experiences</h1>
          <p data-enter>Events, opportunities, and moments that have helped me grow.</p>
        </header>
        <ExperienceList items={experiences} />
      </div>
    </PageEntrance>
  );
}

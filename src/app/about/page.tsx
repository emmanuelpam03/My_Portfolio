import type { Metadata } from "next";
import { cacheLife, cacheTag } from "next/cache";
import { getProfile } from "@/lib/queries/public";
import { AboutContent } from "@/components/layout/about-content";
import { PageEntrance } from "@/components/motion/page-entrance";

export const metadata: Metadata = {
  title: "About",
  description: "About Emmanuel Pam, a full-stack developer and Computer Science student.",
};

export default async function AboutPage() {
  "use cache";
  cacheLife("hours");
  cacheTag("about-page");

  const profile = await getProfile();
  return (
    <PageEntrance>
      <div className="editorial-layout editorial-index">
        <AboutContent profile={profile} />
      </div>
    </PageEntrance>
  );
}

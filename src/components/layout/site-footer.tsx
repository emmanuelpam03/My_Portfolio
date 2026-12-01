import { ArrowUp, ArrowUpRight } from "lucide-react";
import { getProfile } from "@/lib/queries/public";

export async function SiteFooter() {
  const profile = await getProfile();

  return (
    <footer className="editorial-footer">
      <div className="editorial-layout">
        <div className="editorial-footer-main">
          <div>
            <h2>Let&apos;s connect.</h2>
            <p>Have a project, opportunity, or something interesting to discuss? I&apos;d love to hear from you.</p>
          </div>
          <nav aria-label="Contact links">
            {profile?.email && <a href={`mailto:${profile.email}`}>Email <ArrowUpRight size={16} aria-hidden="true" /></a>}
            <a href={profile?.githubUrl || "https://github.com/emmanuelpam03"} target="_blank" rel="noreferrer">GitHub <ArrowUpRight size={16} aria-hidden="true" /></a>
            {profile?.linkedinUrl && <a href={profile.linkedinUrl} target="_blank" rel="noreferrer">LinkedIn <ArrowUpRight size={16} aria-hidden="true" /></a>}
          </nav>
        </div>
        <div className="editorial-footer-bottom">
          <p>© 2026 {profile?.name || "Emmanuel Pam"}</p>
          <a href="#top">Back to top <ArrowUp size={15} aria-hidden="true" /></a>
        </div>
      </div>
    </footer>
  );
}

import type { Metadata } from "next";
import { Geist, Geist_Mono, Newsreader } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CommandMenu } from "@/components/navigation/command-menu";
import { Suspense } from "react";
import { getPublishedProjects, getPublishedExperiences } from "@/lib/queries/public";
import "./globals.css";

const geistSans = Geist({
  variable: "--font-geist-sans",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
  subsets: ["latin"],
});

const newsreader = Newsreader({
  variable: "--font-newsreader",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: {
    default: "Emmanuel Pam — Full-Stack Developer",
    template: "%s — Emmanuel Pam",
  },
  description:
    "Portfolio of Emmanuel Pam, a full-stack developer and Computer Science student in Mauritius.",
};

export default async function RootLayout({ children }: LayoutProps<"/">) {
  const [publishedProjects, publishedExperiences] = await Promise.all([
    getPublishedProjects(),
    getPublishedExperiences(),
  ]);
  const projectItems = publishedProjects.map((project) => ({
    title: project.title,
    subtitle: project.summary,
    href: `/projects/${project.slug}`,
  }));
  const experienceItems = publishedExperiences.map((experience) => ({
    title: experience.title,
    subtitle: experience.summary,
    href: `/experiences/${experience.slug}`,
  }));

  return (
    <html
      lang="en"
      className={`${geistSans.variable} ${geistMono.variable} ${newsreader.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <ThemeProvider>
          <Suspense fallback={<header className="h-[76px] border-b border-border bg-background max-md:h-16" />}>
            <SiteHeader />
          </Suspense>
          <main className="min-h-[calc(100vh-76px)]">{children}</main>
          <SiteFooter />
          <CommandMenu projectItems={projectItems} experienceItems={experienceItems} />
        </ThemeProvider>
      </body>
    </html>
  );
}

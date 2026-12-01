import type { Metadata } from "next";
import { Caveat, DM_Sans, Syne } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CommandMenu } from "@/components/navigation/command-menu";
import { Suspense } from "react";
import "./globals.css";
import "./editorial.css";

const syne = Syne({
  variable: "--font-syne",
  subsets: ["latin"],
  weight: ["700", "800"],
});

const dmSans = DM_Sans({
  variable: "--font-dm-sans",
  subsets: ["latin"],
  weight: ["400", "500"],
});

const caveat = Caveat({
  variable: "--font-caveat",
  subsets: ["latin"],
  weight: "600",
});

export const metadata: Metadata = {
  title: {
    default: "Emmanuel Pam — Full-Stack Developer",
    template: "%s — Emmanuel Pam",
  },
  description:
    "Portfolio of Emmanuel Pam, a full-stack developer and Computer Science student in Mauritius.",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${syne.variable} ${dmSans.variable} ${caveat.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body id="top" className="min-h-full">
        <ThemeProvider>
          <Suspense fallback={<header className="editorial-header-placeholder" />}>
            <SiteHeader />
          </Suspense>
          <main className="min-h-[calc(100vh-76px)]">{children}</main>
          <Suspense><SiteFooter /></Suspense>
          <CommandMenu />
        </ThemeProvider>
      </body>
    </html>
  );
}

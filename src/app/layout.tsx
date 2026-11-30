import type { Metadata } from "next";
import { Space_Grotesk, Instrument_Serif, Inter, Geist_Mono } from "next/font/google";
import { ThemeProvider } from "@/components/theme/theme-provider";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { CommandMenu } from "@/components/navigation/command-menu";
import { Suspense } from "react";
import "./globals.css";

const spaceGrotesk = Space_Grotesk({
  variable: "--font-space-grotesk",
  subsets: ["latin"],
});

const instrumentSerif = Instrument_Serif({
  variable: "--font-instrument-serif",
  weight: "400",
  subsets: ["latin"],
});

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

const geistMono = Geist_Mono({
  variable: "--font-geist-mono",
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

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="en"
      className={`${spaceGrotesk.variable} ${instrumentSerif.variable} ${inter.variable} ${geistMono.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <body className="min-h-full">
        <ThemeProvider>
          <Suspense fallback={<header className="h-[76px] border-b border-border bg-background max-md:h-16" />}>
            <SiteHeader />
          </Suspense>
          <main className="min-h-[calc(100vh-76px)]">{children}</main>
          <SiteFooter />
          <CommandMenu />
        </ThemeProvider>
      </body>
    </html>
  );
}

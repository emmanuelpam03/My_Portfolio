import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Photography",
  description: "A collection of moments photographed by Emmanuel Pam.",
};

export default function PhotographyPage() {
  return (
    <div className="container-site pt-16 md:pt-20">
      <header className="max-w-[720px]">
        <p className="text-[12px] font-medium uppercase tracking-[0.12em] text-secondary">Photography</p>
        <h1 className="editorial mt-4 text-[36px] font-semibold leading-[1.12] md:text-[48px]">
          Moments outside the code.
        </h1>
        <p className="mt-5 text-[18px] leading-7 text-secondary">
          A personal collection of places, people, and details worth remembering.
        </p>
      </header>
      <div className="mt-12 rounded-[12px] border border-border bg-surface px-6 py-16 text-center">
        <p className="text-base font-medium text-primary">The photo collection is being prepared</p>
        <p className="mt-2 text-sm text-secondary">Genuine photographs will appear here.</p>
      </div>
    </div>
  );
}

"use client";

export default function PhotosError({ retry }: { retry: () => void }) {
  return (
    <section className="lagoon-section-wrap lagoon-empty lagoon-photo-empty">
      <h1 className="text-xl font-semibold text-primary">The photo gallery couldn’t load</h1>
      <button type="button" onClick={retry} className="lagoon-button lagoon-button-outline mt-4">
        Try again
      </button>
    </section>
  );
}

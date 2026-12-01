"use client";

export default function PhotosError({ retry }: { retry: () => void }) {
  return (
    <section className="editorial-layout editorial-index">
      <h1>The photo gallery couldn’t load</h1>
      <button type="button" onClick={retry} className="editorial-button mt-4">
        Try again
      </button>
    </section>
  );
}

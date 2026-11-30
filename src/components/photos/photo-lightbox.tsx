"use client";

import { useEffect, useState } from "react";
import { ChevronLeft, ChevronRight, X } from "lucide-react";

type Photo = {
  id: string;
  title: string;
  alt: string;
  caption: string | null;
  url: string;
};

export function PhotoLightbox({ photos }: { photos: Photo[] }) {
  const [active, setActive] = useState<number | null>(null);

  useEffect(() => {
    if (active === null) return;
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowLeft") setActive((value) => value === null ? null : (value - 1 + photos.length) % photos.length);
      if (event.key === "ArrowRight") setActive((value) => value === null ? null : (value + 1) % photos.length);
    };
    document.body.style.overflow = "hidden";
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = "";
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [active, photos.length]);

  if (photos.length === 0) {
    return (
      <div className="mt-12 border-y border-border py-16 text-center">
        <p className="display text-[clamp(2.25rem,5vw,4rem)] font-semibold tracking-[-0.05em]">A collection is forming.</p>
        <p className="mt-3 text-sm text-secondary">Genuine photographs will appear here.</p>
      </div>
    );
  }

  return (
    <>
      <div className="mt-12 columns-1 gap-5 md:columns-2 xl:columns-3">
        {photos.map((photo, index) => (
          <button
            key={photo.id}
            type="button"
            onClick={() => setActive(index)}
            className="group mb-5 block break-inside-avoid text-left"
            aria-label={`Open ${photo.title}`}
          >
            <div className="relative overflow-hidden rounded-[3px] border border-border">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={photo.url} alt={photo.alt} className="w-full object-cover transition-transform duration-500 group-hover:scale-[1.025]" />
              <div className="absolute inset-x-0 bottom-0 translate-y-2 bg-black/55 px-4 py-3 text-[13px] text-white opacity-0 transition-all duration-300 group-hover:translate-y-0 group-hover:opacity-100">
                {photo.caption || photo.title}
              </div>
            </div>
          </button>
        ))}
      </div>

      {active !== null && (
        <div role="dialog" aria-modal="true" aria-label="Photo viewer" className="fixed inset-0 z-[110] flex items-center justify-center bg-black/95 p-4">
          <button type="button" onClick={() => setActive(null)} className="absolute right-5 top-5 grid size-11 place-items-center rounded-full border border-white/20 text-white" aria-label="Close photo viewer">
            <X size={20} />
          </button>
          <button type="button" onClick={() => setActive((active - 1 + photos.length) % photos.length)} className="absolute left-4 grid size-11 place-items-center rounded-full border border-white/20 text-white md:left-8" aria-label="Previous photo">
            <ChevronLeft size={22} />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={photos[active].url} alt={photos[active].alt} className="max-h-[82vh] max-w-[88vw] rounded-[2px] object-contain" />
          <button type="button" onClick={() => setActive((active + 1) % photos.length)} className="absolute right-4 grid size-11 place-items-center rounded-full border border-white/20 text-white md:right-8" aria-label="Next photo">
            <ChevronRight size={22} />
          </button>
          <p className="absolute bottom-5 left-1/2 max-w-[80vw] -translate-x-1/2 text-center text-[13px] text-white/80">
            {photos[active].caption || photos[active].title}
          </p>
        </div>
      )}
    </>
  );
}

"use client";

import { useEffect, useRef, useState } from "react";
import { ArrowDown, ChevronLeft, ChevronRight, X } from "lucide-react";
import gsap from "gsap";
import { Reveal } from "@/components/motion/reveal";
import { loadMorePhotos } from "@/app/photos/actions";

type Photo = {
  id: string;
  title: string;
  alt: string;
  caption: string | null;
  url: string;
  media?: { width: number | null; height: number | null } | null;
};

export function PhotoLightbox({ initialPhotos, initialHasMore }: {
  initialPhotos: Photo[];
  initialHasMore: boolean;
}) {
  const [gallery, setGallery] = useState({
    photos: initialPhotos,
    offset: initialPhotos.length,
    hasMore: initialHasMore,
  });
  const { photos, offset, hasMore } = gallery;
  const [loading, setLoading] = useState(false);
  const [loadError, setLoadError] = useState(false);
  const galleryRef = useRef<HTMLDivElement>(null);
  const nextFocusIndex = useRef<number | null>(null);
  const [active, setActive] = useState<number | null>(null);
  const openerRef = useRef<HTMLButtonElement | null>(null);
  const closeButtonRef = useRef<HTMLButtonElement | null>(null);
  const dialogRef = useRef<HTMLDivElement | null>(null);
  const viewerImageRef = useRef<HTMLImageElement | null>(null);
  const previousActiveRef = useRef<number | null>(null);
  const isOpen = active !== null;

  async function showMore() {
    if (loading || !hasMore) return;
    setLoadError(false);
    setLoading(true);
    try {
      const batch = await loadMorePhotos(offset);
      const shown = new Set(photos.map((photo) => photo.id));
      const incoming = batch.photos.filter((photo) => !shown.has(photo.id));
      if (incoming.length > 0) nextFocusIndex.current = photos.length;
      setGallery({
        photos: [...photos, ...incoming],
        offset: offset + batch.photos.length,
        hasMore: batch.hasMore,
      });
    } catch {
      setLoadError(true);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    if (nextFocusIndex.current === null) return;
    galleryRef.current?.querySelectorAll("button")[nextFocusIndex.current]?.focus();
    nextFocusIndex.current = null;
  }, [photos.length]);

  useEffect(() => {
    if (!isOpen) {
      openerRef.current?.focus();
      previousActiveRef.current = null;
      return;
    }

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setActive(null);
      if (event.key === "ArrowLeft") setActive((value) => value === null ? null : (value - 1 + photos.length) % photos.length);
      if (event.key === "ArrowRight") setActive((value) => value === null ? null : (value + 1) % photos.length);
      if (event.key === "Tab" && dialogRef.current) {
        const focusable = dialogRef.current.querySelectorAll<HTMLElement>("button:not(:disabled)");
        const first = focusable[0];
        const last = focusable[focusable.length - 1];
        if (event.shiftKey && document.activeElement === first) {
          event.preventDefault();
          last?.focus();
        } else if (!event.shiftKey && document.activeElement === last) {
          event.preventDefault();
          first?.focus();
        }
      }
    };
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    closeButtonRef.current?.focus();
    window.addEventListener("keydown", onKeyDown);
    return () => {
      document.body.style.overflow = previousOverflow;
      window.removeEventListener("keydown", onKeyDown);
    };
  }, [isOpen, photos.length]);

  useEffect(() => {
    if (active === null || !viewerImageRef.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      previousActiveRef.current = active;
      return;
    }

    const image = viewerImageRef.current;
    const isOpening = previousActiveRef.current === null;
    const source = isOpening ? openerRef.current?.querySelector("img") : null;
    const sourceRect = source?.getBoundingClientRect();
    const imageRect = image.getBoundingClientRect();
    const from = sourceRect && imageRect.width > 0 && imageRect.height > 0
      ? {
          x: sourceRect.left - imageRect.left,
          y: sourceRect.top - imageRect.top,
          scaleX: sourceRect.width / imageRect.width,
          scaleY: sourceRect.height / imageRect.height,
        }
      : { x: 0, y: 18, scaleX: 0.94, scaleY: 0.94 };
    const tween = gsap.fromTo(
      image,
      { ...from, opacity: 0.65, transformOrigin: "top left" },
      { x: 0, y: 0, scaleX: 1, scaleY: 1, opacity: 1, duration: 0.35, ease: "power3.out", clearProps: "transform" },
    );
    previousActiveRef.current = active;
    return () => { tween.kill(); };
  }, [active]);

  if (photos.length === 0) {
    return (
      <div className="editorial-empty">
        <p>A collection is forming.</p>
        <span>Check back soon to see what I&apos;ve been capturing.</span>
      </div>
    );
  }

  return (
    <>
      <div ref={galleryRef} className="editorial-masonry">
        {photos.map((photo, index) => (
          <Reveal
            key={photo.id}
            className="editorial-photo"
            delay={Math.min(index * 0.045, 0.2)}
          >
            <button
              type="button"
              onClick={(event) => {
                openerRef.current = event.currentTarget;
                setActive(index);
              }}
              className="editorial-photo-button"
              aria-label={`Open ${photo.title}`}
            >
              <span className="editorial-photo-image">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={photo.url} alt={photo.alt}
                  width={photo.media?.width ?? undefined} height={photo.media?.height ?? undefined}
                  loading={index < 3 ? "eager" : "lazy"} decoding="async" />
              </span>
              <span className="editorial-photo-caption">{photo.caption || photo.title}</span>
            </button>
          </Reveal>
        ))}
      </div>

      {hasMore && (
        <div className="editorial-photo-more">
          <button type="button" className="editorial-button" onClick={showMore} disabled={loading}>
            {loading ? "Loading photos…" : "Show more photos"}
            <ArrowDown size={17} aria-hidden="true" />
          </button>
          {loadError && <p role="alert">Couldn’t load more photos. Please try again.</p>}
        </div>
      )}

      {active !== null && (
        <div ref={dialogRef} role="dialog" aria-modal="true" aria-label={`Photo ${active + 1} of ${photos.length}`} className="lagoon-photo-viewer">
          <button ref={closeButtonRef} type="button" onClick={() => setActive(null)} className="lagoon-viewer-control lagoon-viewer-close" aria-label="Close photo viewer">
            <X size={20} />
          </button>
          <button type="button" onClick={() => setActive((active - 1 + photos.length) % photos.length)} className="lagoon-viewer-control lagoon-viewer-prev" aria-label="Previous photo">
            <ChevronLeft size={22} />
          </button>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img ref={viewerImageRef} src={photos[active].url} alt={photos[active].alt} loading="eager" decoding="async" className="lagoon-viewer-image" />
          <button type="button" onClick={() => setActive((active + 1) % photos.length)} className="lagoon-viewer-control lagoon-viewer-next" aria-label="Next photo">
            <ChevronRight size={22} />
          </button>
          <p className={photos[active].caption ? "lagoon-viewer-caption is-handwritten" : "lagoon-viewer-caption"}>
            {photos[active].caption || photos[active].title}
          </p>
        </div>
      )}
    </>
  );
}

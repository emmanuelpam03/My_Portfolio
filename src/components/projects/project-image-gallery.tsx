"use client";

import Image from "next/image";
import { useRef, useState, type MouseEvent, type KeyboardEvent } from "react";
import { ChevronLeft, ChevronRight, Maximize2, X } from "lucide-react";

export type ProjectGalleryImage = {
  id: string;
  url: string;
  alt: string;
  caption: string | null;
};

export function ProjectImageGallery({ images }: { images: ProjectGalleryImage[] }) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const closeButtonRef = useRef<HTMLButtonElement>(null);
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  function openImage(index: number) {
    setActiveIndex(index);
    dialogRef.current?.showModal();
    closeButtonRef.current?.focus();
  }

  function closeDialog() {
    dialogRef.current?.close();
  }

  function handleDialogClick(event: MouseEvent<HTMLDialogElement>) {
    if (event.target === event.currentTarget) closeDialog();
  }

  function handleDialogKeyDown(event: KeyboardEvent<HTMLDialogElement>) {
    if (activeIndex === null || images.length < 2) return;
    if (event.key === "ArrowLeft") {
      event.preventDefault();
      setActiveIndex((activeIndex - 1 + images.length) % images.length);
    }
    if (event.key === "ArrowRight") {
      event.preventDefault();
      setActiveIndex((activeIndex + 1) % images.length);
    }
  }

  if (images.length === 0) return null;

  const activeImage = activeIndex === null ? null : images[activeIndex];

  return (
    <>
      <section className="project-image-gallery" aria-label="Project images">
        {images.map((image, index) => (
          <figure key={image.id} className={index === 0 ? "project-image-gallery-primary" : ""}>
            <button
              type="button"
              onClick={() => openImage(index)}
              className="project-image-gallery-open"
              aria-label={`View ${image.caption || image.alt || `project image ${index + 1}`} fullscreen`}
            >
              <span className="project-image-gallery-frame">
                <Image
                  src={image.url}
                  alt={image.alt}
                  fill
                  loading={index === 0 ? "eager" : "lazy"}
                  sizes={index === 0 ? "(max-width: 760px) 100vw, 90vw" : "(max-width: 760px) 100vw, 45vw"}
                />
              </span>
              <span className="project-image-gallery-expand" aria-hidden="true">
                <Maximize2 size={17} />
              </span>
            </button>
            {image.caption && <figcaption>{image.caption}</figcaption>}
          </figure>
        ))}
      </section>

      <dialog
        ref={dialogRef}
        className="project-image-lightbox"
        aria-label="Fullscreen project image viewer"
        onClose={() => setActiveIndex(null)}
        onClick={handleDialogClick}
        onKeyDown={handleDialogKeyDown}
      >
        {activeImage && activeIndex !== null && (
          <div className="project-image-lightbox-content">
            <div className="project-image-lightbox-toolbar">
              <p>{activeImage.caption || `Image ${activeIndex + 1} of ${images.length}`}</p>
              <button
                ref={closeButtonRef}
                type="button"
                onClick={closeDialog}
                aria-label="Close fullscreen image"
              >
                <X size={20} aria-hidden="true" />
              </button>
            </div>
            <div className="project-image-lightbox-frame">
              <Image
                src={activeImage.url}
                alt={activeImage.alt}
                fill
                sizes="96vw"
                loading="eager"
              />
            </div>
            {images.length > 1 && (
              <div className="project-image-lightbox-navigation">
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex - 1 + images.length) % images.length)}
                  aria-label="Previous image"
                >
                  <ChevronLeft size={20} aria-hidden="true" /> Previous
                </button>
                <span>{activeIndex + 1} / {images.length}</span>
                <button
                  type="button"
                  onClick={() => setActiveIndex((activeIndex + 1) % images.length)}
                  aria-label="Next image"
                >
                  Next <ChevronRight size={20} aria-hidden="true" />
                </button>
              </div>
            )}
          </div>
        )}
      </dialog>
    </>
  );
}

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function TimelineProgress() {
  const ref = useRef<HTMLSpanElement>(null);

  useEffect(() => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      if (ref.current) gsap.set(ref.current, { scaleY: 1 });
      return;
    }

    const tween = gsap.fromTo(
      ref.current,
      { scaleY: 0 },
      {
        scaleY: 1,
        ease: "none",
        scrollTrigger: {
          trigger: "#lagoon-experience-list",
          start: "top 72%",
          end: "bottom 72%",
          scrub: true,
        },
      },
    );

    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  return <span ref={ref} className="lagoon-timeline-progress" aria-hidden="true" />;
}

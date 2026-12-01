"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";

export function PageEntrance({ children }: { children: React.ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current || window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const ctx = gsap.context(() => {
      gsap.from("[data-enter]", {
        y: 10,
        opacity: 0,
        duration: 0.35,
        stagger: 0.045,
        ease: "power3.out",
      });
    }, ref);
    return () => ctx.revert();
  }, []);

  return <div ref={ref}>{children}</div>;
}

"use client";

import { useEffect, useRef } from "react";
import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

gsap.registerPlugin(ScrollTrigger);

export function Reveal({
  children,
  className = "",
  delay = 0,
}: {
  children: React.ReactNode;
  className?: string;
  delay?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!ref.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const trigger = gsap.fromTo(
      ref.current,
      { y: 12, opacity: 0 },
      {
        y: 0,
        opacity: 1,
        duration: 0.4,
        delay,
        clearProps: "opacity,transform",
        ease: "power3.out",
        scrollTrigger: {
          trigger: ref.current,
          start: "top 94%",
          once: true,
        },
      },
    );

    return () => {
      trigger.scrollTrigger?.kill();
      trigger.kill();
    };
  }, [delay]);

  return (
    <div ref={ref} className={className}>
      {children}
    </div>
  );
}

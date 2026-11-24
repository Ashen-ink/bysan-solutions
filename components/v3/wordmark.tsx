"use client";

import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";

const WORD = "Bysan Solutions";

export default function Wordmark() {
  const root = useRef<HTMLParagraphElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        gsap.fromTo(
          gsap.utils.toArray<HTMLElement>(".wm-ch", root.current),
          { yPercent: 105 },
          {
            yPercent: 0,
            duration: 1.1,
            ease: "knko",
            stagger: 0.05,
            scrollTrigger: { trigger: root.current, start: "top 95%", toggleActions: "play none none reverse" },
          },
        );
      });
    },
    { scope: root },
  );

  return (
    <p ref={root} className="v3-wordmark" aria-label={WORD}>
      {[...WORD].map((c, i) => (
        <span key={i} className="wm-ch" aria-hidden>
          {c === " " ? " " : c}
        </span>
      ))}
    </p>
  );
}

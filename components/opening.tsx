"use client";

import { useEffect, useRef } from "react";
import { homeCopy, type HomeLanguage } from "@/lib/home";
import ProjectRibbon from "@/components/project-ribbon";
import "./opening.css";

export default function Opening({ language }: { language: HomeLanguage }) {
  const root = useRef<HTMLElement>(null);
  const { slogan } = homeCopy[language];

  useEffect(() => {
    const section = root.current;
    if (!section) return;
    const experience = section.closest<HTMLElement>(".home-experience");
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const { top, height } = section.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -top / Math.max(1, height)));
      const reveal = Math.min(1, progress / .85);
      const cut = motion.matches ? 0 : reveal * reveal * (3 - 2 * reveal);
      section.style.setProperty("--opening-cut", `${cut * 100}%`);
      experience?.style.setProperty("--opening-cover-bottom", `${Math.max(0, top + height * (1 - cut))}px`);
    };

    const requestUpdate = () => {
      if (!frame) frame = requestAnimationFrame(update);
    };

    update();
    window.addEventListener("scroll", requestUpdate, { passive: true });
    window.addEventListener("resize", requestUpdate);
    motion.addEventListener("change", requestUpdate);

    return () => {
      cancelAnimationFrame(frame);
      window.removeEventListener("scroll", requestUpdate);
      window.removeEventListener("resize", requestUpdate);
      motion.removeEventListener("change", requestUpdate);
      experience?.style.removeProperty("--opening-cover-bottom");
    };
  }, []);

  return (
    <section ref={root} className="opening" data-language={language} aria-labelledby="opening-slogan">
      <h1 id="opening-slogan" className="opening-slogan">
        <SloganLines lines={slogan} />
      </h1>
      <div className="opening-cover">
        <ProjectRibbon language={language} />
      </div>
    </section>
  );
}

function SloganLines({ lines }: { lines: string[] }) {
  return lines.map((line) => <span key={line} className="opening-line"><span>{line}</span></span>);
}

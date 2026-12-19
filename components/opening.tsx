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
    const experience = section.closest<HTMLElement>(".home-experience")!;
    const papers = Array.from(experience.querySelectorAll<HTMLElement>(".approach-stage, .home-paper"));
    const spreads = Array.from(experience.querySelectorAll<HTMLElement>("[data-white-logo]"));
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let frame = 0;

    const update = () => {
      frame = 0;
      const { top, height } = section.getBoundingClientRect();
      const progress = Math.min(1, Math.max(0, -top / Math.max(1, height)));
      const reveal = Math.min(1, progress / .85);
      const cut = motion.matches ? 0 : reveal * reveal * (3 - 2 * reveal);
      const cover = top + height > 0;
      const visible = cover ? [] : papers.map(paper => paper.getBoundingClientRect())
        .filter(rect => rect.top < height && rect.bottom > 0);
      let start = cover ? 0 : height;
      let end = cover ? top + height * (1 - cut) : height;
      if (visible.length) {
        start = visible[0].top;
        end = visible[0].bottom;
        for (let i = 1; i < visible.length; i++) {
          if (visible[i].top <= end + 1) end = Math.max(end, visible[i].bottom);
        }
        for (const spread of spreads) {
          const rect = spread.getBoundingClientRect();
          if (rect.top > 0) end = Math.min(end, rect.top);
          else start = Math.max(start, rect.bottom);
        }
      }
      section.style.setProperty("--opening-cut", `${cut * 100}%`);
      experience.style.setProperty("--paper-top", `${Math.min(height, Math.max(0, start))}px`);
      experience.style.setProperty("--paper-bottom", `${Math.min(height, Math.max(0, end))}px`);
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
      experience.style.removeProperty("--paper-top");
      experience.style.removeProperty("--paper-bottom");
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

"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type KeyboardEvent } from "react";
import { homeArticles } from "@/lib/home-research";
import "./home-research.css";

const count = homeArticles.length;
const visibleRatio = .6;

export default function HomeResearch() {
  const [page, setPage] = useState(0);
  const [canPlay, setCanPlay] = useState(false);
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const [dragStart, setDragStart] = useState<number | null>(null);
  const section = useRef<HTMLElement>(null);
  const plate = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const article = homeArticles[page];
  const playing = canPlay && !hovered && !focused && dragStart === null;
  const pauseOnHover = {
    onPointerEnter: () => setHovered(true),
    onPointerLeave: () => setHovered(false),
  };

  useEffect(() => {
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let visible = false;
    const sync = () => setCanPlay(visible && !document.hidden && !motion.matches);
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.intersectionRatio >= visibleRatio;
      sync();
    }, { threshold: visibleRatio });
    observer.observe(section.current!);
    document.addEventListener("visibilitychange", sync);
    motion.addEventListener("change", sync);
    return () => {
      observer.disconnect();
      document.removeEventListener("visibilitychange", sync);
      motion.removeEventListener("change", sync);
    };
  }, []);

  function turn(index: number) {
    const cover = plate.current?.children[page];
    const turning = cover?.getAnimations({ subtree: true }).some(animation => animation.playState === "running");
    const next = turning ? page : (index + count) % count;
    if (pages.current?.contains(document.activeElement)) {
      pages.current.querySelectorAll("button")[next].focus({ preventScroll: true });
    }
    if (next !== page) setPage(next);
  }

  function changePage(event: KeyboardEvent<HTMLElement>) {
    setFocused(true);
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    if (!event.repeat) turn(page + (event.key === "ArrowRight" ? 1 : -1));
  }

  return (
    <section ref={section} id="research" className="paper-grid home-research" aria-labelledby="research-heading"
      onFocus={event => setFocused(event.target.matches(":focus-visible"))} onBlur={() => setFocused(false)}
      onPointerDownCapture={() => setFocused(false)}
      data-page={page} data-reveal="journal" data-white-logo onKeyDown={changePage}>
      <div className="journal-plate" ref={plate}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          setDragStart(event.clientX);
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={event => {
          if (!event.isPrimary || dragStart === null) return;
          const distance = event.clientX - dragStart;
          setDragStart(null);
          if (Math.abs(distance) > 40) turn(page - Math.sign(distance));
        }}
        onLostPointerCapture={() => setDragStart(null)}>
        {homeArticles.map((item, index) => (
          <div key={item.image} className="journal-image" aria-hidden={index !== page}>
            <Image src={item.image} alt={item.alt} fill unoptimized draggable={false} />
          </div>
        ))}
      </div>

      <h2 className="journal-archive" id="research-heading" data-reveal="copy">
        <a {...pauseOnHover} className="paper-link" href="https://www.workbuddy.link/p/kfJCVZSw6LJZGaKxRl1cVs" target="_blank" rel="noreferrer">
          研究与表达
        </a>
      </h2>
      <h3 className="journal-title" aria-live={playing ? "off" : "polite"} aria-atomic="true">
        <a {...pauseOnHover} href={article.link} target="_blank" rel="noreferrer" aria-label={article.title.join("") + "，" + article.name}>
          {article.title.map(line => <span key={line}>{line}</span>)}
        </a>
      </h3>
      <div {...pauseOnHover} className="journal-index" ref={pages} role="group" aria-label="选择研究文章"
        data-reveal="copy" data-playing={playing}>
        {homeArticles.map((item, index) => (
          <button type="button" key={item.link} aria-pressed={index === page}
            onAnimationEnd={event => {
              if (event.animationName === "journal-progress" && playing && index === page) setPage((page + 1) % count);
            }}
            aria-label={item.title.join("")} onClick={() => turn(index)}>
            {String(index + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
    </section>
  );
}

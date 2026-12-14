"use client";

import Image from "next/image";
import { useRef, useState, type KeyboardEvent } from "react";
import { homeArticles } from "@/lib/home-research";
import "./home-research.css";

const count = homeArticles.length;

export default function HomeResearch() {
  const [page, setPage] = useState(0);
  const plate = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const dragStart = useRef<number | null>(null);
  const article = homeArticles[page];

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
    if (event.key !== "ArrowRight" && event.key !== "ArrowLeft") return;
    event.preventDefault();
    if (!event.repeat) turn(page + (event.key === "ArrowRight" ? 1 : -1));
  }

  return (
    <section id="research" className="paper-grid home-research" aria-labelledby="research-heading"
      data-page={page} data-reveal="journal" data-white-logo onKeyDown={changePage}>
      <div className="journal-plate" ref={plate}
        onPointerDown={event => {
          if (!event.isPrimary || event.button !== 0) return;
          dragStart.current = event.clientX;
          event.currentTarget.setPointerCapture(event.pointerId);
        }}
        onPointerUp={event => {
          if (!event.isPrimary || dragStart.current === null) return;
          const distance = event.clientX - dragStart.current;
          dragStart.current = null;
          if (Math.abs(distance) > 40) turn(page - Math.sign(distance));
        }}
        onLostPointerCapture={() => { dragStart.current = null; }}>
        {homeArticles.map((item, index) => (
          <div key={item.image} className="journal-image" aria-hidden={index !== page}>
            <Image src={item.image} alt={item.alt} fill unoptimized draggable={false} />
          </div>
        ))}
      </div>

      <h2 className="journal-archive" id="research-heading" data-reveal="copy">
        <a className="paper-link" href="https://www.workbuddy.link/p/kfJCVZSw6LJZGaKxRl1cVs" target="_blank" rel="noreferrer">
          研究与表达
        </a>
      </h2>
      <h3 className="journal-title" aria-live="polite" aria-atomic="true">
        <a href={article.link} target="_blank" rel="noreferrer" aria-label={article.title.join("") + "，" + article.name}>
          {article.title.map(line => <span key={line}>{line}</span>)}
        </a>
      </h3>
      <div className="journal-index" ref={pages} role="group" aria-label="选择研究文章" data-reveal="copy">
        {homeArticles.map((item, index) => (
          <button type="button" key={item.link} aria-pressed={index === page}
            aria-label={item.title.join("")} onClick={() => turn(index)}>
            {String(index + 1).padStart(2, "0")}
          </button>
        ))}
      </div>
    </section>
  );
}

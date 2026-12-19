"use client";

import { useLayoutEffect, useRef } from "react";
import { approach, approachOrder, type ApproachChapter } from "@/lib/approach";
import type { HomeLanguage } from "@/lib/home";
import { mountApproach } from "./motion";
import { stills } from "./stills";
import "./style.css";

const chapterViews = {
  research: [0],
  strategy: [],
  agreement: [1],
  design: [3],
  operations: [5],
};

export default function HomeApproach({ language }: { language: HomeLanguage }) {
  const root = useRef<HTMLElement>(null);
  const { title, chapters, views } = approach[language];

  useLayoutEffect(() => {
    if (root.current) return mountApproach(root.current);
  }, []);

  function renderChapter(key: ApproachChapter) {
    const { title, text } = chapters[key];
    return (
      <article className="approach-chapter" data-chapter={key} key={key}>
        <div className="approach-copy">
          <h3>{title}</h3>
          <p>{text}</p>
        </div>
        {chapterViews[key].map((view) => (
          <figure
            className="approach-still"
            key={view}
            role="img"
            aria-label={views[view]}
            style={{ backgroundImage: `url("${stills[view]}")` }}
          />
        ))}
      </article>
    );
  }

  return (
    <section id="method" className="approach" lang={language === "zh" ? "zh-CN" : "en"} ref={root} aria-labelledby="approach-title">
      <header className="approach-intro">
        <h2 id="approach-title">{title}</h2>
      </header>
      <div className="approach-stage">
        <div className="approach-art" aria-hidden="true">
          <canvas />
          <div className="approach-plates" />
        </div>
        <div className="approach-chapters">
          {renderChapter("research")}
          {renderChapter("strategy")}
          <div className="approach-reading">
            <div className="approach-reading-track">
              {approachOrder.slice(2).map(renderChapter)}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

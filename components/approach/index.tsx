"use client";

import { useLayoutEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { approach } from "@/lib/approach";
import type { HomeLanguage } from "@/lib/home";
import { mountApproach } from "./motion";
import { stills } from "./stills";
import "./style.css";

export default function HomeApproach({ language }: { language: HomeLanguage }) {
  const root = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const { title, opening, research, strategy, design, operations, views } = approach[language];

  useLayoutEffect(() => {
    if (lenis && root.current) return mountApproach(root.current, lenis);
  }, [lenis]);

  const view = (index: number) => (
    <figure
      className={index === 0 ? "approach-still approach-city" : "approach-still"}
      role="img"
      aria-label={views[index]}
      style={{ backgroundImage: `url("${stills[index]}")` }}
    />
  );

  return (
    <section id="method" className="approach" data-language={language} ref={root} aria-labelledby="approach-title">
      <header className="approach-intro">
        <h2 id="approach-title">{title}</h2>
        <p>{opening}</p>
      </header>
      <div className="approach-stage">
        <canvas aria-hidden="true" />
        <div className="approach-plates" aria-hidden="true" />
        <div className="approach-prologue">
          <div className="approach-prologue-copy">
            <h3 className="approach-caption">{research.title}</h3>
            <p className="approach-lead">{research.lead}</p>
            <p>{research.body}</p>
          </div>
        </div>
        <div className="approach-chapters">
          {view(0)}
          <article className="approach-strategy">
            <div className="approach-site">
              <h3 className="approach-caption">{strategy.title}</h3>
              <p className="approach-lead">{strategy.lead}</p>
              <p>{strategy.body}</p>
            </div>
            {view(1)}
          </article>
          <article className="approach-design">
            <div className="approach-section">
              <h3 className="approach-caption">{design.title}</h3>
              <p className="approach-lead">{design.lead}</p>
            </div>
            {view(2)}
            <div className="approach-guidelines">
              <p className="approach-scope">{design.body}</p>
              <p className="approach-rules">{design.guidelines}</p>
            </div>
            {view(3)}
            {view(4)}
          </article>
          <article className="approach-operations">
            <div className="approach-frontage">
              <h3 className="approach-caption">{operations.title}</h3>
              <p className="approach-lead">{operations.lead}</p>
              <p className="approach-opening">{operations.body}</p>
            </div>
            {view(5)}
          </article>
        </div>
      </div>
    </section>
  );
}

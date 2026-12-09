"use client";

import Image from "next/image";
import { useEffect, useRef, useState } from "react";
import { renewal } from "@/lib/content";
import { ScrollTrigger } from "@/lib/gsap";
import { createRipple } from "./ripple";
import "./capabilities.css";

type View = keyof typeof renewal.views;

const frameList = (list: HTMLElement) => Array.from(list.querySelectorAll<HTMLElement>(".home-renewal-frame"));

export default function Renewal() {
  const grid = useRef<HTMLUListElement>(null);
  const surface = useRef<HTMLCanvasElement>(null);
  const ripple = useRef<Awaited<ReturnType<typeof createRipple>>>(null);
  const [view, setView] = useState<View>("before");
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const canvas = surface.current;
    const list = grid.current;
    if (!canvas || !list) return;
    const frames = frameList(list);
    let cancelled = false;
    const trigger = ScrollTrigger.create({
      trigger: frames[0],
      start: "center 75%",
      onToggle: ({ isActive, direction }) => setView(isActive || direction > 0 ? "after" : "before"),
    });
    createRipple(
      canvas,
      frames,
      renewal.projects.map(({ after }) => after),
      renewal.projects.map(({ before }) => before),
    ).then((instance) => {
      if (cancelled) return instance?.destroy();
      ripple.current = instance;
      setReady(true);
    });
    return () => {
      cancelled = true;
      trigger.kill();
      ripple.current?.destroy();
      ripple.current = null;
    };
  }, []);

  useEffect(() => {
    const list = grid.current;
    if (!list) return;
    const on = view === "after";
    const still = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    frameList(list).forEach((frame, index) => {
      if (on) frame.dataset.revealed = "true";
      else delete frame.dataset.revealed;
      ripple.current?.reveal(index, on, still ? 0 : on ? 1.8 : 1.1);
    });
  }, [view, ready]);

  return (
    <section className="home-capabilities">
      <p className="home-capabilities-statement">{renewal.statement.join("")}</p>
      <div className="home-renewal-stage">
        <div className="home-renewal-head">
          <span className="home-renewal-client">{renewal.client}</span>
          <div className="home-renewal-views">
            {(Object.keys(renewal.views) as View[]).map((key) => (
              <button key={key} type="button" aria-pressed={view === key} onClick={() => setView(key)}>
                {renewal.views[key]}
              </button>
            ))}
          </div>
        </div>
        <ul ref={grid} className="home-renewal-grid">
          {renewal.projects.map(({ name, before, after }) => (
            <li key={name}>
              <div className="home-renewal-frame">
                <Image src={after} alt="" fill draggable={false} sizes="50vw" />
                <Image src={before} alt="" fill draggable={false} sizes="50vw" className="home-renewal-before" />
              </div>
              <h3 className="home-renewal-name">{name}</h3>
            </li>
          ))}
        </ul>
        <canvas ref={surface} className="home-renewal-ripple" />
      </div>
    </section>
  );
}

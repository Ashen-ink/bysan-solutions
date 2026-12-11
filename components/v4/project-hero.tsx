"use client";

import Image from "next/image";
import { useEffect, useRef, useState, type CSSProperties } from "react";
import { projects } from "./projects";
import { useCarousel } from "./use-carousel";
import "./hero.css";

export default function ProjectHero({ email }: { email: string }) {
  const header = useRef<HTMLElement>(null);
  const hero = useRef<HTMLElement>(null);
  const [scrollingAway, setScrollingAway] = useState(false);
  const [entry, setEntry] = useState<"loading" | "entering" | "ready">("loading");
  const { current, previous, direction, step, imageRefs, duration } =
    useCarousel(projects.length, scrollingAway || entry !== "ready");
  const project = projects[current];
  const moving = previous !== null;

  useEffect(() => {
    if (entry !== "loading") return;
    const image = imageRefs.current[current];
    if (!image) return;
    let cancelled = false;
    const ink = hero.current?.querySelector(".v4-home-loader-ink")?.getAnimations()[0];
    Promise.all([image.decode(), ink?.finished]).then(() => {
      if (!cancelled) setEntry(window.matchMedia("(prefers-reduced-motion: reduce)").matches ? "ready" : "entering");
    }, () => { if (!cancelled) setEntry("ready"); });
    return () => { cancelled = true; };
  }, [current, entry, imageRefs]);

  useEffect(() => {
    if (entry !== "entering") return;
    let active = true;
    const animations = hero.current?.querySelector(".v4-home-stage")?.getAnimations() ?? [];
    Promise.allSettled(animations.map(animation => animation.finished)).then(() => {
      if (active) setEntry("ready");
    });
    return () => { active = false; };
  }, [entry]);

  useEffect(() => {
    const element = hero.current;
    if (!element) return;
    function update() {
      if (!element) return;
      header.current?.style.setProperty("--boundary", `${element.clientHeight - window.scrollY}px`);
      const progress = Math.min(1, Math.max(0, window.scrollY / element.clientHeight));
      element.style.setProperty("--scroll", String(progress * (2 - progress)));
      setScrollingAway(progress >= 0.5);
      if (progress > 0.01) setEntry("ready");
    }
    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, []);

  useEffect(() => {
    function navigate(event: KeyboardEvent) {
      if (scrollingAway || event.altKey || event.ctrlKey || event.metaKey) return;
      if (event.key === "ArrowRight" || event.key === "ArrowLeft") {
        event.preventDefault();
        setEntry("ready");
        step(event.key === "ArrowRight" ? 1 : -1);
      }
    }
    window.addEventListener("keydown", navigate);
    return () => window.removeEventListener("keydown", navigate);
  }, [step, scrollingAway]);

  return (
    <>
      <header ref={header} className="v4-home-header" data-entry={entry}>
        <span className="v4-home-wordmark" role="img" aria-label="彼山" />
        <nav aria-label="主导航">
          <a href={`mailto:${email}`}>联系 ↗</a>
        </nav>
      </header>
    <section ref={hero} className="v4-home-hero" data-entry={entry} aria-label="彼山精选项目" aria-roledescription="轮播"
      style={{ "--transition": `${duration}ms` } as CSSProperties}>
      {entry !== "ready" && <div className="v4-home-loader" aria-hidden="true"><span className="v4-home-wordmark"><span className="v4-home-loader-ink" /></span></div>}
      <div className="v4-home-stage" data-direction={direction} aria-hidden="true">
        {projects.map((item, i) => (
          <div key={item.image} className="v4-home-frame"
            data-state={i === current ? (moving ? "entering" : "current") : i === previous ? "leaving" : "hidden"}>
            <Image src={item.image} alt="" fill unoptimized draggable={false}
              loading="eager" fetchPriority={i === 0 ? "high" : "low"}
              ref={element => { imageRefs.current[i] = element; }}
              style={{ objectPosition: item.focus }} />
            <div className="v4-home-shade" />
            <span className="v4-home-city">「{item.city}」</span>
            <span className="v4-home-heading"><span>{item.title}</span></span>
          </div>
        ))}
      </div>
      <h1 className="sr-only">{project.title}，{project.city}</h1>
    </section>
    </>
  );
}

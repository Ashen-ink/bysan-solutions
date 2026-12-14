"use client";

import Image from "next/image";
import { useRef, type RefObject } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { methodChapters, methodHeading } from "@/lib/home-method";
import "./home-method.css";

export default function HomeMethod({ cards, reading, onOpen }: {
  reading: boolean;
  cards: RefObject<HTMLDivElement | null>;
  onOpen: (index: number) => void;
}) {
  const section = useRef<HTMLElement>(null);

  useGSAP(() => {
    const preference = gsap.matchMedia();
    preference.add("(prefers-reduced-motion: no-preference)", () => {
      const pages = cards.current!.querySelectorAll(".method-page");
      gsap.set(pages, { visibility: "hidden", y: 108 });
      const flight = gsap.timeline({ paused: true, defaults: { force3D: false } });
      pages.forEach((page, i) => {
        const start = i * .085;
        flight.set(page, { visibility: "visible" }, start)
          .to(page, { y: 0, duration: .62, ease: "power3.out" }, start);
      });
      const resting = flight.duration();
      pages.forEach((page, i) => {
        const start = resting + i * .07;
        flight.to(page, { y: -104, duration: .42, ease: "power2.in" }, start)
          .set(page, { visibility: "hidden" }, start + .42);
      });
      const moveTo = (time: number) => flight.tweenTo(time, { overwrite: true });
      ScrollTrigger.create({
        trigger: cards.current,
        start: "top 96%",
        end: () => "+=" + (window.innerHeight * .83 + pages[0].clientHeight),
        onEnter: () => moveTo(resting),
        onLeave: () => moveTo(flight.duration()),
        onEnterBack: () => moveTo(resting),
        onLeaveBack: () => moveTo(0),
      });
    });
    return () => preference.revert();
  }, { scope: section });

  return (
    <section ref={section} id="method" className="home-method" aria-labelledby="method-title">
      <h2 id="method-title" data-reveal="copy">工作方式</h2>
      <p className="method-intro" data-reveal="line">{methodHeading}</p>
      <div ref={cards} className="method-field" data-reading={reading || undefined}>
        {methodChapters.map((chapter, index) => (
          <article key={chapter.key} className="method-page"
            onPointerEnter={event => {
              if (event.pointerType === "touch") return;
              const plus = event.currentTarget.querySelector<HTMLElement>(".method-plus")!;
              const angle = Number.parseFloat(plus.style.rotate) || 0;
              plus.style.rotate = `${angle + 90}deg`;
            }}>
            <h3><span>{chapter.title}</span></h3>
            <div className="method-excerpt">
              <p className="method-abstract">{chapter.abstract}</p>
              <Image src={chapter.image} className="method-visual" alt="" width={480} height={300}
                style={{ objectPosition: chapter.imagePosition }} unoptimized draggable={false} />
            </div>
            <button className="method-open" type="button" aria-haspopup="dialog" aria-label={`展开${chapter.title}`} onClick={() => onOpen(index)}>
              <span className="method-plus" aria-hidden="true" />
            </button>
          </article>
        ))}
      </div>
    </section>
  );
}

"use client";

import { useLayoutEffect, useRef, type CSSProperties } from "react";
import { gsap } from "gsap";

const reel = "01234567890".split("").join("\n");

export default function StatNumber({ value, order }: { value: string; order: number }) {
  const root = useRef<HTMLSpanElement>(null);
  const lastDigit = value.search(/\d\D*$/);

  useLayoutEffect(() => {
    const node = root.current;
    if (!node) return;
    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const timeline = gsap.timeline({ paused: true, delay: order * .1 });
      const rollers = node.querySelectorAll<HTMLElement>(".v4-home-reel");
      node.querySelectorAll<HTMLElement>("[data-expand]").forEach(slot => {
        timeline.fromTo(slot, { width: 0 }, {
          width: slot.dataset.expand, duration: .5, ease: "power2.out",
        }, 0);
      });
      rollers.forEach((roller, index) => {
        timeline.fromTo(roller, { y: index === rollers.length - 1 ? "0em" : "1em" }, {
          y: roller.style.getPropertyValue("--stop"), duration: 2, ease: "power3.out",
        }, (rollers.length - index - 1) * .04);
      });
      const observer = new IntersectionObserver(([entry]) => {
        if (entry.intersectionRatio < .35) return;
        observer.disconnect();
        timeline.play();
      }, { threshold: .35, rootMargin: "0px 0px -12% 0px" });
      observer.observe(node);
      return () => observer.disconnect();
    });
    return () => media.revert();
  }, [value, order]);

  return (
    <>
      <span className="sr-only">{value}</span>
      <span ref={root} className="v4-home-odometer" aria-hidden="true">
        {[...value].map((char, index) => /\d/.test(char) ? (
          <span key={index} className="v4-home-digit" data-expand={index < lastDigit ? "1ch" : undefined}>
            <span className="v4-home-reel" style={{ "--stop": `-${Number(char) || 10}em` } as CSSProperties}>{reel}</span>
          </span>
        ) : (
          <span key={index} data-expand={char === "," ? "0.27em" : undefined}>{char}</span>
        ))}
      </span>
    </>
  );
}

"use client";

import { useEffect, useRef } from "react";
import type Lenis from "lenis";
import { useLenis } from "lenis/react";
import { gsap, useGSAP } from "@/lib/gsap";

export default function Preloader() {
  const root = useRef<HTMLDivElement>(null);
  const lenis = useLenis();
  const lenisRef = useRef<Lenis | undefined>(undefined);
  const done = useRef(false);

  useEffect(() => {
    lenisRef.current = lenis;
    if (lenis && !done.current) {
      lenis.scrollTo(0, { immediate: true, force: true });
      lenis.stop();
    }
  }, [lenis]);

  useGSAP(() => {
    const el = root.current!;
    const finish = () => {
      done.current = true;
      lenisRef.current?.start();
      el.style.display = "none";
    };
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: reduce)", finish);
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const count = el.querySelector<HTMLElement>("[data-count-up]")!;
      const bar = el.querySelector<HTMLElement>("[data-bar]")!;
      const lines = gsap.utils.toArray<HTMLElement>("[data-hero-line]");
      const figs = gsap.utils.toArray<HTMLElement>("[data-hero-fig]");
      const imgs = figs.map((f) => f.querySelector("img")).filter((x): x is HTMLImageElement => !!x);
      const fades = gsap.utils.toArray<HTMLElement>("[data-hero-fade]");
      const n = { v: 0 };

      gsap.set(lines, { yPercent: -105 });
      gsap.set(figs, { clipPath: "inset(100% 0% 0% 0%)" });
      gsap.set(imgs, { scale: 1.15, transition: "none" });
      gsap.set(fades, { autoAlpha: 0, y: 14 });

      const tl = gsap.timeline({ defaults: { ease: "expo.out" } });
      tl.to(
        n,
        {
          v: 100,
          duration: 0.9,
          ease: "power2.inOut",
          onUpdate: () => {
            count.textContent = String(Math.round(n.v)).padStart(3, "0");
          },
        },
        0,
      )
        .fromTo(bar, { scaleX: 0 }, { scaleX: 1, duration: 0.9, ease: "power2.inOut" }, 0)
        .to(el, { yPercent: -100, duration: 0.9, ease: "expo.inOut" }, 1)
        .to(figs, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1, ease: "expo.inOut", stagger: 0.12 }, 1.1)
        .to(imgs, { scale: 1, duration: 1.5, stagger: 0.12, clearProps: "transform,transition" }, 1.1)
        .to(lines, { yPercent: 0, duration: 1, stagger: 0.0625 }, 1.45)
        .to(fades, { autoAlpha: 1, y: 0, duration: 0.8, stagger: 0.05 }, 1.6)
        .add(finish, 1.6);

      return () => tl.kill();
    });
  });

  return (
    <div ref={root} className="v3-loader" aria-hidden>
      <span data-bar className="v3-loader-bar" />
      <span data-count-up className="v3-loader-count tabular">
        000
      </span>
    </div>
  );
}

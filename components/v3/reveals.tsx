"use client";

import { gsap, useGSAP } from "@/lib/gsap";

export default function Reveals() {
  useGSAP(() => {
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.utils.toArray<HTMLElement>(".theme-v3 [data-reveal]").forEach((el) => {
        const scope = el.closest<HTMLElement>("[data-reveal-scope]");
        const order = scope ? [...scope.querySelectorAll("[data-reveal]")].indexOf(el) : 0;
        gsap.fromTo(
          el,
          { autoAlpha: 0, y: 28 },
          {
            autoAlpha: 1,
            y: 0,
            duration: 1,
            delay: order * 0.0625,
            ease: "expo.out",
            scrollTrigger: { trigger: scope ?? el, start: scope ? "top 50%" : "top 85%", once: true },
          },
        );
      });

      gsap.utils.toArray<HTMLElement>(".theme-v3 [data-lines]").forEach((group) =>
        gsap.fromTo(
          group.querySelectorAll("[data-line]"),
          { yPercent: 110 },
          {
            yPercent: 0,
            duration: 1,
            ease: "expo.out",
            stagger: 0.0625,
            scrollTrigger: { trigger: group, start: "top 85%", once: true },
          },
        ),
      );

      gsap.utils.toArray<HTMLElement>(".theme-v3 [data-count]").forEach((el) => {
        const to = Number(el.dataset.count);
        const n = { v: 0 };
        el.textContent = "0";
        gsap.to(n, {
          v: to,
          duration: 1.2,
          ease: "power2.out",
          onUpdate: () => {
            el.textContent = String(Math.round(n.v));
          },
          scrollTrigger: { trigger: el, start: "top 85%", once: true },
        });
      });

      gsap.utils.toArray<HTMLElement>(".theme-v3 [data-parallax]").forEach((el) =>
        gsap.fromTo(
          el,
          { yPercent: -8 },
          {
            yPercent: 8,
            ease: "none",
            scrollTrigger: { trigger: el.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        ),
      );
    });
  });

  return null;
}

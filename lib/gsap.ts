"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { Flip } from "gsap/Flip";
import { CustomEase } from "gsap/CustomEase";
import { useGSAP } from "@gsap/react";

gsap.registerPlugin(ScrollTrigger, Flip, CustomEase, useGSAP);

gsap.ticker.lagSmoothing(0);

CustomEase.create("bysan", "M0,0 C0.294,-0.002 0.208,0.996 1,1");
CustomEase.create("unroll", "M0,0 C0.294,-0.002 0.208,0.996 1,1");
CustomEase.create("knko", "0.17,0.84,0.44,1");

export { gsap, ScrollTrigger, Flip, CustomEase, useGSAP };

export function revealIn(scope: Element) {
  const q = gsap.utils.selector(scope);

  q("[data-rule]").forEach((el) => {
    gsap.fromTo(
      el,
      { scaleX: 0 },
      {
        scaleX: 1,
        duration: 1.6,
        ease: "expo.out",
        scrollTrigger: { trigger: el, start: "top 92%" },
      },
    );
  });

  q("[data-rise]").forEach((el) => {
    gsap.fromTo(
      el,
      { yPercent: 105 },
      {
        yPercent: 0,
        duration: 1.3,
        ease: "expo.out",
        delay: Number((el as HTMLElement).dataset.delay ?? 0),
        scrollTrigger: { trigger: el.parentElement ?? el, start: "top 90%" },
      },
    );
  });

  q("[data-fade]").forEach((el) => {
    gsap.fromTo(
      el,
      { y: 40, autoAlpha: 0 },
      {
        y: 0,
        autoAlpha: 1,
        duration: 1.3,
        ease: "expo.out",
        delay: Number((el as HTMLElement).dataset.delay ?? 0),
        scrollTrigger: { trigger: el, start: "top 92%" },
      },
    );
  });
}

export function animateFigures(scope: Element) {
  gsap.utils.toArray<HTMLElement>("[data-fig]", scope).forEach((fig) => {
    const mask = fig.querySelector("[data-mask]") as HTMLElement;
    const media = fig.querySelector("[data-media]") as HTMLElement;
    const caption = fig.querySelectorAll("[data-caption]");
    const speed = Number(fig.dataset.speed ?? 0);
    const full = fig.dataset.full === "true";

    gsap
      .timeline({ scrollTrigger: { trigger: fig, start: "top 86%" } })
      .fromTo(
        mask,
        { clipPath: "inset(100% 0% 0% 0%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: 1.6, ease: "bysan" },
        0,
      )
      .fromTo(
        media,
        { scale: full ? 1.5 : 1.45 },
        { scale: full ? 1.25 : 1.18, duration: 2.2, ease: "expo.out" },
        0.1,
      )
      .fromTo(
        caption,
        { yPercent: 100, autoAlpha: 0 },
        { yPercent: 0, autoAlpha: 1, duration: 1.2, ease: "expo.out", stagger: 0.06 },
        0.5,
      );

    if (speed) {
      gsap.fromTo(
        fig,
        { y: () => (speed * window.innerHeight) / 100 },
        {
          y: () => (-speed * window.innerHeight) / 100,
          ease: "none",
          scrollTrigger: {
            trigger: fig,
            start: "top bottom",
            end: "bottom top",
            scrub: true,
            invalidateOnRefresh: true,
          },
        },
      );
    }

    gsap.fromTo(
      media,
      { yPercent: full ? -12 : -7 },
      {
        yPercent: full ? 12 : 7,
        ease: "none",
        scrollTrigger: {
          trigger: fig,
          start: "top bottom",
          end: "bottom top",
          scrub: true,
        },
      },
    );
  });
}

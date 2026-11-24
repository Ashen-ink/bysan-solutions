"use client";

import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";

function build(node: Element) {
  const tl = gsap.timeline({ paused: true });
  const cols = node.querySelectorAll("[data-col]");
  if (cols.length) {
    tl.fromTo(cols, { yPercent: -105, y: 0 }, { yPercent: 0, duration: 1.3, ease: "expo.out", stagger: 0.08 }, 0);
  }
  if (node.hasAttribute("data-fade")) {
    tl.fromTo(node, { y: 30, autoAlpha: 0 }, { y: 0, autoAlpha: 1, duration: 1.3, ease: "expo.out" }, 0);
  }
  const mask = node.querySelector("[data-mask]");
  if (mask) {
    tl.fromTo(mask, { clipPath: "inset(0% 0% 100% 0%)" }, { clipPath: "inset(0% 0% 0% 0%)", duration: 1.5, ease: "unroll" }, 0);
    tl.fromTo(node.querySelector("[data-media]"), { scale: 1.15 }, { scale: 1, duration: 2.2, ease: "expo.out" }, 0);
  }
  node.querySelectorAll<HTMLElement>("[data-count]").forEach((c) => {
    const to = Number(c.dataset.count);
    const o = { v: 0 };
    c.textContent = "0";
    tl.fromTo(
      o,
      { v: 0 },
      {
        v: to,
        duration: 2.4,
        ease: "expo.out",
        onUpdate: () => {
          c.textContent = Math.round(o.v).toLocaleString("en-US");
        },
      },
      0.2,
    );
  });
  return tl;
}

export default function Reveals() {
  useGSAP(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) {
      document.documentElement.classList.remove("js");
      return;
    }

    const seen = new WeakSet<Element>();
    const setup = () => {
      let added = 0;
      gsap.utils.toArray<HTMLElement>("[data-reveal], [data-fade]").forEach((node) => {
        if (seen.has(node)) return;
        seen.add(node);
        if (node.parentElement?.closest("[data-reveal]")) return;
        added++;
        const tl = build(node);
        const st = ScrollTrigger.create({
          trigger: node,
          start: "top 90%",
          end: "bottom top",
          onEnter: () => tl.play(),
          onLeave: () => tl.pause(0),
          onEnterBack: () => tl.play(),
          onLeaveBack: () => tl.reverse(),
        });
        if (window.scrollY > st.start && window.scrollY < st.end) tl.play();
      });
      gsap.utils.toArray<HTMLElement>("[data-media]").forEach((m) => {
        if (seen.has(m)) return;
        seen.add(m);
        added++;
        gsap.fromTo(
          m,
          { yPercent: -4 },
          {
            yPercent: 4,
            ease: "none",
            scrollTrigger: { trigger: m.parentElement, start: "top bottom", end: "bottom top", scrub: true },
          },
        );
      });
      return added;
    };
    setup();

    const mo = new MutationObserver(() => {
      if (setup()) ScrollTrigger.refresh();
    });
    const main = document.querySelector("main");
    if (main) {
      mo.observe(main, { childList: true, subtree: true });
    }
    return () => mo.disconnect();
  });
  return null;
}

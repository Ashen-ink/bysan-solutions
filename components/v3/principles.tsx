"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { principles } from "@/lib/content";

export default function Principles() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
      const D = reduce ? 0 : 1;
      const slides = gsap.utils.toArray<HTMLElement>(".pr-slide", root.current);
      const index = gsap.utils.toArray<HTMLElement>(".pr-index li", root.current);
      const parts = slides.map((s) => ({
        text: gsap.utils.toArray<HTMLElement>("[data-line]", s),
        frames: gsap.utils.toArray<HTMLElement>(".pr-img", s),
        imgs: gsap.utils.toArray<HTMLElement>(".pr-img img", s),
      }));
      const OFF = 120;
      const all = (k: number) => [...parts[k].text, ...parts[k].frames, ...parts[k].imgs];
      const hide = (k: number) => {
        gsap.killTweensOf(all(k));
        gsap.set(parts[k].text, { yPercent: OFF });
        gsap.set(parts[k].frames, { clipPath: "inset(100% 0% 0% 0%)" });
      };
      slides.forEach((_, k) => k > 0 && hide(k));

      let cur = 0;
      let z = 1;
      let swap: gsap.core.Timeline | null = null;
      const go = (i: number) => {
        if (i === cur) return;
        swap?.progress(1).kill();
        const dir = i > cur ? 1 : -1;
        const prev = cur;
        cur = i;
        parts.forEach((_, k) => k !== prev && k !== i && hide(k));
        slides[i].style.zIndex = String(++z);
        index.forEach((li, k) => (li.dataset.on = String(k === i)));

        const out = parts[prev];
        const inn = parts[i];
        const roll = { duration: 0.9 * D, ease: "power3.inOut", stagger: 0.06 };
        swap = gsap
          .timeline({ onComplete: () => hide(prev) })
          .fromTo(out.text, { yPercent: 0 }, { yPercent: -OFF * dir, ...roll }, 0)
          .fromTo(inn.text, { yPercent: OFF * dir }, { yPercent: 0, ...roll }, 0)
          .fromTo(
            inn.frames,
            { clipPath: dir > 0 ? "inset(100% 0% 0% 0%)" : "inset(0% 0% 100% 0%)" },
            { clipPath: "inset(0% 0% 0% 0%)", duration: 1.1 * D, ease: "expo.out", stagger: 0.08 },
            0,
          )
          .fromTo(inn.imgs, { scale: 1.12 }, { scale: 1, duration: 1.4 * D, ease: "expo.out", stagger: 0.08 }, 0);
      };

      const N = slides.length;
      ScrollTrigger.create({
        trigger: root.current,
        start: "top top",
        end: () => `+=${(N - 1) * window.innerHeight * 0.7}`,
        pin: true,
        invalidateOnRefresh: true,
        onUpdate: (self) => go(Math.min(N - 1, Math.floor(self.progress * N))),
      });
    },
    { scope: root },
  );

  return (
    <section id="principles" ref={root} className="v3-pr">
      {principles.map((p, i) => (
        <div key={p.key} className="pr-slide" style={{ zIndex: i === 0 ? 1 : 0 }}>
          <h3 className="pr-title">
            {p.cn.map((l) => (
              <span key={l} className="line">
                <span data-line>{l.replace(/。$/, "")}</span>
              </span>
            ))}
          </h3>
          <div className="pr-row">
            {p.images.map((im) => (
              <figure key={im.src} className="pr-shot">
                <span className="pr-img">
                  <Image src={im.src} alt={im.cn} fill sizes="32vw" className="object-cover" />
                </span>
                <figcaption className="line t-small grey">
                  <span data-line>{im.cn}</span>
                </figcaption>
              </figure>
            ))}
          </div>
        </div>
      ))}
      <ol className="pr-index t-small" aria-hidden>
        {principles.map((p, i) => (
          <li key={p.key} data-on={i === 0}>
            {p.key}
          </li>
        ))}
      </ol>
    </section>
  );
}

"use client";

import { type CSSProperties, useRef } from "react";
import { gsap, revealIn, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { about } from "@/lib/content";
import Clauses from "@/components/clauses";

const fmt = (n: number) => n.toLocaleString("en-US");

const PHRASES = about.phrases.map((ph, i, all) => {
  const start = all.slice(0, i).reduce((n, p) => n + Array.from(p).length, 0);
  return Array.from(ph).map((c, j) => ({ c, i: start + j }));
});
const CHAR_COUNT = PHRASES.flat().length;
const INK_BAND = 10;

export default function About() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealIn(root.current!);

        const para = q("[data-scrub]")[0] as HTMLElement;
        const setU = (u: number) => para.style.setProperty("--u", u.toFixed(2));
        setU(0);
        ScrollTrigger.create({
          trigger: para,
          start: "top 78%",
          end: "bottom 42%",
          onUpdate: (self) => setU(self.progress * (CHAR_COUNT - 1 + INK_BAND)),
        });

        q("[data-count]").forEach((el) => {
          const to = Number((el as HTMLElement).dataset.count);
          const o = { v: 0 };
          el.textContent = "0";
          gsap.to(o, {
            v: to,
            duration: 2.4,
            ease: "expo.out",
            scrollTrigger: { trigger: el, start: "top 92%" },
            onUpdate: () => {
              el.textContent = fmt(Math.round(o.v));
            },
          });
        });

        return () => para.style.removeProperty("--u");
      });
    },
    { scope: root },
  );

  return (
    <section id="about" ref={root} className="grid-swiss relative bg-paper pt-[24vh] pb-[22vh]">
      <div className="col-span-10">
        <p className="t-label mb-[2.4vh] text-mute">
          <span className="mask">
            <span data-rise className="block">
              关于
            </span>
          </span>
        </p>
        <p data-scrub className="t-title leading-[1.16] font-normal tracking-[-0.02em]">
          {PHRASES.map((chars, i) => (
            <span key={i} className="whitespace-nowrap">
              {chars.map(({ c, i: idx }) => (
                <span key={idx} data-char style={{ "--i": idx } as CSSProperties}>
                  {c}
                </span>
              ))}
            </span>
          ))}
        </p>
      </div>

      <div data-fade className="col-span-6 col-start-7 mt-[22vh]">
        <p className="t-label mb-[1.6vh] text-mute">合伙人</p>
        <p className="t-text">
          <Clauses text={about.partners} />
        </p>
      </div>

      <div className="col-span-12 mt-[22vh] grid grid-cols-4 gap-x-[var(--gutter)]">
        {about.stats.map((s) => (
          <div key={s.cn}>
            <p className="t-label text-mute">{s.cn}</p>
            <p className="tabular mt-[2vh] t-title leading-[0.8] tracking-[-0.05em]">
              <span data-count={s.value}>{fmt(s.value)}</span>
              <span className="text-accent">{s.suffix}</span>
            </p>
          </div>
        ))}
      </div>
    </section>
  );
}

"use client";

import { type CSSProperties, Fragment, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { project, type Project } from "@/lib/content";
import InlineImg from "@/components/v3/inline-img";

const TEXT: (string | Project)[] = [
  "彼山是一家专注于城市、商业",
  project("c-park-shanghai"),
  "与生活方式的咨询与设计机构。通过策划、设计与运营的跨领域协作，参与不同尺度的",
  project("sanlin-riverside-shanghai"),
  "城市发展、项目开发与产品创新，探索空间价值",
  project("beitun-between-shanghai"),
  "与生活体验的持续提升。",
];

type Seg = { chars: { c: string; i: number }[] } | { p: Project; at: number };
const SEGS: Seg[] = [];
let count = 0;
for (const x of TEXT) {
  if (typeof x === "string") SEGS.push({ chars: Array.from(x).map((c) => ({ c, i: count++ })) });
  else SEGS.push({ p: x, at: count - 1 });
}
const N = count;
const BAND = 12;

export default function About() {
  const para = useRef<HTMLParagraphElement>(null);

  useGSAP(() => {
    const el = para.current!;
    const mm = gsap.matchMedia();
    mm.add("(prefers-reduced-motion: no-preference)", () => {
      const chars = gsap.utils.toArray<HTMLElement>("[data-char]", el);
      const gaps = gsap.utils.toArray<HTMLElement>("[data-at]", el);
      const open = gaps.map(() => false);
      let followers: HTMLElement[][] = gaps.map(() => []);

      const measure = () => {
        el.dataset.measuring = "";
        [...followers.flat(), ...gaps].forEach((c) => {
          delete c.dataset.follow;
          c.style.removeProperty("--shift");
        });
        const fs = parseFloat(getComputedStyle(el).fontSize);
        const plans = gaps.map((g) => {
          const at = Number(g.dataset.at);
          const gr = g.getBoundingClientRect();
          const margin = parseFloat(getComputedStyle(g).marginLeft);
          const mid = gr.top + gr.height / 2;
          const list: HTMLElement[] = [];
          for (let j = at + 1; j < chars.length; j++) {
            const r = chars[j].getBoundingClientRect();
            if (Math.abs(r.top + r.height / 2 - mid) > fs * 0.5) break;
            list.push(chars[j]);
          }
          const px = list.length ? list[0].getBoundingClientRect().left - (gr.left - margin) : gr.width + 2 * margin;
          return { list, shift: `${(px / fs).toFixed(3)}em` };
        });
        followers = plans.map(({ list, shift }, n) => {
          gaps[n].style.setProperty("--shift", shift);
          list.forEach((c) => {
            c.dataset.follow = "";
            c.dataset.open = String(open[n]);
            c.style.setProperty("--shift", shift);
          });
          return list;
        });
        void el.offsetWidth;
        delete el.dataset.measuring;
      };

      const apply = (k: number) => {
        el.style.setProperty("--k", k.toFixed(2));
        gaps.forEach((g, n) => {
          const on = k > Number(g.dataset.at) + 0.5;
          if (on === open[n] && g.dataset.open) return;
          open[n] = on;
          g.dataset.open = String(on);
          followers[n].forEach((c) => (c.dataset.open = String(on)));
        });
      };

      const st = ScrollTrigger.create({
        trigger: el,
        start: "top 80%",
        end: "bottom 38%",
        onUpdate: (self) => apply(self.progress * (N - 1 + BAND)),
        onRefresh: (self) => {
          measure();
          apply(self.progress * (N - 1 + BAND));
        },
      });
      measure();
      apply(st.progress * (N - 1 + BAND));

      return () => {
        el.style.removeProperty("--k");
        gaps.forEach((g) => {
          delete g.dataset.open;
          g.style.removeProperty("--shift");
        });
        followers.flat().forEach((c) => {
          delete c.dataset.follow;
          delete c.dataset.open;
          c.style.removeProperty("--shift");
        });
      };
    });
  });

  return (
    <section id="about" className="v3-about halves">
      <div />
      <p ref={para} className="about-text">
        {SEGS.map((s, n) =>
          "chars" in s ? (
            <Fragment key={n}>
              {s.chars.map(({ c, i }) => (
                <span key={i} data-char {...(i === N - 1 ? { "data-end": "" } : {})} style={{ "--i": i } as CSSProperties}>
                  {c}
                </span>
              ))}
            </Fragment>
          ) : (
            <InlineImg key={n} p={s.p} at={s.at} />
          ),
        )}
      </p>
    </section>
  );
}

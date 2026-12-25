"use client";

import { type CSSProperties, Fragment, useRef } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { project, type Project } from "@/lib/content";
import type { HomeLanguage } from "@/lib/home";
import { homeIntroduction } from "@/lib/home-introduction";
import InlineImg from "./inline-img";
import "./about-text.css";

const photos = [
  project("c-park-shanghai"),
  project("sanlin-riverside-shanghai"),
  project("beitun-between-shanghai"),
];

type Seg = { chars: { c: string; i: number }[] } | { p: Project; at: number };
function typeset(language: HomeLanguage) {
  const segments: Seg[] = [];
  let count = 0;
  homeIntroduction[language].text.forEach((text, i) => {
    segments.push({ chars: Array.from(text, c => ({ c, i: count++ })) });
    if (photos[i]) segments.push({ p: photos[i], at: count - 1 });
  });
  return { segments, count };
}
const paragraphs = { zh: typeset("zh"), en: typeset("en") };
const BAND = 12;

export default function AboutText({ language = "zh" }: { language?: HomeLanguage }) {
  const { segments, count: N } = paragraphs[language];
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
        start: "top 90%",
        end: "bottom 75%",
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
    <p ref={para} className="about-text">
      {segments.map((s, n) =>
        "chars" in s ? (
          <Fragment key={n}>
            {s.chars.map(({ c, i }) => (
              <span key={i} data-char {...(i === N - 1 ? { "data-end": "" } : {})} style={{ "--i": i } as CSSProperties}>
                {c}
              </span>
            ))}
          </Fragment>
        ) : (
          <InlineImg key={n} p={s.p} at={s.at} language={language} />
        ),
      )}
    </p>
  );
}

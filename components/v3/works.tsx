"use client";

import { useMemo, useRef, useState } from "react";
import { gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { atlas, works } from "@/lib/content";
import Figure from "@/components/v3/figure";

const ALL = "全部";
const COUNT = new Map<string, number>();
works.forEach((w) => COUNT.set(w.category, (COUNT.get(w.category) ?? 0) + 1));
const CATS = [ALL, ...[...COUNT.keys()].sort((a, b) => COUNT.get(b)! - COUNT.get(a)!)];
const countOf = (c: string) => (c === ALL ? works.length : (COUNT.get(c) ?? 0));
const BIG = [3, 0, 1, 2];
const TYPE_DESC: Record<string, string> = {
  片区规划: "面向城市片区与大型综合开发，探索区域发展定位、空间结构与整体发展策略。",
  项目策略: "面向具体开发项目，构建项目定位、功能组合、业态规划与空间场景策略。",
  场景创新: "围绕新技术、新业务与新生活方式，探索创新场景与空间体验的融合方式。",
  产品线研究: "面向开发商与运营商的产品体系，研究产品定位、标准体系、空间原则与创新方向。",
};

export default function Works() {
  const root = useRef<HTMLElement>(null);
  const wall = useRef<HTMLDivElement>(null);
  const desc = useRef<HTMLParagraphElement>(null);
  const [cat, setCat] = useState(ALL);
  const [pick, setPick] = useState(ALL);
  const goal = useRef(ALL);
  const laid = useRef(ALL);
  const phase = useRef<"idle" | "out" | "in">("idle");
  const swapped = useRef(false);
  const fromH = useRef(0);
  const run = useRef(0);
  const ctx = useRef<gsap.Context | null>(null);
  const inCtx = (fn: () => void) => (ctx.current ? ctx.current.add(fn) : fn());

  const layout = useMemo(() => {
    const keep = (w: (typeof works)[number]) => cat === ALL || w.category === cat;
    const total = works.filter(keep).length;
    let n = 0;
    return works.map((w) => {
      if (!keep(w)) return { show: false, big: false };
      const i = n++;
      const row = Math.floor(i / 4);
      const inRow = Math.min(4, total - row * 4);
      return { show: true, big: i % 4 === BIG[row % 4] % inRow };
    });
  }, [cat]);
  const shown = layout.filter((l) => l.show).length;

  const figsOf = () => gsap.utils.toArray<HTMLElement>('[data-card]:not([data-hidden="true"]) .fig', wall.current);

  const playIn = () => {
    phase.current = "in";
    const id = ++run.current;
    const w = wall.current!;
    const figs = figsOf();
    const imgs = figs.map((f) => f.querySelector("img")!);
    gsap.set(figs, { clipPath: "inset(100% 0% 0% 0%)" });
    gsap.set(imgs, { scale: 1.15, transition: "none" });
    gsap.set(w, { height: "auto" });
    const h1 = w.offsetHeight;
    gsap.set(w, { height: fromH.current });
    const decoded = Promise.all(imgs.map((im) => im.decode().catch(() => undefined)));
    Promise.race([decoded, new Promise((r) => setTimeout(r, 450))]).then(() =>
      inCtx(() => {
        if (id !== run.current) return;
        gsap.to(w, {
          height: h1,
          duration: 0.9,
          ease: "expo.out",
          clearProps: "height",
          onComplete: () => ScrollTrigger.refresh(),
        });
        gsap.to(desc.current, { autoAlpha: 1, duration: 0.6, ease: "power2.out" });
        gsap.to(figs, {
          clipPath: "inset(0% 0% 0% 0%)",
          duration: 1,
          ease: "expo.out",
          stagger: 0.0625,
          clearProps: "clipPath",
          onComplete: () => {
            if (id === run.current) phase.current = "idle";
          },
        });
        gsap.to(imgs, {
          scale: 1,
          duration: 1.2,
          ease: "expo.out",
          stagger: 0.0625,
          clearProps: "transform,transition",
        });
      }),
    );
  };

  useGSAP(
    (context) => {
      ctx.current = context;
      laid.current = cat;
      if (!swapped.current) return;
      swapped.current = false;
      playIn();
    },
    { dependencies: [cat], scope: root },
  );

  useGSAP(
    () => {
      ScrollTrigger.create({
        trigger: wall.current,
        start: "top bottom",
        once: true,
        onEnter: () => wall.current?.querySelectorAll("img").forEach((im) => (im.loading = "eager")),
      });
    },
    { scope: root },
  );

  const playOut = () => {
    phase.current = "out";
    run.current++;
    const w = wall.current!;
    const figs = figsOf();
    gsap.killTweensOf([w, ...figs, ...figs.map((f) => f.querySelector("img"))]);
    fromH.current = w.offsetHeight;
    gsap.set(w, { height: fromH.current });
    gsap.to(desc.current, { autoAlpha: 0, duration: 0.3, ease: "power2.in" });
    gsap.to(figs, {
      clipPath: "inset(0% 0% 100% 0%)",
      duration: 0.45,
      ease: "power2.in",
      stagger: { amount: 0.12 },
      onComplete: () => {
        if (goal.current === laid.current) {
          playIn();
        } else {
          swapped.current = true;
          setCat(goal.current);
        }
      },
    });
  };

  const choose = (c: string) => {
    setPick(c);
    goal.current = c;
    if (phase.current === "out") return;
    if (c === laid.current) return;
    if (window.matchMedia("(prefers-reduced-motion: reduce)").matches) {
      setCat(c);
      return;
    }
    inCtx(playOut);
  };

  return (
    <section id="works" ref={root} className="v3-works">
      <div className="v3-works-head">
        <h2 className="v3-works-title" data-lines>
          <span className="line">
            <span data-line>精选作品</span>
          </span>
        </h2>
      </div>

      <div className="v3-works-bar t-small">
        <div className="v3-filters" role="group" aria-label="按类型筛选">
          {CATS.map((c) => (
            <button key={c} type="button" aria-pressed={c === pick} onClick={() => choose(c)}>
              {c}
              <sup className="tabular">{countOf(c)}</sup>
            </button>
          ))}
        </div>
        <p className="grey tabular">
          此处精选 {shown} 个 · 作品地图收录 {atlas.projects} 个项目
        </p>
      </div>

      <p ref={desc} className="v3-type-desc t-small grey">
        {TYPE_DESC[cat] ?? ""}
      </p>

      <div ref={wall} className="v3-wall">
        {works.map((w, i) => (
          <article
            key={w.slug}
            data-card
            className="v3-card"
            data-big={layout[i].big}
            data-hidden={!layout[i].show}
          >
            <Figure p={w} sizes="(min-width: 1024px) 30vw, 50vw" reveal />
          </article>
        ))}
      </div>
    </section>
  );
}

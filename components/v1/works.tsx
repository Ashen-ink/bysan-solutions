"use client";

import { useEffect, useRef, useState } from "react";
import { Flip, gsap, revealIn, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { atlas, works } from "@/lib/content";
import { createHoverPreview, type HoverPreview } from "@/lib/gl/hover-preview";
import Featured from "@/components/v1/featured";

const FILTERS = [{ cn: "全部" }, { cn: "策划" }, { cn: "设计" }, { cn: "运营" }] as const;
type FilterKey = (typeof FILTERS)[number]["cn"];
const pad = (n: number) => String(n).padStart(2, "0");
const count = (f: FilterKey) => (f === "全部" ? works.length : works.filter((w) => w.service === f).length);
const nameOf = (w: (typeof works)[number]) =>
  w.city && w.cn.endsWith(`·${w.city}`) ? w.cn.slice(0, -(w.city.length + 1)) : w.cn;

export default function Works() {
  const root = useRef<HTMLElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const preview = useRef<HoverPreview | null>(null);
  const flipState = useRef<Flip.FlipState | null>(null);
  const [filter, setFilter] = useState<FilterKey>("全部");

  useEffect(() => {
    let alive = true;
    createHoverPreview(canvas.current!).then((p) => {
      if (!alive) return p?.destroy();
      preview.current = p;
      p?.preload(works.map((w) => w.image));
    });
    return () => {
      alive = false;
      preview.current?.destroy();
      preview.current = null;
    };
  }, []);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealIn(root.current!);
        gsap.fromTo(
          "[data-row-inner]",
          { yPercent: 100, autoAlpha: 0 },
          {
            yPercent: 0,
            autoAlpha: 1,
            duration: 1.2,
            ease: "expo.out",
            stagger: 0.04,
            clearProps: "opacity,visibility,transform",
            scrollTrigger: { trigger: "[data-list]", start: "top 80%" },
          },
        );
      });
    },
    { scope: root },
  );

  useGSAP(
    () => {
      const state = flipState.current;
      if (!state) return;
      flipState.current = null;
      Flip.from(state, {
        duration: 0.9,
        ease: "expo.inOut",
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, x: 40 }, { autoAlpha: 1, x: 0, duration: 0.9, ease: "expo.out" }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, x: -40, duration: 0.4, ease: "power2.in" }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    },
    { dependencies: [filter], scope: root },
  );

  const choose = (f: FilterKey) => {
    if (f === filter) return;
    flipState.current = Flip.getState(gsap.utils.toArray("[data-row]", root.current));
    setFilter(f);
  };

  return (
    <section id="works" ref={root} className="relative bg-paper pt-[20vh] pb-[16vh]">
      <canvas
        ref={canvas}
        aria-hidden
        className="pointer-events-none fixed inset-0 z-[45] h-screen w-screen"
      />

      <div className="grid-swiss items-end">
        <div className="col-span-8">
          <p className="t-label mb-[2.4vh] text-mute">
            <span className="mask">
              <span data-rise className="block">
                作品
              </span>
            </span>
          </p>
          <h2 className="t-title">
            <span className="mask">
              <span data-rise className="block">
                在不同尺度上，
              </span>
            </span>
            <span className="mask">
              <span data-rise data-delay="0.08" className="block">
                回应城市的问题。
              </span>
            </span>
          </h2>
        </div>
        <p className="t-label tabular col-span-4 text-right text-mute">
          <span className="mask">
            <span data-rise className="block">
              作品地图收录 {atlas.projects} 个项目 · {atlas.cities} 座城市 · 此处精选 {works.length} 个
            </span>
          </span>
        </p>
      </div>

      <Featured />

      <div className="grid-swiss mt-[26vh] items-end">
        <h3 className="t-title col-span-6">
          <span className="mask">
            <span data-rise className="block">
              全部项目
            </span>
          </span>
        </h3>
        <div className="col-span-6 flex items-start justify-end gap-[1.6vw]">
          {FILTERS.map((f) => (
            <button
              key={f.cn}
              type="button"
              onClick={() => choose(f.cn)}
              className={`t-label group cursor-pointer text-left transition-colors duration-500 ${
                filter === f.cn ? "text-ink" : "text-mute hover:text-ink"
              }`}
            >
              <span className="block">
                {f.cn}
                <sup className="tabular ml-[0.3em]">{pad(count(f.cn))}</sup>
              </span>
              <span
                className={`mt-[0.6vh] block h-px origin-left bg-ink transition-transform duration-700 ease-expo ${
                  filter === f.cn ? "scale-x-100" : "scale-x-0"
                }`}
              />
            </button>
          ))}
        </div>
      </div>

      <ul
        data-list
        className="group/list px-margin mt-[6vh]"
        onMouseLeave={() => preview.current?.hide()}
      >
        {works.map((w) => (
          <li
            key={w.slug}
            data-row
            className={`group/row ${filter === "全部" || w.service === filter ? "" : "hidden"}`}
            onMouseEnter={() => preview.current?.show(w.image)}
          >
            <div className="overflow-hidden">
              <div
                data-row-inner
                className="flex items-center justify-between gap-[2vw] py-[1.8vh] transition-opacity duration-500 group-hover/list:opacity-25 group-hover/row:!opacity-100"
              >
                <span className="min-w-0">
                  <span className="block text-[2.6vw] leading-[1.2] font-semibold tracking-[-0.02em] transition-transform duration-700 ease-expo group-hover/row:translate-x-[1.2vw]">
                    {nameOf(w)}
                  </span>
                </span>
                <span className="t-label shrink-0 text-right">
                  <span className="block">{w.city}</span>
                  <span className="block text-mute">{w.client}</span>
                </span>
              </div>
            </div>
          </li>
        ))}
      </ul>
    </section>
  );
}

"use client";

import { useRef, useState } from "react";
import { Flip, gsap, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { atlas, panorama, works } from "@/lib/content";
import { Head, Lines, Tile } from "./parts";

const FILTERS = ["全部", "策划", "设计", "运营"] as const;
type FilterKey = (typeof FILTERS)[number];
const count = (f: FilterKey) => (f === "全部" ? works.length : works.filter((w) => w.service === f).length);

const BENTO = ["col-span-8 row-span-6", "col-span-4 row-span-3", "col-span-4 row-span-3", "col-span-5 row-span-4", "col-span-7 row-span-4"];

export default function Works() {
  const root = useRef<HTMLElement>(null);
  const state = useRef<Flip.FlipState | null>(null);
  const [filter, setFilter] = useState<FilterKey>("全部");

  useGSAP(
    () => {
      const s = state.current;
      if (!s) return;
      state.current = null;
      const rows = gsap.utils.toArray<HTMLElement>("[data-row]:not(.hidden)", root.current);
      gsap.set(rows.map((r) => r.querySelector("[data-mask]")), { clipPath: "inset(0% 0% 0% 0%)" });
      gsap.set(rows.flatMap((r) => Array.from(r.querySelectorAll("[data-col]"))), { yPercent: 0 });
      Flip.from(s, {
        duration: 0.9,
        ease: "expo.inOut",
        absolute: true,
        onEnter: (els) => gsap.fromTo(els, { autoAlpha: 0, y: 30 }, { autoAlpha: 1, y: 0, duration: 0.8, ease: "expo.out" }),
        onLeave: (els) => gsap.to(els, { autoAlpha: 0, duration: 0.3 }),
        onComplete: () => ScrollTrigger.refresh(),
      });
    },
    { dependencies: [filter], scope: root },
  );

  const choose = (f: FilterKey) => {
    if (f === filter) return;
    state.current = Flip.getState(gsap.utils.toArray("[data-row]", root.current));
    setFilter(f);
  };

  return (
    <section id="works" ref={root} className="grid-page relative gap-y-[12vh] pt-[24vh] pb-[18vh]">
      <Head label="作品" title={["在不同尺度上，", "回应城市的问题。"]}>
        <Lines
          lines={[`作品地图收录 ${atlas.projects} 个项目 · ${atlas.cities} 座城市 · 此处精选 ${works.length} 个`]}
          className="t-label tabular mt-[2.4vh] text-mute"
        />
      </Head>

      <div className="col-span-12 grid auto-rows-[7vw] grid-cols-12 gap-[var(--gutter)]">
        {panorama.featured.map(({ p, line }, i) => (
          <Tile key={p.slug} src={p.image} alt={p.cn} sizes={i === 0 ? "66vw" : "50vw"} className={BENTO[i]}>
            <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/55 via-black/5 to-black/0" />
            <div className="absolute inset-x-[1.6vw] bottom-[1.6vw] flex items-end justify-between gap-[2vw] text-white">
              <div>
                <Lines lines={[`${p.client} · ${p.service} · ${p.category}`]} className="t-label text-white/75" />
                <Lines lines={[p.cn]} className="t-title mt-[0.8vh] whitespace-nowrap" />
              </div>
              {line ? <Lines lines={[line]} className="t-text max-w-[22vw] text-right" /> : null}
            </div>
          </Tile>
        ))}
      </div>

      <div className="col-span-12 flex items-end justify-between">
        <Lines lines={["全部项目"]} className="t-title" />
        <div className="flex gap-[1.6vw] pb-[0.6vh]">
          {FILTERS.map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => choose(f)}
              className={`t-label cursor-pointer transition-colors duration-500 ${
                filter === f ? "text-ink" : "text-faint hover:text-ink"
              }`}
            >
              {f}
              <sup className="tabular ml-[0.3em]">{count(f)}</sup>
            </button>
          ))}
        </div>
      </div>

      <ul className="col-span-12 grid grid-cols-4 gap-x-[var(--gutter)] gap-y-[7vh]">
        {works.map((w) => (
          <li
            key={w.slug}
            data-row
            className={`group ${filter === "全部" || w.service === filter ? "" : "hidden"}`}
          >
            <Tile src={w.image} alt={w.cn} ratio="4 / 3" sizes="24vw" />
            <div className="mt-[1.6vh] flex items-baseline justify-between gap-[1vw]">
              <Lines lines={[w.cn]} className="t-text font-medium transition-colors duration-500 group-hover:text-accent" />
              <Lines lines={[w.city]} className="t-label shrink-0 text-mute" />
            </div>
            <Lines lines={[`${w.client} · ${w.service} · ${w.category}`]} className="t-label text-mute" />
          </li>
        ))}
      </ul>
    </section>
  );
}

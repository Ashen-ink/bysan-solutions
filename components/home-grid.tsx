"use client";

import Image from "next/image";
import { useEffect, useRef } from "react";
import { assetUrl } from "@/lib/asset-url";
import covers from "@/lib/data/project-covers.json";
import "./home-grid.css";

const logos = [
  { name: "瑞安房地产", file: "shui-on-land.svg" },
  { name: "万科", file: "vanke.svg" },
  { name: "龙湖集团", file: "longfor-group.svg" },
  { name: "保利地产", file: "poly-real-estate.svg" },
  { name: "招商蛇口", file: "china-merchants-shekou.svg" },
  { name: "上海地产集团", file: "shanghai-land-group.svg" },
  { name: "陆家嘴集团", file: "lujiazui-group.svg" },
  { name: "张江集团", file: "zhangjiang-group.svg" },
  { name: "新长宁集团", file: "xin-changning-group.svg" },
  { name: "首开", file: "shokai.svg" },
  { name: "阿里巴巴", file: "alibaba.svg" },
  { name: "美团", file: "meituan.svg" },
  { name: "银泰商业", file: "intime-retail.svg" },
  { name: "东原", file: "dongyuan.svg" },
  { name: "麓湖", file: "luxelakes.svg" },
  { name: "上海博物馆", file: "shanghai-museum.svg" },
  { name: "上海当代艺术博览会", file: "art021.svg" },
  { name: "陈一丹集团", file: "chen-yidan-group.svg" },
  { name: "天津轨道交通", file: "tianjin-rail-transit.svg" },
  { name: "中国建筑五局", file: "china-construction-fifth-engineering-bureau.svg" },
];

export default function HomeGrid() {
  const trail = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const layer = trail.current;
    const stage = layer?.parentElement;
    if (!layer || !stage) return;
    if (window.matchMedia("(hover: none)").matches) return;

    const sources = layer.querySelectorAll<HTMLImageElement>("img");
    const prints = document.createElement("div");
    layer.append(prints);
    const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)");
    let pointer: { x: number; y: number } | null = null;
    let previous: { x: number; y: number } | null = null;
    let sequence = 0;
    let frame = 0;

    const placeCover = () => {
      frame = 0;
      if (!pointer || reducedMotion.matches) return;
      if (!stage.contains(document.elementFromPoint(pointer.x, pointer.y))) {
        previous = null;
        return;
      }

      const bounds = layer.getBoundingClientRect();
      const x = pointer.x - bounds.left;
      const y = pointer.y - bounds.top;
      const source = sources[sequence % sources.length];
      if (!source.complete || !source.naturalWidth) return;
      if (previous && Math.hypot(x - previous.x, y - previous.y) < source.offsetWidth / 2) return;

      previous = { x, y };
      sequence += 1;
      const image = source.cloneNode(false) as HTMLImageElement;
      image.loading = "eager";
      image.style.left = `${x}px`;
      image.style.top = `${y}px`;
      prints.append(image);
      const entryAngle = `${Math.random() * 30 - 15}deg`;
      const openAngle = `${Math.random() * 30 - 15}deg`;
      const animation = image.animate([
        { scale: 0, rotate: entryAngle, opacity: 0, easing: "cubic-bezier(.625,.05,0,1)" },
        { scale: 1, rotate: openAngle, opacity: 1, offset: 1 / 3, easing: "cubic-bezier(.625,0,.875,0)" },
        { scale: 0, rotate: entryAngle, opacity: 0 },
      ], 1200);
      animation.onfinish = () => image.remove();
    };

    function schedule() {
      if (pointer && !frame) frame = requestAnimationFrame(placeCover);
    }

    function track(event: PointerEvent | WheelEvent) {
      if ("pointerType" in event && event.pointerType === "touch") return;
      pointer = { x: event.clientX, y: event.clientY };
      schedule();
    }

    function reset() {
      pointer = null;
      previous = null;
    }

    window.addEventListener("pointermove", track, { passive: true });
    window.addEventListener("wheel", track, { passive: true });
    window.addEventListener("scroll", schedule, { passive: true });
    document.documentElement.addEventListener("pointerleave", reset);
    window.addEventListener("blur", reset);
    return () => {
      window.removeEventListener("pointermove", track);
      window.removeEventListener("wheel", track);
      window.removeEventListener("scroll", schedule);
      document.documentElement.removeEventListener("pointerleave", reset);
      window.removeEventListener("blur", reset);
      cancelAnimationFrame(frame);
      prints.remove();
    };
  }, []);

  return (
    <section className="home-partners" aria-labelledby="partners-heading">
      <h2 id="partners-heading" data-reveal="line">与行业领先者同行</h2>
      <div className="home-grid-stage">
        <ul className="home-grid">
          {logos.map(({ name, file }) => (
            <li className="home-grid-cell" data-reveal="logo" key={name}>
              <Image src={`/images/partner-logos/${file}`} alt={name} fill unoptimized />
            </li>
          ))}
        </ul>
        <div className="home-grid-trail" ref={trail} aria-hidden="true">
          {covers.map(cover => (
            <Image key={cover.slug} src={assetUrl(cover.image)} width={cover.width} height={cover.height} alt="" draggable={false} unoptimized />
          ))}
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import { useRef } from "react";
import { animateFigures, gsap, revealIn, useGSAP } from "@/lib/gsap";
import { principles, type Frame, type Principle } from "@/lib/content";

const LAYOUTS = ["side", "bleed", "type"] as const;

export default function Principles() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealIn(root.current!);
        animateFigures(root.current!);
      });
    },
    { scope: root },
  );

  return (
    <section id="principles" ref={root} className="relative bg-paper pb-[24vh]">
      {principles.map((pr, i) => {
        const layout = LAYOUTS[i % 3];
        const mirror = i >= 3;
        if (layout === "side") return <Side key={pr.key} pr={pr} mirror={mirror} />;
        if (layout === "bleed") return <Bleed key={pr.key} pr={pr} mirror={mirror} />;
        return <TypeLed key={pr.key} pr={pr} mirror={mirror} />;
      })}
    </section>
  );
}

function Side({ pr, mirror }: { pr: Principle; mirror: boolean }) {
  const [a, b, c] = pr.images;
  return (
    <div className="grid-swiss mt-[28vh] items-start">
      <Lines lines={pr.cn} className={`t-title col-span-7 row-start-1 ${mirror ? "col-start-6 text-right" : ""}`} />
      <Fig
        frame={a}
        className={`col-span-8 row-start-2 mt-[8vh] ${mirror ? "col-start-5" : "col-start-1"}`}
        aspect="aspect-[16/10]"
        speed={2}
        sizes="66vw"
      />
      <div className={`col-span-3 row-start-2 mt-[8vh] flex flex-col gap-[12vh] ${mirror ? "col-start-1" : "col-start-10"}`}>
        <Fig frame={b} aspect="aspect-[4/5]" speed={8} sizes="25vw" />
        <Fig frame={c} aspect="aspect-[4/3]" speed={13} sizes="25vw" />
      </div>
    </div>
  );
}

function Bleed({ pr, mirror }: { pr: Principle; mirror: boolean }) {
  const [a, b, c] = pr.images;
  return (
    <div className="mt-[28vh]">
      <figure data-fig data-full="true" className="relative">
        <div data-mask className="relative h-dvh overflow-hidden">
          <div data-media className="absolute inset-0">
            <Image src={a.src} alt={a.cn} fill sizes="100vw" className="object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/55 via-black/10 to-black/0" />
          <div className="grid-swiss absolute inset-x-0 bottom-0 items-end pb-[5vh] text-white">
            <Lines lines={pr.cn} className={`t-title col-span-8 row-start-1 ${mirror ? "col-start-5 text-right" : ""}`} />
            <figcaption
              className={`col-span-4 row-start-1 overflow-hidden ${mirror ? "col-start-1" : "col-start-9 text-right"}`}
            >
              <span data-caption className="t-label block text-white/75">
                {a.cn}
              </span>
            </figcaption>
          </div>
        </div>
      </figure>
      <div className="grid-swiss mt-[10vh] items-start">
        <Fig
          frame={b}
          className={`col-span-4 row-start-1 ${mirror ? "col-start-7" : "col-start-3"}`}
          aspect="aspect-[4/3]"
          speed={4}
          sizes="33vw"
        />
        <Fig
          frame={c}
          className={`col-span-3 row-start-1 mt-[18vh] ${mirror ? "col-start-3" : "col-start-8"}`}
          aspect="aspect-[3/4]"
          speed={10}
          sizes="25vw"
        />
      </div>
    </div>
  );
}

function TypeLed({ pr, mirror }: { pr: Principle; mirror: boolean }) {
  const [a, b, c] = pr.images;
  return (
    <div className="grid-swiss mt-[28vh] items-start">
      <Fig
        frame={b}
        className={`col-span-3 row-start-1 ${mirror ? "col-start-1" : "col-start-10"}`}
        aspect="aspect-[4/5]"
        speed={10}
        sizes="25vw"
      />
      <Lines
        lines={pr.cn}
        className={`t-display col-span-12 row-start-2 mt-[6vh] ${mirror ? "text-right" : ""}`}
      />
      <Fig
        frame={a}
        className={`col-span-4 row-start-3 mt-[10vh] ${mirror ? "col-start-9" : "col-start-1"}`}
        aspect="aspect-[4/3]"
        speed={3}
        sizes="33vw"
      />
      <Fig
        frame={c}
        className={`col-span-3 row-start-3 mt-[26vh] ${mirror ? "col-start-4" : "col-start-6"}`}
        aspect="aspect-square"
        speed={8}
        sizes="25vw"
      />
    </div>
  );
}

function Lines({ lines, className }: { lines: string[]; className: string }) {
  return (
    <h2 className={className}>
      {lines.map((l, j) => (
        <span key={l} className="mask">
          <span data-rise data-delay={String(j * 0.08)} className="block">
            {l}
          </span>
        </span>
      ))}
    </h2>
  );
}

function Fig({
  frame,
  className = "",
  aspect,
  speed = 0,
  sizes,
}: {
  frame: Frame;
  className?: string;
  aspect: string;
  speed?: number;
  sizes: string;
}) {
  return (
    <figure data-fig data-speed={speed} className={`relative ${className}`}>
      <div data-mask className={`relative overflow-hidden ${aspect}`}>
        <div data-media className="absolute inset-0">
          <Image src={frame.src} alt={frame.cn} fill sizes={sizes} className="object-cover" />
        </div>
      </div>
      <figcaption className="mt-[1.4vh] overflow-hidden">
        <span data-caption className="t-label block">
          {frame.cn}
        </span>
      </figcaption>
    </figure>
  );
}

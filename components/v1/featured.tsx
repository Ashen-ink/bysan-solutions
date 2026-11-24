"use client";

import Image from "next/image";
import { useRef } from "react";
import { animateFigures, gsap, revealIn, useGSAP } from "@/lib/gsap";
import { featured, type Project } from "@/lib/content";
import Clauses from "@/components/clauses";

export default function Featured() {
  const root = useRef<HTMLDivElement>(null);
  const { wide, pair, statement, bleed, note } = featured;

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
    <div ref={root} className="mt-[12vh]">
      <div className="grid-swiss">
        <Fig p={wide} className="col-span-12" aspect="aspect-[16/9]" sizes="100vw" />
      </div>

      <div className="grid-swiss mt-[16vh]">
        {pair.map((p) => (
          <Fig key={p.slug} p={p} className="col-span-6" aspect="aspect-[4/5]" sizes="50vw" />
        ))}
      </div>

      <div className="grid-swiss mt-[28vh]">
        <div className="col-span-8 col-start-5 text-right">
          <p className="t-label mb-[2.4vh] text-mute">
            <span className="mask">
              <span data-rise className="block">
                {statement.p.cn}
              </span>
            </span>
          </p>
          <h3 className="t-title">
            {statement.lines.map((l, i) => (
              <span key={l} className="mask">
                <span data-rise data-delay={String(i * 0.08)} className="block">
                  {l}
                </span>
              </span>
            ))}
          </h3>
        </div>
        <Fig
          p={statement.p}
          className="col-span-10 mt-[14vh]"
          aspect="aspect-[16/9]"
          sizes="84vw"
          caption={false}
        />
      </div>

      <figure data-fig data-full="true" className="relative mt-[28vh]">
        <div data-mask className="relative h-dvh overflow-hidden">
          <div data-media className="absolute inset-0">
            <Image src={bleed.p.image} alt={bleed.p.cn} fill sizes="100vw" className="object-cover" />
          </div>
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-black/5 to-black/0" />
          <figcaption className="grid-swiss absolute inset-x-0 bottom-0 items-end pb-[5vh] text-white">
            <span className="mask col-span-8">
              <span data-caption className="t-title block">
                {bleed.line}
              </span>
            </span>
            <span className="mask col-span-4 text-right">
              <span data-caption className="t-label block">
                {bleed.p.cn} · {bleed.p.client}
              </span>
            </span>
          </figcaption>
        </div>
      </figure>

      <div className="grid-swiss mt-[16vh] items-end">
        <Fig p={note.p} className="col-span-6" aspect="aspect-[4/3]" sizes="50vw" caption={false} />
        <div data-fade className="col-span-5 col-start-8">
          <p className="t-label mb-[1.6vh] text-mute">{note.p.cn}</p>
          <p className="t-text">
            <Clauses text={note.text} />
          </p>
        </div>
      </div>
    </div>
  );
}

function Fig({
  p,
  className,
  aspect,
  sizes,
  caption = true,
}: {
  p: Project;
  className: string;
  aspect: string;
  sizes: string;
  caption?: boolean;
}) {
  return (
    <figure data-fig className={`relative ${className}`}>
      <div data-mask className={`relative overflow-hidden ${aspect}`}>
        <div data-media className="absolute inset-0">
          <Image src={p.image} alt={p.cn} fill sizes={sizes} className="object-cover" />
        </div>
      </div>
      {caption && (
        <figcaption className="mt-[1.6vh] flex items-baseline justify-between gap-x-[1vw]">
          <span className="mask">
            <span data-caption className="t-text block whitespace-nowrap">
              {p.cn}
            </span>
          </span>
          <span className="mask shrink-0">
            <span data-caption className="t-label block text-mute">
              {p.client}
            </span>
          </span>
        </figcaption>
      )}
    </figure>
  );
}

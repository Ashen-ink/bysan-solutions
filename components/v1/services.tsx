"use client";

import { useRef } from "react";
import { gsap, revealIn, useGSAP } from "@/lib/gsap";
import { services } from "@/lib/content";


export default function Services() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealIn(root.current!);
        gsap.utils.toArray<HTMLElement>("[data-col]", root.current).forEach((col, i) => {
          gsap.fromTo(
            col.querySelectorAll("[data-item]"),
            { y: 24, autoAlpha: 0 },
            {
              y: 0,
              autoAlpha: 1,
              duration: 1.1,
              ease: "expo.out",
              stagger: 0.06,
              delay: i * 0.12,
              scrollTrigger: { trigger: col, start: "top 80%" },
            },
          );
        });
      });
    },
    { scope: root },
  );

  return (
    <section id="services" ref={root} className="grid-swiss relative bg-paper pt-[20vh] pb-[24vh]">
      <div className="col-span-8 col-start-5 text-right">
        <p className="t-label mb-[2.4vh] text-mute">
          <span className="mask">
            <span data-rise className="block">
              服务路径
            </span>
          </span>
        </p>
        <h2 className="t-title">
          <span className="mask">
            <span data-rise className="block">
              从策略构想到空间实现，
            </span>
          </span>
          <span className="mask">
            <span data-rise data-delay="0.08" className="block">
              连接策划、设计与运营。
            </span>
          </span>
        </h2>
      </div>

      {services.map((s) => (
        <div key={s.cn} data-col className="group col-span-4 mt-[20vh]">
          <h3 className="t-text font-medium transition-colors duration-500 group-hover:text-black">{s.cn}</h3>
          <ul className="mt-[3vh] flex flex-col gap-[1.2vh]">
            {s.items.map(([cn]) => (
              <li key={cn} data-item className="t-text text-mute transition-colors duration-500 group-hover:!text-black">
                {cn}
              </li>
            ))}
          </ul>
        </div>
      ))}
    </section>
  );
}

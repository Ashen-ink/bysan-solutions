"use client";

import { type CSSProperties, useRef } from "react";
import { gsap, revealIn, ScrollTrigger, useGSAP } from "@/lib/gsap";
import { clients } from "@/lib/content";
import Clauses from "@/components/clauses";

const pad = (n: number) => String(n).padStart(2, "0");

export default function Clients() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealIn(root.current!);
        (q("[data-client-row]") as HTMLElement[]).forEach((row, i) => {
          const dir = i % 2 ? -1 : 1;
          gsap.fromTo(
            row,
            { x: () => dir * 0.035 * window.innerWidth },
            {
              x: () => -dir * 0.045 * window.innerWidth,
              ease: "none",
              scrollTrigger: {
                trigger: root.current,
                start: "top bottom",
                end: "bottom top",
                scrub: 0.6,
                invalidateOnRefresh: true,
              },
            },
          );
          const count = row.querySelectorAll("[data-client]").length;
          const setU = (u: number) => row.style.setProperty("--u", u.toFixed(2));
          setU(0);
          ScrollTrigger.create({
            trigger: row,
            start: "top 88%",
            end: "top 48%",
            onUpdate: (self) => setU(self.progress * (count - 1 + 1.25)),
          });
        });

        return () => q("[data-client-row]").forEach((row) => (row as HTMLElement).style.removeProperty("--u"));
      });
    },
    { scope: root },
  );

  const total = clients.flat().length;
  const lastName = clients.at(-1)?.at(-1)?.name;

  return (
    <section id="clients" ref={root} className="relative overflow-hidden bg-paper pt-[18vh] pb-[20vh]">
      <div className="grid-swiss items-start">
        <p className="t-label col-span-6 text-mute">
          <span className="mask">
            <span data-rise className="block">
              客户与伙伴 <sup className="tabular">({pad(total)})</sup>
            </span>
          </span>
        </p>
        <p data-fade className="t-text col-span-5 col-start-7">
          <Clauses text="从城市开发到商业创新，从社区营造到产品研发，彼山与众多开发商及运营商建立长期合作。" />
        </p>
      </div>

      <div className="mt-[12vh]" aria-label="客户名单">
        {clients.map((row, i) => (
          <p
            key={i}
            data-client-row
            className="t-title px-margin whitespace-nowrap"
          >
            {row.map((c, j) => {
              const last = c.name === lastName;
              return (
                <span key={c.name} data-client className="inline-block" style={{ "--i": j } as CSSProperties}>
                  {c.name}
                  <sup className="t-label tabular ml-[0.2em] align-top text-mute">
                    {pad(c.count)}
                  </sup>
                  <span className={last ? "text-accent" : ""}>{last ? "。" : "、"}</span>
                </span>
              );
            })}
          </p>
        ))}
      </div>
    </section>
  );
}

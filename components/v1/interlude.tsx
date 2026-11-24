"use client";

import Image from "next/image";
import { useRef } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import { project } from "@/lib/content";

const shot = project("xiaotian-lab-shanghai");

export default function Interlude() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const q = gsap.utils.selector(root);
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        const win = q("[data-window]")[0] as HTMLElement;
        const clip = { v: 50 };
        const apply = () => {
          win.style.clipPath = `inset(0% ${clip.v}% 0% ${clip.v}%)`;
        };
        apply();

        gsap
          .timeline({
            scrollTrigger: {
              trigger: root.current,
              start: "top top",
              end: "+=150%",
              pin: true,
              scrub: 1,
            },
          })
          .fromTo(q("[data-line]"), { scaleY: 0 }, { scaleY: 1, ease: "power2.inOut", duration: 0.22 }, 0)
          .to(clip, { v: 0, ease: "power3.inOut", duration: 0.7, onUpdate: apply }, 0.22)
          .fromTo(q("[data-media]"), { scale: 1.35 }, { scale: 1, ease: "power2.out", duration: 0.78 }, 0.22)
          .to(q("[data-line]"), { autoAlpha: 0, duration: 0.05 }, 0.26)
          .fromTo(q("[data-cap]"), { yPercent: 100, autoAlpha: 0 }, { yPercent: 0, autoAlpha: 1, duration: 0.12 }, 0.86)
          .to({}, { duration: 0.1 });
      });
    },
    { scope: root },
  );

  return (
    <section ref={root} className="relative h-dvh overflow-hidden bg-paper" aria-label={shot.cn}>
      <span data-line className="absolute top-0 left-1/2 h-full w-px origin-top -translate-x-1/2 bg-ink" />
      <div data-window className="absolute inset-0 overflow-hidden">
        <div data-media className="absolute inset-0">
          <Image src={shot.image} alt={shot.cn} fill sizes="100vw" className="object-cover" />
        </div>
        <p className="t-label absolute bottom-[16px] left-[var(--margin)] overflow-hidden text-white">
          <span data-cap className="block">
            {shot.cn} · {shot.city}
          </span>
        </p>
      </div>
    </section>
  );
}

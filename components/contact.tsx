"use client";

import { useRef } from "react";
import { gsap, revealIn, useGSAP } from "@/lib/gsap";
import { contact } from "@/lib/content";
import ContourField from "@/components/gl/contour-field";


const CHARS = Array.from("Let's Talk.").map((c) => (c === " " ? "\u00a0" : c));

const focusPeak = (on: boolean) => window.dispatchEvent(new CustomEvent("contour:focus", { detail: on }));
export default function Contact() {
  const root = useRef<HTMLElement>(null);

  useGSAP(
    () => {
      const mm = gsap.matchMedia();
      mm.add("(prefers-reduced-motion: no-preference)", () => {
        revealIn(root.current!);
      });
    },
    { scope: root },
  );

  return (
    <section id="contact" ref={root} className="relative flex h-dvh flex-col bg-paper pt-[64px]">
      <ContourField className="h-0 w-full flex-1" />

      <div className="px-margin pt-[3vh]">
        <a
          href={`mailto:${contact.email}`}
          aria-label="Let's Talk."
          onPointerEnter={() => focusPeak(true)}
          onPointerLeave={() => focusPeak(false)}
          onFocus={() => focusPeak(true)}
          onBlur={() => focusPeak(false)}
          className="t-display group block w-fit leading-[0.9]"
        >
          <span className="mask">
            <span data-rise aria-hidden className="flex items-start">
              {CHARS.map((ch, i) => (
                <span key={i} className={`relative block overflow-hidden ${i === CHARS.length - 1 ? "text-accent" : ""}`}>
                  <span
                    className="block transition-transform duration-700 ease-expo group-hover:-translate-y-full"
                    style={{ transitionDelay: `${i * 24}ms` }}
                  >
                    {ch}
                  </span>
                  <span
                    className="absolute top-full left-0 block transition-transform duration-700 ease-expo group-hover:-translate-y-full"
                    style={{ transitionDelay: `${i * 24}ms` }}
                  >
                    {ch}
                  </span>
                </span>
              ))}
            </span>
          </span>
        </a>
      </div>

      <footer className="t-label grid-swiss items-end pt-[4vh] pb-[16px]">
        <a href={`mailto:${contact.email}`} className="col-span-3 hover:text-accent">
          {contact.email}
        </a>
        <span className="col-span-3 flex gap-[1.6vw]">
          {contact.socials.map((s) =>
            s.href ? (
              <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="hover:text-accent">
                {s.label} ↗
              </a>
            ) : (
              <span key={s.label}>{s.label}</span>
            ),
          )}
        </span>
        <span className="col-span-3 text-mute">© 2026 彼山</span>
        <a href="#top" className="col-span-3 text-right hover:text-accent">
          回到顶部 ↑
        </a>
      </footer>
    </section>
  );
}

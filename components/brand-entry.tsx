"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { brand, brandEntryTiming } from "@/lib/brand";
import "./brand-entry.css";

export default function BrandEntry() {
  const destination = useRef<HTMLAnchorElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const [present, setPresent] = useState(true);
  const lenis = useLenis();

  useEffect(() => {
    if (!present) return;
    const html = document.documentElement;
    const overflow = html.style.overflow;
    const resume = lenis && !lenis.isStopped;
    html.style.overflow = "hidden";
    if (resume) lenis.stop();
    return () => {
      html.style.overflow = overflow;
      if (resume) lenis.start();
    };
  }, [lenis, present]);

  useLayoutEffect(() => {
    const panel = overlay.current;
    const logo = mark.current;
    const target = destination.current;
    if (!panel || !logo || !target) return;

    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];
    const timers: number[] = [];
    let cancelled = false;

    const wait = (duration: number) => new Promise<void>((resolve) => {
      timers.push(window.setTimeout(resolve, duration));
    });

    const animate = (element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const animation = element.animate(frames, { fill: "both", ...options });
      animations.push(animation);
      return animation.finished.catch(() => {});
    };

    const finish = () => {
      if (cancelled) return;
      timers.forEach(window.clearTimeout);
      window.removeEventListener("resize", interrupt);
      motion.removeEventListener("change", interrupt);
      setPresent(false);
    };

    const ready = Promise.race([
      Promise.allSettled([
        document.fonts.ready,
        ...Array.from(logo.querySelectorAll("img")).map((image) => image.decode()),
        ...Array.from(document.querySelectorAll<HTMLImageElement>("img[data-entry-resource]")).map((image) => image.decode()),
      ]),
      wait(brandEntryTiming.resourceTimeoutMs),
    ]);

    const enter = async () => {
      const layers = Array.from(logo.querySelectorAll<HTMLElement>(".brand-intro-layer"));

      if (motion.matches) {
        await ready;
        if (cancelled) return;
        await animate(panel, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-out" });
        finish();
        return;
      }

      const reveal = layers.map((layer, index) => animate(layer, [
        { clipPath: index === 0 ? "inset(72% 0 28% 0)" : "inset(100% 0 0 0)", transform: "translateY(12px)", opacity: 0 },
        { clipPath: index === 0 ? "inset(0 0 28% 0)" : "inset(72% 0 0 0)", transform: "translateY(0)", opacity: 1 },
      ], {
        duration: brandEntryTiming.revealMs,
        delay: index * 180,
        easing: "cubic-bezier(.16, 1, .3, 1)",
      }));

      await Promise.all([ready, wait(brandEntryTiming.mockDelayMs), ...reveal]);
      if (cancelled) return;

      const from = logo.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      logo.style.left = `${from.left}px`;
      logo.style.top = `${from.top}px`;
      logo.style.transform = "none";
      panel.dataset.phase = "leaving";

      await Promise.all([
        animate(logo, [
          { transform: "translate(0, 0) scale(1)" },
          { transform: `translate(${to.left - from.left}px, ${to.top - from.top}px) scale(${to.width / from.width})` },
        ], { duration: brandEntryTiming.dockMs, easing: "cubic-bezier(.76, 0, .18, 1)" }),
        animate(panel.querySelector(".brand-intro-curtain")!, [
          { clipPath: "inset(0 0 0 0)" },
          { clipPath: "inset(0 0 100% 0)" },
        ], { duration: brandEntryTiming.dockMs, easing: "cubic-bezier(.76, 0, .18, 1)" }),
      ]);
      finish();
    };

    const interrupt = () => {
      cancelled = true;
      animations.forEach((animation) => animation.cancel());
      timers.forEach(window.clearTimeout);
      setPresent(false);
    };

    void enter();
    window.addEventListener("resize", interrupt);
    motion.addEventListener("change", interrupt);

    return () => {
      cancelled = true;
      animations.forEach((animation) => animation.cancel());
      timers.forEach(window.clearTimeout);
      logo.style.removeProperty("left");
      logo.style.removeProperty("top");
      logo.style.removeProperty("transform");
      delete panel.dataset.phase;
      window.removeEventListener("resize", interrupt);
      motion.removeEventListener("change", interrupt);
    };
  }, []);

  return (
    <>
      <header className="brand-header" data-entering={present}>
        <Link ref={destination} href="/" className="brand-home" aria-label={brand.name}>
          <Image src={brand.image} width={brand.width} height={brand.height} alt="" loading="eager" unoptimized />
          <span className="brand-home-cover" aria-hidden="true">
            <Image src={brand.image} width={brand.width} height={brand.height} alt="" loading="eager" unoptimized />
          </span>
        </Link>
      </header>
      {present && (
        <div ref={overlay} className="brand-intro" role="status" aria-label={brand.name}>
          <div className="brand-intro-curtain" />
          <div ref={mark} className="brand-intro-mark" aria-hidden="true">
            {["chinese", "english"].map((part) => (
              <div key={part} className={`brand-intro-layer brand-intro-${part}`}>
                <Image src={brand.image} width={brand.width} height={brand.height} alt="" loading="eager" fetchPriority="high" unoptimized draggable={false} />
              </div>
            ))}
          </div>
        </div>
      )}
      <noscript><style>{".brand-intro{display:none}.brand-header[data-entering=true] .brand-home{visibility:visible}"}</style></noscript>
    </>
  );
}

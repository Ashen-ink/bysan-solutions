"use client";

import Image from "next/image";
import SiteLink from "@/components/site-link";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { useLenis } from "lenis/react";
import { brand, brandEntryTiming } from "@/lib/brand";
import { loadHomeAssets } from "@/lib/home-assets";
import { useSiteLanguage } from "./site-language";
import "./brand-entry.css";

export default function BrandEntry() {
  const zh = useSiteLanguage().language === "zh";
  const destination = useRef<HTMLAnchorElement>(null);
  const overlay = useRef<HTMLDivElement>(null);
  const mark = useRef<HTMLDivElement>(null);
  const [present, setPresent] = useState(true);
  const [failed, setFailed] = useState(false);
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

    const root = panel.closest<HTMLElement>(".home-experience")!;
    const content = root.querySelectorAll<HTMLElement>("main, .home-navigation");
    content.forEach(element => { element.inert = true; });
    const controller = new AbortController();
    const { signal } = controller;
    const motion = window.matchMedia("(prefers-reduced-motion: reduce)");
    const animations: Animation[] = [];

    const animate = (element: Element, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const animation = element.animate(frames, { fill: "both", ...options });
      animations.push(animation);
      return animation.finished.catch(() => {});
    };

    const enter = async () => {
      const ready = loadHomeAssets(root, signal, value => panel.style.setProperty("--entry-progress", String(value)));
      const fade = motion.matches;
      const layers = Array.from(logo.querySelectorAll<HTMLElement>(".brand-intro-layer"));
      const reveal = fade ? [] : layers.map((layer, index) => animate(layer, [
        { clipPath: index === 0 ? "inset(72% 0 28% 0)" : "inset(100% 0 0 0)", transform: "translateY(12px)", opacity: 0 },
        { clipPath: index === 0 ? "inset(0 0 28% 0)" : "inset(72% 0 0 0)", transform: "translateY(0)", opacity: 1 },
      ], {
        duration: brandEntryTiming.revealMs,
        delay: index * 180,
        easing: "cubic-bezier(.16, 1, .3, 1)",
      }));

      if (fade) panel.dataset.phase = "waiting";
      try {
        await Promise.all([ready, ...reveal]);
      } catch {
        if (!signal.aborted) setFailed(true);
        return;
      }
      if (signal.aborted) return;
      if (fade || motion.matches) {
        await animate(panel, [{ opacity: 1 }, { opacity: 0 }], { duration: 180, easing: "ease-out" });
        if (!signal.aborted) setPresent(false);
        return;
      }

      const from = logo.getBoundingClientRect();
      const to = target.getBoundingClientRect();
      logo.style.left = `${from.left}px`;
      logo.style.top = `${from.top}px`;
      logo.style.transform = "none";
      panel.dataset.phase = "leaving";
      const finish = () => setPresent(false);
      window.addEventListener("resize", finish, { signal });
      motion.addEventListener("change", finish, { signal });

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
      if (!signal.aborted) finish();
    };

    void enter();

    return () => {
      controller.abort();
      content.forEach(element => { element.inert = false; });
      animations.forEach((animation) => animation.cancel());
      logo.style.removeProperty("left");
      logo.style.removeProperty("top");
      logo.style.removeProperty("transform");
      delete panel.dataset.phase;
    };
  }, [present]);

  return (
    <>
      <header className="brand-header" data-entering={present}>
        <SiteLink ref={destination} href="/" className="brand-home" aria-label={zh ? brand.name : "Bysan Solutions"}>
          <span className="brand-ink" style={{ maskImage: `url(${brand.image})` }} />
        </SiteLink>
      </header>
      {present && (
        <div ref={overlay} className="brand-intro" role="status" aria-label={zh ? "正在加载彼山网站" : "Loading Bysan Solutions"}>
          <div className="brand-intro-curtain" />
          <div ref={mark} className="brand-intro-mark" aria-hidden="true">
            {["chinese", "english"].map((part) => (
              <div key={part} className={`brand-intro-layer brand-intro-${part}`}>
                <Image src={brand.image} width={brand.width} height={brand.height} alt="" loading="eager" fetchPriority="high" unoptimized draggable={false} />
              </div>
            ))}
          </div>
          {failed && (
            <button type="button" className="brand-retry" onClick={() => window.location.reload()}>
              {zh ? "资源加载失败，点击重试" : "Unable to load the site. Try again"}
            </button>
          )}
        </div>
      )}
      <noscript><style>{".brand-intro{display:none}.brand-header[data-entering=true] .brand-home{visibility:visible}"}</style></noscript>
    </>
  );
}

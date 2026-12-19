"use client";

import { useEffect, useRef } from "react";
import { ReactLenis, useLenis, type LenisRef } from "lenis/react";
import { gsap, ScrollTrigger } from "@/lib/gsap";

export default function SmoothScroll({
  children,
}: {
  children: React.ReactNode;
}) {
  const lenisRef = useRef<LenisRef>(null);

  useEffect(() => {
    window.scrollTo(0, 0);

    const clearFragment = () => {
      if (location.href.includes("#")) history.replaceState(history.state, "", location.pathname + location.search);
    };
    const scrollWithinPage = (event: MouseEvent) => {
      if (event.defaultPrevented || !(event.target instanceof Element)) return;
      const control = event.target.closest<HTMLElement>('[data-scroll-to], a[href^="#"]');
      if (!control) return;
      // Legacy versions still render anchors. Suppress their native hash
      // navigation as well, including modified clicks on those anchors.
      event.preventDefault();
      const id = control.dataset.scrollTo ?? control.getAttribute("href")?.slice(1);
      const destination = id && document.getElementById(id);
      if (!destination) return;
      const immediate = matchMedia("(prefers-reduced-motion: reduce)").matches;
      const lenis = lenisRef.current?.lenis;
      if (lenis) lenis.scrollTo(destination, { immediate });
      else destination.scrollIntoView({ behavior: immediate ? "instant" : "smooth" });
    };
    document.addEventListener("click", scrollWithinPage);
    document.addEventListener("auxclick", scrollWithinPage);
    window.addEventListener("hashchange", clearFragment);
    const update = (time: number) => lenisRef.current?.lenis?.raf(time * 1000);
    gsap.ticker.add(update);
    return () => {
      document.removeEventListener("click", scrollWithinPage);
      document.removeEventListener("auxclick", scrollWithinPage);
      window.removeEventListener("hashchange", clearFragment);
      gsap.ticker.remove(update);
    };
  }, []);

  return (
    <ReactLenis
      root
      ref={lenisRef}
      options={{ autoRaf: false, lerp: 0.18, wheelMultiplier: 1.1, smoothWheel: true }}
    >
      <ScrollTriggerSync />
      {children}
    </ReactLenis>
  );
}

function ScrollTriggerSync() {
  useLenis(() => ScrollTrigger.update());
  return null;
}

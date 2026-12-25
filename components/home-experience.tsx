"use client";

import { useEffect, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from "react";
import { useLenis } from "lenis/react";
import BrandEntry from "@/components/brand-entry";
import HomeApproach from "@/components/approach";
import HomeNavigation from "@/components/home-navigation";
import HomeIntroduction from "@/components/home-introduction";
import { mobileHomeQuery, preloadNearbyHomeImages } from "@/lib/home-assets";
import type { HomeArticle } from "@/lib/home-research";
import HomeResearch from "@/components/home-research";
import Opening from "@/components/opening";
import { useSiteLanguage } from "@/components/site-language";
import "./home-motion.css";

export default function HomeExperience({ children, articles }: { children: ReactNode; articles: HomeArticle[] }) {
  const { language } = useSiteLanguage();
  const main = useRef<HTMLElement>(null);
  const lenis = useLenis();
  const projectOrigin = useRef<{ y: number; width: number; height: number; heading?: string } | null>(null);

  function rememberProject(event: MouseEvent<HTMLElement>) {
    if (event.button || event.metaKey || event.ctrlKey || event.altKey || event.shiftKey) return;
    if (!(event.target instanceof Element) || !event.target.closest('a[href^="/projects/"], a[href^="/private/projects/"]')) return;
    lenis?.reset();
    projectOrigin.current = {
      y: window.scrollY, width: window.innerWidth, height: window.innerHeight,
      heading: event.target.closest(".practice-work")?.querySelector("h3")?.id,
    };
  }

  useLayoutEffect(() => {
    // Restore before paint. Use the section instead if resizing changed the layout.
    const origin = projectOrigin.current;
    projectOrigin.current = null;
    const id = location.hash.slice(1) || origin?.heading;
    const section = id ? document.getElementById(id) : null;
    if (origin && (!section || (origin.width === window.innerWidth && origin.height === window.innerHeight))) {
      window.scrollTo({ top: origin.y, behavior: "instant" });
    } else if (section?.matches(".practice-work h3")) {
      section.scrollIntoView();
    } else return;
    lenis?.reset();
  }, [lenis]);

  useEffect(() => {
    // Next scrolls to the section on cross-page navigation. Keep the URL
    // consistent with in-page navigation once it has used the fragment.
    if (location.hash && main.current?.contains(document.getElementById(location.hash.slice(1)))) {
      history.replaceState(history.state, "", location.pathname + location.search);
    }
  }, []);

  useEffect(() => {
    const root = main.current!;
    const mobile = window.matchMedia(mobileHomeQuery).matches;
    const stopPreloading = mobile ? preloadNearbyHomeImages(root) : undefined;
    const observer = new IntersectionObserver(entries => {
      for (const entry of entries) {
        if (!entry.isIntersecting) {
          if (entry.boundingClientRect.top > 0) entry.target.classList.add("is-upcoming");
          continue;
        }
        observer.unobserve(entry.target);
        entry.target.classList.remove("is-upcoming");
        if (entry.boundingClientRect.bottom > 0) entry.target.classList.add("has-entered");
      }
    }, { rootMargin: mobile ? "0px" : "0px 0px -36px" });
    root.querySelectorAll("[data-reveal]").forEach(item => observer.observe(item));
    return () => {
      observer.disconnect();
      stopPreloading?.();
    };
  }, []);

  return (
    <div className="home-experience" id="top">
      <BrandEntry />
      <main ref={main} onClick={rememberProject}>
        <Opening language={language} />
        <HomeIntroduction />
        <HomeResearch articles={articles} language={language} />
        <HomeApproach language={language} />
        {children}
      </main>
      <HomeNavigation />
    </div>
  );
}

"use client";

import { useEffect, useRef, type ReactNode } from "react";
import BrandEntry from "@/components/brand-entry";
import HomeApproach from "@/components/approach";
import HomeNavigation from "@/components/home-navigation";
import HomeIntroduction from "@/components/home-introduction";
import HomeResearch from "@/components/home-research";
import Opening from "@/components/opening";
import { useSiteLanguage } from "@/components/site-language";
import "./home-motion.css";

export default function HomeExperience({ children }: { children: ReactNode }) {
  const { language } = useSiteLanguage();
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    // Next scrolls to the section on cross-page navigation. Keep the URL
    // consistent with in-page navigation once it has used the fragment.
    if (location.hash && main.current?.contains(document.getElementById(location.hash.slice(1)))) {
      history.replaceState(history.state, "", location.pathname + location.search);
    }
  }, []);

  useEffect(() => {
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
    }, { rootMargin: "0px 0px -36px" });
    main.current?.querySelectorAll("[data-reveal]").forEach(item => observer.observe(item));
    return () => observer.disconnect();
  }, []);

  return (
    <div className="home-experience" id="top">
      <BrandEntry />
      <main ref={main}>
        <Opening language={language} />
        <HomeIntroduction />
        <HomeResearch />
        <HomeApproach language={language} />
        {children}
      </main>
      <HomeNavigation />
    </div>
  );
}

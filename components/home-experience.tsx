"use client";

import { useEffect, useRef, useState, type ReactNode } from "react";
import BrandEntry from "@/components/brand-entry";
import HomeNavigation from "@/components/home-navigation";
import HomeIntroduction from "@/components/home-introduction";
import HomeApproach from "@/components/approach";
import HomeResearch from "@/components/home-research";
import Opening from "@/components/opening";
import type { HomeLanguage } from "@/lib/home";
import "./home-motion.css";

export default function HomeExperience({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<HomeLanguage>("zh");
  const main = useRef<HTMLElement>(null);

  useEffect(() => {
    const previous = document.documentElement.lang;
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
    return () => { document.documentElement.lang = previous; };
  }, [language]);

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
      <HomeNavigation language={language} onLanguageChange={setLanguage} />
    </div>
  );
}

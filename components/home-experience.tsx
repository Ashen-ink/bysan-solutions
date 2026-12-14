"use client";

import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import BrandEntry from "@/components/brand-entry";
import MethodReader from "@/components/method-reader";
import HomeNavigation, { type ReaderMenuState } from "@/components/home-navigation";
import HomeIntroduction from "@/components/home-introduction";
import HomeGrid from "@/components/home-grid";
import HomeMethod from "@/components/home-method";
import Opening from "@/components/opening";
import type { HomeLanguage } from "@/lib/home";
import "./home-motion.css";

export default function HomeExperience({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<HomeLanguage>("zh");
  const main = useRef<HTMLElement>(null);

  const cards = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<number | null>(null);
  const [reader, setReader] = useState<ReaderMenuState | null>(null);
  const closeReader = useCallback(() => {
    setOpened(null);
    setReader(null);
  }, []);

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
        <HomeMethod reading={!!reader && !reader.closing} cards={cards} onOpen={setOpened} />
        <HomeGrid />
        {children}
      </main>
      <dialog open className={opened === null ? "home-menu-layer" : "home-menu-layer method-reader"}
        role={opened === null ? "presentation" : "dialog"}
        aria-label={opened === null ? undefined : "彼山的工作方式"}
        data-lenis-prevent={opened !== null || undefined}
        onCancel={event => { event.preventDefault(); reader?.close(); }}>
        <HomeNavigation language={language} onLanguageChange={setLanguage} reader={reader} />
        {opened !== null && <MethodReader initial={opened} cards={cards} onClose={closeReader} onMenu={setReader} />}
      </dialog>
    </div>
  );
}

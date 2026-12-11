"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import BrandEntry from "@/components/brand-entry";
import MethodReader from "@/components/method-reader";
import HomeNavigation, { type ReaderMenuState } from "@/components/home-navigation";
import HomeIntroduction from "@/components/home-introduction";
import HomeGrid from "@/components/home-grid";
import HomeMethod from "@/components/home-method";
import Opening from "@/components/opening";
import type { HomeLanguage } from "@/lib/home";

export default function HomeExperience() {
  const [language, setLanguage] = useState<HomeLanguage>("zh");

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

  return (
    <div className="home-experience">
      <BrandEntry />
      <main>
        <Opening language={language} />
        <HomeIntroduction />
        <HomeMethod reading={!!reader && !reader.closing} cards={cards} onOpen={setOpened} />
        <HomeGrid />
        <div className="home-next-placeholder" aria-hidden="true" />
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

"use client";

import { createContext, useContext, useEffect, useState, type ReactNode } from "react";
import type { HomeLanguage } from "@/lib/home";

const SiteLanguage = createContext<{
  language: HomeLanguage;
  setLanguage: (language: HomeLanguage) => void;
} | null>(null);

export function SiteLanguageProvider({ children }: { children: ReactNode }) {
  const [language, setLanguage] = useState<HomeLanguage>("zh");

  useEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  }, [language]);

  return <SiteLanguage value={{ language, setLanguage }}>{children}</SiteLanguage>;
}

export function useSiteLanguage() {
  const context = useContext(SiteLanguage);
  if (!context) throw new Error("Missing SiteLanguageProvider");
  return context;
}

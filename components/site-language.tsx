"use client";

import { createContext, useContext, useLayoutEffect, useState, useSyncExternalStore, type ReactNode } from "react";
import type { HomeLanguage } from "@/lib/home";

const storageKey = "bysan.language";
const SiteLanguage = createContext<{
  language: HomeLanguage;
  setLanguage: (language: HomeLanguage) => void;
} | null>(null);

function savedLanguage(): HomeLanguage {
  try {
    return localStorage.getItem(storageKey) === "en" ? "en" : "zh";
  } catch {
    return "zh";
  }
}

function subscribe(update: () => void) {
  const onChange = (event: StorageEvent) => {
    if (event.key === storageKey || event.key === null) update();
  };
  window.addEventListener("storage", onChange);
  // The storage event only reaches other tabs.
  window.addEventListener(storageKey, update);
  return () => {
    window.removeEventListener("storage", onChange);
    window.removeEventListener(storageKey, update);
  };
}

export function SiteLanguageProvider({ children }: { children: ReactNode }) {
  const saved = useSyncExternalStore(subscribe, savedLanguage, () => "zh" as const);
  const [session, setSession] = useState<HomeLanguage | null>(null);
  const language = session ?? saved;

  function setLanguage(next: HomeLanguage) {
    try {
      localStorage.setItem(storageKey, next);
      window.dispatchEvent(new Event(storageKey));
      setSession(null);
    } catch {
      // Private browsing may disable storage. Switching still works in this tab.
      setSession(next);
    }
  }

  useLayoutEffect(() => {
    document.documentElement.lang = language === "zh" ? "zh-CN" : "en";
  }, [language]);

  return <SiteLanguage value={{ language, setLanguage }}>{children}</SiteLanguage>;
}

export function useSiteLanguage() {
  const context = useContext(SiteLanguage);
  if (!context) throw new Error("Missing SiteLanguageProvider");
  return context;
}

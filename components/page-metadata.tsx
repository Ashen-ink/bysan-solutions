"use client";

import { useEffect } from "react";
import { useSiteLanguage } from "./site-language";
import { useSiteEdition } from "./site-link";
import type { HomeLanguage } from "@/lib/home";

// Next renders the default language in the static document. Update those same
// head elements on language switches and when a cached page becomes active.
export default function PageMetadata(copy: Record<HomeLanguage, { title: string; description: string }>) {
  const { language } = useSiteLanguage();
  const { title, description } = copy[language];
  const internal = useSiteEdition() === "internal";
  const pageTitle = internal ? (language === "zh" ? "内部版 · " : "Internal · ") + title : title;
  useEffect(() => {
    document.title = pageTitle;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [pageTitle, description]);
  return null;
}

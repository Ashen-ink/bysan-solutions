"use client";

import { useEffect } from "react";
import { useSiteLanguage } from "./site-language";
import type { HomeLanguage } from "@/lib/home";

// Next renders the default language in the static document. Update those same
// head elements on language switches and when a cached page becomes active.
export default function PageMetadata(copy: Record<HomeLanguage, { title: string; description: string }>) {
  const { title, description } = copy[useSiteLanguage().language];
  useEffect(() => {
    document.title = title;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
  }, [title, description]);
  return null;
}

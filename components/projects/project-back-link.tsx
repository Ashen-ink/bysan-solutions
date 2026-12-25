"use client";

import { ArrowLeftIcon } from "@radix-ui/react-icons";
import SiteLink from "@/components/site-link";
import { useSearchParams } from "next/navigation";
import { useEffect, useLayoutEffect, useRef } from "react";
import { useLenis } from "lenis/react";
import { useSiteLanguage } from "@/components/site-language";
import { homeReturnHref } from "@/lib/home-projects";

export default function ProjectBackLink() {
  const params = useSearchParams();
  const fromHome = params.get("from") === "home";
  const home = homeReturnHref(params.get("section"));
  const zh = useSiteLanguage().language === "zh";
  const link = useRef<HTMLAnchorElement>(null);
  const lenis = useLenis();

  useLayoutEffect(() => {
    // The root Lenis instance outlives both routes, including cached visits.
    document.documentElement.style.removeProperty("--project-exit-top");
    window.scrollTo({ top: 0, behavior: "instant" });
    lenis?.reset();
    return () => lenis?.reset();
  }, [lenis]);

  function prepareExit() {
    // Freeze inertia before React captures the article and restores the previous route.
    lenis?.reset();
    document.documentElement.style.setProperty("--project-exit-top", `${Math.max(0, window.scrollY)}px`);
  }

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat || event.isComposing) return;
      if (event.metaKey || event.altKey || event.ctrlKey || event.shiftKey) return;
      // The menu handles Escape on document. Leave native dialog dismissal intact.
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      link.current?.click();
    }

    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <SiteLink
      ref={link} href={fromHome ? home : "/projects"} scroll={!fromHome}
      onNavigate={prepareExit}
      replace transitionTypes={["close-project"]} aria-keyshortcuts="Escape"
      className="project-detail-back glass-toolbar glass-group"
    >
      <ArrowLeftIcon aria-hidden />
      <span>{fromHome ? (zh ? "首页" : "Home") : (zh ? "全部项目" : "All Projects")}</span>
    </SiteLink>
  );
}

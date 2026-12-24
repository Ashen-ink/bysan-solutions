"use client";

import { ArrowLeftIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useRef } from "react";
import { useSiteLanguage } from "@/components/site-language";

export default function ProjectBackLink() {
  const params = useSearchParams();
  const fromHome = params.get("from") === "home";
  const section = params.get("section");
  const home = section === "garden" || section === "museum" ? `/#${section}-title` : "/";
  const zh = useSiteLanguage().language === "zh";
  const link = useRef<HTMLAnchorElement>(null);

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
    <Link
      ref={link} href={fromHome ? home : "/projects"} replace transitionTypes={["close-project"]} aria-keyshortcuts="Escape"
      className="project-detail-back glass-toolbar glass-group"
    >
      <ArrowLeftIcon aria-hidden />
      <span>{fromHome ? (zh ? "首页" : "Home") : (zh ? "全部项目" : "All Projects")}</span>
    </Link>
  );
}

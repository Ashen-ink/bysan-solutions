"use client";

import { ArrowLeftIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { useEffect, useRef } from "react";

export default function ProjectBackLink() {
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
      ref={link} href="/projects" replace transitionTypes={["close-project"]} aria-keyshortcuts="Escape"
      className="project-detail-back glass-toolbar glass-group"
    >
      <ArrowLeftIcon aria-hidden />
      <span>全部项目</span>
    </Link>
  );
}

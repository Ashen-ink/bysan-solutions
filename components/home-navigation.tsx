"use client";

import { useEffect, useLayoutEffect, useRef, useState } from "react";
import type { HomeLanguage } from "@/lib/home";
import { homeNavigation } from "@/lib/home-navigation";
import { methodChapters } from "@/lib/home-method";
import "./home-navigation.css";

const chapterLabels = ["研究", "策划", "设计", "运营"];

export type ReaderMenuState = {
  index: number;
  closing: boolean;
  select: (index: number) => void;
  close: () => void;
};

export default function HomeNavigation({ language, onLanguageChange, reader }: {
  language: HomeLanguage;
  onLanguageChange: (language: HomeLanguage) => void;
  reader?: ReaderMenuState | null;
}) {
  const copy = homeNavigation[language];
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const languages = useRef<HTMLDivElement>(null);
  const expanded = useRef<HTMLDivElement>(null);
  const stages = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const returnFocus = useRef(false);
  const keyboardOpen = useRef(false);
  const open = !reader && phase === "open";
  const reading = Boolean(reader && !reader.closing);
  if (reader && phase !== "closed") setPhase("closed");

  useLayoutEffect(() => {
    const nav = root.current;
    const button = trigger.current;
    const items = expanded.current;
    const chapters = stages.current;
    if (!nav || !button || !items || !chapters) return;
    const measure = () => {
      nav.style.setProperty("--menu-trigger-width", `${button.getBoundingClientRect().width}px`);
      nav.style.setProperty("--menu-items-width", `${items.getBoundingClientRect().width}px`);
      nav.style.setProperty("--menu-stages-width", `${chapters.getBoundingClientRect().width}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    [button, items, chapters].forEach((element) => observer.observe(element));
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!open || !keyboardOpen.current) return;
    languages.current?.querySelector<HTMLButtonElement>("button:not(:disabled)")?.focus({ preventScroll: true });
    keyboardOpen.current = false;
  }, [open]);

  const cancelClose = () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    closeTimer.current = null;
  };

  const closeMenu = () => {
    cancelClose();
    returnFocus.current = Boolean(languages.current?.contains(document.activeElement) || expanded.current?.contains(document.activeElement));
    setPhase((current) => current === "closed" ? current : "closing");
  };

  const keepOpen = () => {
    cancelClose();
    setPhase((current) => current === "closing" ? "open" : current);
  };

  const scheduleClose = () => {
    cancelClose();
    if (phase === "open") closeTimer.current = window.setTimeout(closeMenu, 700);
  };

  useEffect(() => () => {
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
  }, []);

  useEffect(() => {
    if (phase !== "closing") return;
    const delay = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : 520;
    const timer = window.setTimeout(() => {
      setPhase("closed");
      if (returnFocus.current && document.activeElement === document.body) trigger.current?.focus({ preventScroll: true });
    }, delay);
    return () => window.clearTimeout(timer);
  }, [phase]);

  return (
    <nav
      ref={root}
      className="home-navigation glass-toolbar"
      aria-label={reader ? "工作阶段" : copy.label}
      data-phase={reader ? reading ? "reader" : "closing" : phase}
      data-reading={reader ? "" : undefined}
      onPointerEnter={keepOpen}
      onPointerLeave={scheduleClose}
      onFocusCapture={keepOpen}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) scheduleClose();
      }}
      onKeyDown={(event) => {
        if (!reader && event.key === "Escape" && phase !== "closed") {
          event.preventDefault();
          closeMenu();
        }
      }}
    >
      <div className="glass-group language-shell" role="group" aria-label={copy.languageLabel} inert={!open}>
        <div ref={languages} className="language-group">
          <button type="button" className="glass-button language-button" aria-label={copy.languages.zh} aria-pressed={language === "zh"} onClick={() => onLanguageChange("zh")}>
            <span className="glass-label">中</span>
          </button>
          <span className="language-divider glass-label" aria-hidden="true">/</span>
          <button type="button" className="glass-button language-button" aria-label={copy.languages.en} aria-pressed={language === "en"} onClick={() => onLanguageChange("en")}>
            <span className="glass-label">EN</span>
          </button>
        </div>
      </div>
      <div className="glass-group navigation-shell">
        <button
          ref={trigger}
          type="button"
          className="menu-trigger"
          inert={open || !!reader}
          aria-label={copy.menuLabel}
          aria-expanded={open}
          aria-controls="home-navigation-expanded"
          onClick={(event) => {
            cancelClose();
            keyboardOpen.current = event.detail === 0;
            if (!keyboardOpen.current) event.currentTarget.blur();
            setPhase("open");
          }}
        >
          <span className="glass-label">{copy.menuLabel}</span>
        </button>
        <div ref={expanded} id="home-navigation-expanded" className="navigation-group" inert={!open}>
          {copy.items.map((label) => (
            <button key={label} type="button" className="glass-button" aria-label={label} disabled>
              <span className="glass-label">{label}</span>
            </button>
          ))}
        </div>
        <div ref={stages} className="stage-group" inert={!reading}>
          {methodChapters.map((chapter, i) => (
            <button key={chapter.key} type="button" className="glass-button" aria-label={chapter.title}
              aria-current={i === reader?.index ? "step" : undefined} onClick={() => reader?.select(i)}>
              <span className="glass-label">{chapterLabels[i]}</span>
            </button>
          ))}
        </div>
      </div>
      <div className="glass-group close-shell" inert={!reading}>
        <button type="button" className="glass-button close-reader" onClick={() => reader?.close()}>
          <span className="glass-label">关闭</span>
        </button>
      </div>
    </nav>
  );
}

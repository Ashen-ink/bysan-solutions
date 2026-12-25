"use client";

import SiteLink from "@/components/site-link";
import { useEffect, useEffectEvent, useId, useLayoutEffect, useRef, useState } from "react";
import { useSiteLanguage } from "@/components/site-language";
import { homeNavigation } from "@/lib/home-navigation";
import "./home-navigation.css";

type Page = "home" | "projects" | "project" | "research" | "contact";

export default function HomeNavigation({ page = "home" }: { page?: Page }) {
  const { language, setLanguage } = useSiteLanguage();
  const menuId = useId();
  const copy = homeNavigation[language];
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const root = useRef<HTMLElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const languages = useRef<HTMLDivElement>(null);
  const expanded = useRef<HTMLDivElement>(null);
  const closeTimer = useRef<number | null>(null);
  const returnFocus = useRef(false);
  const keyboardOpen = useRef(false);
  const open = phase === "open";

  useLayoutEffect(() => {
    const nav = root.current;
    const button = trigger.current;
    const items = expanded.current;
    if (!nav || !button || !items) return;
    const measure = () => {
      nav.style.setProperty("--menu-trigger-width", `${button.getBoundingClientRect().width}px`);
      const { width, height } = items.getBoundingClientRect();
      nav.style.setProperty("--menu-items-width", `${width}px`);
      nav.style.setProperty("--menu-items-height", `${height}px`);
    };
    measure();
    const observer = new ResizeObserver(measure);
    [button, items].forEach((element) => observer.observe(element));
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

  const dismiss = useEffectEvent(closeMenu);
  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("pointerdown", event => {
      if (event.target instanceof Node && !root.current?.contains(event.target)) dismiss();
    }, { signal });
    document.addEventListener("keydown", event => {
      if (event.key !== "Escape") return;
      event.preventDefault();
      dismiss();
    }, { signal });
    return () => controller.abort();
  }, [open]);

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
      aria-label={copy.label}
      data-phase={phase}
      onPointerEnter={keepOpen}
      onPointerLeave={event => { if (event.pointerType !== "touch") scheduleClose(); }}
      onFocusCapture={keepOpen}
      onBlurCapture={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) scheduleClose();
      }}
    >
      <div className="glass-group language-shell" role="group" aria-label={copy.languageLabel} inert={!open}>
        <div ref={languages} className="language-group">
          <button type="button" lang="zh-CN" className="glass-button language-button" aria-label={copy.languages.zh} aria-pressed={language === "zh"} onClick={() => setLanguage("zh")}>
            <span className="glass-label">中</span>
          </button>
          <span className="language-divider glass-label" aria-hidden="true">/</span>
          <button type="button" lang="en" className="glass-button language-button" aria-label={copy.languages.en} aria-pressed={language === "en"} onClick={() => setLanguage("en")}>
            <span className="glass-label">EN</span>
          </button>
        </div>
      </div>
      <div className="glass-group navigation-shell">
        <button
          ref={trigger}
          type="button"
          className="menu-trigger"
          inert={open}
          aria-label={copy.menuLabel}
          aria-expanded={open}
          aria-controls={menuId}
          onClick={(event) => {
            cancelClose();
            keyboardOpen.current = event.detail === 0;
            if (!keyboardOpen.current) event.currentTarget.blur();
            setPhase("open");
          }}
        >
          <span className="glass-label">{copy.menuLabel}</span>
        </button>
        <div ref={expanded} id={menuId} className="navigation-group" inert={!open}>
          {copy.items.map(({ label, section, href }) => {
            const destination = href ?? (page === "home" ? null : section === "top" ? "/" : `/#${section}`);
            const text = <span className="glass-label">{label}</span>;
            return destination ? (
              <SiteLink
                key={destination} href={destination} className="glass-button" onClick={closeMenu}
                aria-current={destination === `/${page}` ? "page" : undefined}
                transitionTypes={page === "project" && destination === "/projects" ? ["close-project"] : undefined}
              >
                {text}
              </SiteLink>
            ) : (
              <button key={section} type="button" data-scroll-to={section} className="glass-button" onClick={closeMenu}>
                {text}
              </button>
            );
          })}
        </div>
      </div>
    </nav>
  );
}

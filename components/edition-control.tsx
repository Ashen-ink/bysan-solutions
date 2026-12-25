"use client";

import { ChevronDownIcon, DashboardIcon, GlobeIcon, LockClosedIcon } from "@radix-ui/react-icons";
import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { pageForEdition, publicPagePath } from "@/lib/site-edition";
import { useSiteLanguage } from "./site-language";
import "./edition-control.css";

const icons = { public: GlobeIcon, internal: LockClosedIcon, admin: DashboardIcon };
const views = ["public", "internal", "admin"] as const;

export function EditionMenu({ page }: { page: string }) {
  const zh = useSiteLanguage().language === "zh";
  const menu = useRef<HTMLDetailsElement>(null);
  const current = page === "/admin" ? "admin" : page.startsWith("/private") ? "internal" : "public";
  const labels = zh
    ? { public: "公开版", internal: "内部版", admin: "管理后台" }
    : { public: "Public", internal: "Internal", admin: "Admin" };
  const target = current === "admin" ? "/" : page;
  const CurrentIcon = icons[current];

  useEffect(() => {
    const controller = new AbortController();
    const { signal } = controller;
    document.addEventListener("pointerdown", event => {
      const root = menu.current;
      if (root?.open && event.target instanceof Node && !root.contains(event.target)) root.open = false;
    }, { signal });
    document.addEventListener("keydown", event => {
      const root = menu.current;
      if (event.key !== "Escape" || !root?.open) return;
      event.preventDefault();
      root.open = false;
      root.querySelector("summary")?.focus({ preventScroll: true });
    }, { signal });
    return () => controller.abort();
  }, []);

  return (
    <details className="edition-control" data-edition={current} ref={menu}
      onBlur={event => {
        if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
      }}>
      <summary>
        <CurrentIcon aria-hidden />
        <span>{labels[current]}</span>
        <ChevronDownIcon aria-hidden />
      </summary>
      <nav aria-label={zh ? "切换网站版本" : "Switch site edition"}>
        {views.filter(view => view !== current).map(view => {
          const Icon = icons[view];
          const href = view === "admin" ? "/admin" : pageForEdition(target, view);
          return (
            <Link key={view} href={href} prefetch={false} onClick={() => { if (menu.current) menu.current.open = false; }}>
              <Icon aria-hidden />{labels[view]}
            </Link>
          );
        })}
      </nav>
    </details>
  );
}

// Keep the public site static and show the editing control to authenticated admins only.
export default function EditionControl() {
  const pathname = usePathname();
  const params = useSearchParams();
  const [admin, setAdmin] = useState(false);
  const sitePage = publicPagePath(pathname) !== null;

  useEffect(() => {
    if (!sitePage) return;
    let timer: number | undefined;
    const controller = new AbortController();
    const { signal } = controller;
    async function refresh() {
      window.clearTimeout(timer);
      if (document.hidden) return;
      try {
        const response = await fetch("/api/session", { cache: "no-store", signal });
        const authorized = response.ok && (await response.json()).admin === true;
        if (signal.aborted) return;
        setAdmin(authorized);
        if (authorized) timer = window.setTimeout(refresh, 60_000);
      } catch {
        if (!signal.aborted) setAdmin(false);
      }
    }
    void refresh();
    document.addEventListener("visibilitychange", refresh, { signal });
    window.addEventListener("online", refresh, { signal });
    window.addEventListener("pageshow", event => { if (event.persisted) void refresh(); }, { signal });
    return () => {
      window.clearTimeout(timer);
      controller.abort();
    };
  }, [sitePage]);

  if (!sitePage || !admin) return null;
  const query = params.toString();
  return <EditionMenu key={pathname} page={pathname + (query ? "?" + query : "")} />;
}

"use client";

import { ChevronLeftIcon, ChevronRightIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import SiteLink from "@/components/site-link";
import { Fragment, useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from "react";
import { useLenis } from "lenis/react";
import { assetUrl } from "@/lib/asset-url";
import type { HomePartner } from "@/lib/home-partners";
import { useSiteLanguage } from "./site-language";
import "./home-grid.css";

type FolderProps = { partner: HomePartner; column: number; columns: number };

function PartnerWorks({ partner, column, columns }: FolderProps) {
  const { works, name } = partner;
  const { language } = useSiteLanguage();
  const zh = language === "zh";
  const rail = useRef<HTMLDivElement>(null);
  const [edges, setEdges] = useState({ start: true, end: works.length <= columns });

  // Keep small collections close to the logo that opened them.
  const start = Math.max(0, Math.min(column - Math.floor(works.length / 2), columns - works.length));

  useLayoutEffect(() => {
    const track = rail.current!;
    function measure() {
      const start = track.scrollLeft < 1;
      const end = track.scrollWidth - track.clientWidth - track.scrollLeft < 1;
      setEdges(prev => prev.start === start && prev.end === end ? prev : { start, end });
    }
    const observer = new ResizeObserver(measure);
    observer.observe(track);
    track.addEventListener("scroll", measure, { passive: true });
    return () => {
      observer.disconnect();
      track.removeEventListener("scroll", measure);
    };
  }, []);

  function page(direction: number) {
    const track = rail.current!;
    const gap = parseFloat(getComputedStyle(track).columnGap);
    track.scrollBy({ left: direction * (track.clientWidth + gap) });
  }

  return (
    <div className="partner-works">
      <div className="partner-rail" ref={rail} data-lenis-prevent-horizontal>
        {works.map((work, i) => (
          <SiteLink
            className="partner-work" key={work.slug}
            href={`/projects/${work.slug}?from=home`} prefetch={false}
            style={{ gridColumnStart: start + i + 1 }}
          >
            <span className="partner-work-cover">
              <Image src={assetUrl(work.image)} alt="" fill unoptimized draggable={false} />
            </span>
            <span className="partner-work-title">{zh ? work.cn : work.en}</span>
          </SiteLink>
        ))}
      </div>
      {works.length > columns && (
        <>
          <button
            type="button" className="partner-prev" disabled={edges.start}
            aria-label={zh ? `上一组${name}作品` : "Previous projects"} onClick={() => page(-1)}
          >
            <ChevronLeftIcon aria-hidden />
          </button>
          <button
            type="button" className="partner-next" disabled={edges.end}
            aria-label={zh ? `下一组${name}作品` : "Next projects"} onClick={() => page(1)}
          >
            <ChevronRightIcon aria-hidden />
          </button>
        </>
      )}
    </div>
  );
}

export default function HomeGrid({ partners }: { partners: HomePartner[] }) {
  const zh = useSiteLanguage().language === "zh";
  const grid = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const reveal = useRef(false);
  const [columns, setColumns] = useState(0);
  const [{ active, previous }, setFolder] = useState({ active: -1, previous: -1 });
  const lenis = useLenis();

  useLayoutEffect(() => {
    const root = grid.current!;
    const measure = () => setColumns(Number(getComputedStyle(root).getPropertyValue("--partner-columns")));
    const observer = new ResizeObserver(measure);
    observer.observe(root.firstElementChild!);
    measure();
    return () => observer.disconnect();
  }, []);

  useLayoutEffect(() => {
    if (!reveal.current || !columns || !grid.current || !trigger.current) return;
    reveal.current = false;
    const root = grid.current;
    const works = root.querySelector<HTMLElement>('.partner-folder[data-open="true"] .partner-works')!;
    // Measure the final row position, even when a drawer further up is closing.
    const gap = parseFloat(getComputedStyle(root).columnGap);
    const step = trigger.current.getBoundingClientRect().height + gap;
    const top = root.getBoundingClientRect().top + Math.floor(active / columns) * step;
    const bottom = top + step + works.offsetHeight;
    const delta = Math.min(top - gap, Math.max(0, bottom + gap - window.innerHeight));
    if (Math.abs(delta) < 1) return;
    const immediate = matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (lenis) lenis.scrollTo(window.scrollY + delta, { immediate, duration: .48 });
    else window.scrollBy({ top: delta, behavior: immediate ? "instant" : "smooth" });
  }, [active, columns, lenis]);

  useEffect(() => {
    if (active < 0) return;
    function escape(event: KeyboardEvent) {
      if (event.key !== "Escape" || event.defaultPrevented || event.repeat || event.isComposing) return;
      if (document.querySelector("dialog[open]")) return;
      event.preventDefault();
      trigger.current?.focus({ preventScroll: true });
      setFolder({ active: -1, previous: active });
    }
    window.addEventListener("keydown", escape);
    return () => window.removeEventListener("keydown", escape);
  }, [active]);

  function toggle(index: number) {
    lenis?.reset();
    reveal.current = active !== index;
    setFolder({ active: active === index ? -1 : index, previous: active });
  }

  function renderFolder(row: number) {
    const open = active >= 0 && Math.floor(active / columns) === row;
    // Keep the outgoing cards mounted until their row has folded shut.
    const index = open ? active : previous;
    const partner = Math.floor(index / columns) === row ? partners[index] : null;
    const column = index % columns;

    return (
      <div
        id={`partner-folder-${row}`} className="partner-folder" role="region"
        aria-label={zh ? partner?.name : partner?.en} inert={!open} data-open={open}
      >
        <div className="partner-folder-clip">
          {partner && <PartnerWorks key={partner.logo} partner={partner} column={column} columns={columns} />}
        </div>
      </div>
    );
  }

  return (
    <section className="home-partners" aria-labelledby="partners-heading">
      <h2 id="partners-heading" data-reveal="line">{zh ? "与行业领先者同行" : "Our clients and partners"}</h2>
      <div className="home-grid" ref={grid}>
        {partners.map(({ name, en, logo, works }, index) => {
          const row = columns ? Math.floor(index / columns) : 0;
          const column = index % (columns || 5);
          const open = active === index;
          const last = columns > 0 && ((index + 1) % columns === 0 || index === partners.length - 1);
          return (
            <Fragment key={logo}>
              <button
                type="button" className="home-grid-cell" data-reveal="logo"
                data-first={column === 0 || undefined} style={{ "--delay": `${column * 45}ms` } as CSSProperties}
                ref={open ? trigger : null} disabled={!works.length}
                aria-expanded={works.length ? open : undefined}
                aria-controls={works.length && columns ? `partner-folder-${row}` : undefined}
                onClick={() => toggle(index)}
              >
                <Image src={`/images/partner-logos/${logo}.svg`} alt={zh ? name : en} fill unoptimized />
              </button>
              {last && renderFolder(row)}
            </Fragment>
          );
        })}
      </div>
    </section>
  );
}

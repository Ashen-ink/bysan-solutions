"use client";

import { Cross2Icon, ListBulletIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import Link from "next/link";
import { memo, useEffect, useRef, useState, type RefObject } from "react";
import { preload } from "react-dom";
import type { PortfolioProject } from "@/lib/portfolio";
import { brand } from "@/lib/brand";
import HomeNavigation from "@/components/home-navigation";
import { useSiteLanguage } from "@/components/site-language";
import { detailSheet, heroSheet } from "./field-images";
import { useOrbit } from "./use-orbit";
import "./project-archive.css";

type RowProps = {
  project: PortfolioProject;
  index: number;
  current: boolean;
  selected: boolean;
  controls: ReturnType<typeof useOrbit>["controls"];
  followPointerRef: RefObject<boolean>;
  tabbable: boolean;
  setTabStop: (index: number) => void;
};

const ProjectRow = memo(function ProjectRow({
  project, index, current, selected, controls, followPointerRef, tabbable, setTabStop,
}: RowProps) {
  function resumePointer() {
    if (followPointerRef.current) return;
    followPointerRef.current = true;
    controls.current?.highlight(index);
  }

  return (
    <li>
      <button
        className="folio-row" type="button" tabIndex={tabbable ? 0 : -1}
        aria-current={current || undefined} aria-pressed={selected}
        onPointerEnter={event => {
          if (event.pointerType !== "touch" && followPointerRef.current) controls.current?.highlight(index);
        }}
        onPointerMove={event => {
          if (event.pointerType !== "touch" && (event.movementX || event.movementY)) resumePointer();
        }}
        onWheel={resumePointer}
        onFocus={event => {
          setTabStop(index);
          if (event.currentTarget.matches(":focus-visible")) {
            followPointerRef.current = false;
            controls.current?.highlight(index);
          }
        }}
        onClick={() => controls.current?.select(index)}
      >
        <span className="folio-row-copy">
          <span className="folio-row-title">{project.cn}</span>
          <span className="folio-row-info">
            <span className="folio-row-meta">
              <strong>{project.service}</strong>
              <span>{project.city}</span>
              {project.period && <span>{project.period}</span>}
            </span>
            <span className="folio-row-extra">
              <span lang="en">{project.en}</span>
              {project.client && <span>{project.client}</span>}
            </span>
          </span>
        </span>
        <span className="folio-row-cover">
          <Image
            src={project.image} alt="" fill draggable={false}
            loading="lazy"
            sizes="(max-width: 767px) 65vw, (max-width: 1023px) 36vw, 34vw"
          />
        </span>
      </button>
    </li>
  );
});

export default function ProjectArchive({ projects }: { projects: PortfolioProject[] }) {
  preload(heroSheet, { as: "image", fetchPriority: "high" });
  preload(detailSheet, { as: "image", fetchPriority: "high" });
  const [open, setOpen] = useState(false);
  const { language } = useSiteLanguage();
  const toggleLabel = language === "zh"
    ? (open ? "收起列表" : "作品列表")
    : (open ? "Hide list" : "Project list");
  const [tabStop, setTabStop] = useState(0);
  const list = useRef<HTMLUListElement>(null);
  // An expanding or keyboard-scrolled list can slide under a stationary mouse.
  const followPointerRef = useRef(true);
  const { canvas, hint, controls, activity } = useOrbit(projects);

  useEffect(() => {
    const { index, source } = activity;
    if (!open || index === null || source === "list") return;
    // Only follow a deliberate hover. Crossing the field should not scrub the list.
    const timer = window.setTimeout(() => {
      const panel = list.current;
      const item = panel?.children[index];
      if (!item || !panel || panel.matches(":hover")) return;
      const nearby = Math.abs(item.getBoundingClientRect().top - panel.getBoundingClientRect().top) < 2 * panel.clientHeight;
      const smooth = nearby && !matchMedia("(prefers-reduced-motion: reduce)").matches;
      item.scrollIntoView({ block: "nearest", behavior: smooth ? "smooth" : "instant" });
    }, source === "selection" ? 0 : 230);
    return () => window.clearTimeout(timer);
  }, [activity, open]);

  return (
    <main className="folio" data-list-open={open} data-lenis-prevent>
      <h1 className="sr-only">彼山全部项目</h1>
      <canvas ref={canvas} className="folio-field" aria-hidden="true" />
      <Link className="folio-logo" href="/" prefetch={false} aria-label="彼山设计，返回首页">
        <Image
          src={brand.image} alt={brand.name} width={brand.width} height={brand.height}
          unoptimized loading="eager" fetchPriority="high" draggable={false}
        />
      </Link>
      <div className="folio-actions">
        <HomeNavigation onProjects />
        <button
          type="button" className="folio-toggle glass-toolbar glass-group"
          aria-controls="folio-list" aria-expanded={open} aria-label={toggleLabel}
          onClick={() => {
            followPointerRef.current = false;
            controls.current?.highlight(null);
            setOpen(!open);
          }}
        >
          {open ? <Cross2Icon aria-hidden /> : <ListBulletIcon aria-hidden />}
          <span>{toggleLabel}</span>
        </button>
      </div>
      <div ref={hint} className="folio-hint" aria-hidden="true"><span /><small /></div>
      <ul
        id="folio-list" className="folio-list" ref={list} inert={!open}
        aria-label="全部项目，用方向键浏览，回车聚焦，退出键返回"
        onPointerLeave={() => { if (followPointerRef.current) controls.current?.highlight(null); }}
        onBlur={event => {
          if (!event.currentTarget.contains(event.relatedTarget)) controls.current?.highlight(null);
        }}
        onKeyDown={event => {
          const next = {
            ArrowUp: tabStop - 1, ArrowLeft: tabStop - 1, ArrowDown: tabStop + 1, ArrowRight: tabStop + 1,
            Home: 0, End: projects.length - 1,
          }[event.key];
          if (next === undefined) return;
          event.preventDefault();
          const index = (next + projects.length) % projects.length;
          event.currentTarget.children[index].querySelector("button")?.focus();
        }}
      >
        {projects.map((project, index) => (
          <ProjectRow
            key={project.slug} project={project} index={index} controls={controls} followPointerRef={followPointerRef}
            current={activity.index === index} selected={activity.source === "selection" && activity.index === index}
            tabbable={tabStop === index} setTabStop={setTabStop}
          />
        ))}
      </ul>
    </main>
  );
}

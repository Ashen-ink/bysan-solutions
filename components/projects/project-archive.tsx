"use client";

import { ArrowRightIcon, Cross2Icon, ListBulletIcon, MagnifyingGlassIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import Link from "next/link";
import { memo, useCallback, useEffect, useMemo, useRef, useState, type RefObject } from "react";
import { preload } from "react-dom";
import type { PortfolioProject } from "@/lib/portfolio";
import { brand } from "@/lib/brand";
import HomeNavigation from "@/components/home-navigation";
import { useSiteLanguage } from "@/components/site-language";
import { detailSheet, heroSheet } from "./field-images";
import ProjectCover from "./project-cover";
import { useOrbit } from "./use-orbit";
import "./project-archive.css";

const compactList = "(max-width: 760px), (max-width: 960px) and (max-height: 559px)";

function matchingIndices(projects: PortfolioProject[], query: string) {
  const terms = query.normalize("NFKC").toLowerCase().split(/[\s,、·]+/).filter(Boolean);
  return projects.flatMap(({ cn, en, city, service }, index) => {
    const fields = [cn, en, city + service, service + city].map(value =>
      value.normalize("NFKC").toLowerCase().replace(/\s/g, "")
    );
    return terms.every(term => fields.some(field => field.includes(term))) ? [index] : [];
  });
}

type RowProps = {
  project: PortfolioProject;
  index: number;
  current: boolean;
  selected: boolean;
  controls: ReturnType<typeof useOrbit>["controls"];
  followPointerRef: RefObject<boolean>;
  tabbable: boolean;
  setTabStop: (index: number) => void;
  closeList: () => void;
};

const ProjectRow = memo(function ProjectRow({
  project, index, current, selected, controls, followPointerRef, tabbable, setTabStop, closeList,
}: RowProps) {
  function resumePointer() {
    if (followPointerRef.current) return;
    followPointerRef.current = true;
    controls.current?.highlight(index);
  }

  return (
    <li
      className="folio-row"
      onPointerEnter={event => {
        if (event.pointerType !== "touch" && followPointerRef.current) controls.current?.highlight(index);
      }}
      onPointerMove={event => {
        if (event.pointerType !== "touch" && (event.movementX || event.movementY)) resumePointer();
      }}
      onWheel={resumePointer}
      onFocus={event => {
        setTabStop(index);
        if (event.target.matches(":focus-visible")) {
          followPointerRef.current = false;
          controls.current?.highlight(index, true);
        }
      }}
    >
      <button
        className="folio-project" type="button" tabIndex={tabbable ? 0 : -1}
        aria-current={current || undefined} aria-pressed={selected}
        onClick={() => {
          const compact = window.matchMedia(compactList).matches;
          if (!compact || !selected) controls.current?.select(index);
          if (compact) closeList();
        }}
      >
        <span className="folio-row-title">{project.cn}</span>
        <span className="folio-row-city">{project.city}</span>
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
  const [query, setQuery] = useState("");
  const search = useRef<HTMLInputElement>(null);
  const panel = useRef<HTMLElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  const results = useRef<HTMLUListElement>(null);
  // The canvas always uses the original project indices, even after a search.
  const matches = useMemo(() => matchingIndices(projects, query), [projects, query]);
  const activeStop = matches.includes(tabStop) ? tabStop : matches[0];
  // An expanding or keyboard-scrolled list can slide under a stationary mouse.
  const followPointerRef = useRef(true);
  const { canvas, hint, controls, activity } = useOrbit(projects);
  const focused = activity.source === "selection" && activity.index !== null ? projects[activity.index] : null;

  // A software keyboard can cover a fixed panel without resizing the layout viewport.
  useEffect(() => {
    const list = panel.current;
    const viewport = window.visualViewport;
    if (!open || !list || !viewport) return;
    const fit = () => {
      const covered = viewport.scale === 1
        ? Math.max(0, window.innerHeight - viewport.height - viewport.offsetTop) : 0;
      list.style.setProperty("--covered-bottom", `${covered}px`);
    };
    fit();
    viewport.addEventListener("resize", fit);
    viewport.addEventListener("scroll", fit);
    return () => {
      viewport.removeEventListener("resize", fit);
      viewport.removeEventListener("scroll", fit);
      list.style.removeProperty("--covered-bottom");
    };
  }, [open]);

  const closeList = useCallback(() => {
    setOpen(false);
    toggle.current?.focus({ preventScroll: true });
  }, []);

  function filterProjects(value: string) {
    followPointerRef.current = false;
    controls.current?.highlight(null);
    setQuery(value);
    setTabStop(-1);
    if (results.current) results.current.scrollTop = 0;
  }

  function focusRow(position: number) {
    results.current?.children[position]?.querySelector("button")?.focus();
  }

  return (
    <main className="folio" data-list-open={open} data-lenis-prevent>
      <h1 className="sr-only">彼山全部项目</h1>
      <Link className="folio-logo" href="/" prefetch={false} aria-label="彼山设计，返回首页">
        <Image
          src={brand.image} alt={brand.name} width={brand.width} height={brand.height}
          unoptimized loading="eager" fetchPriority="high" draggable={false}
        />
      </Link>
      <div className="folio-actions">
        <HomeNavigation page="projects" />
        <button
          ref={toggle} type="button" className="folio-toggle glass-toolbar glass-group"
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
      <aside ref={panel} id="folio-list" className="folio-list" inert={!open} aria-label={language === "zh" ? "作品列表" : "Project list"}>
        <div className="folio-search" role="search">
          <MagnifyingGlassIcon aria-hidden />
          <input
            ref={search} type="search" enterKeyHint="search" value={query} autoComplete="off" spellCheck={false}
            aria-label={language === "zh" ? "按项目名、城市或服务搜索" : "Search by project, city or service"}
            placeholder={language === "zh" ? "搜索项目、城市、策划或设计" : "Search projects, cities or services"}
            aria-controls="folio-results"
            onChange={event => filterProjects(event.target.value)}
            onKeyDown={event => {
              if (event.nativeEvent.isComposing) return;
              if (event.key === "Escape") {
                event.preventDefault();
                filterProjects("");
              } else if (matches.length && (event.key === "ArrowDown" || event.key === "Enter")) {
                event.preventDefault();
                focusRow(0);
              }
            }}
          />
          {query && (
            <button
              className="folio-clear" type="button" aria-label={language === "zh" ? "清空搜索" : "Clear search"}
              onClick={() => { filterProjects(""); search.current?.focus(); }}
            >
              <Cross2Icon aria-hidden />
            </button>
          )}
          <output aria-live="polite">
            {matches.length}<span className="sr-only">{language === "zh" ? " 个项目" : " projects"}</span>
          </output>
        </div>
        <ul
          ref={results} id="folio-results" className="folio-results"
          onPointerLeave={() => { if (followPointerRef.current) controls.current?.highlight(null); }}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) controls.current?.highlight(null);
          }}
          onKeyDown={event => {
            const position = matches.indexOf(activeStop);
            const next = {
              ArrowUp: position - 1, ArrowDown: position + 1, Home: 0, End: matches.length - 1,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            if (next < 0) search.current?.focus();
            else focusRow(next);
          }}
        >
          {matches.map(index => (
            <ProjectRow
              key={projects[index].slug} project={projects[index]} index={index} controls={controls} followPointerRef={followPointerRef}
              current={activity.index === index} selected={activity.source === "selection" && activity.index === index}
              tabbable={activeStop === index} setTabStop={setTabStop} closeList={closeList}
            />
          ))}
          {!matches.length && (
            <li className="folio-empty">{language === "zh" ? "没有匹配的项目" : "No matching projects"}</li>
          )}
        </ul>
      </aside>
      <div className="folio-stage" aria-live="polite">
        <canvas ref={canvas} className="folio-field" aria-hidden="true" />
        {focused && <ProjectCard project={focused} key={focused.slug} />}
      </div>
    </main>
  );
}

function ProjectCard({ project }: { project: PortfolioProject }) {
  const { language } = useSiteLanguage();
  const [visited, setVisited] = useState(false);
  const meta = [project.city, project.service, project.client, project.period].filter(Boolean);

  return (
    <Link
      className="folio-card" href={`/projects/${project.slug}`} prefetch transitionTypes={["open-project"]}
      data-visited={visited} onNavigate={() => setVisited(true)}
      aria-labelledby="folio-card-title folio-card-action"
      aria-describedby={project.description ? "folio-card-meta folio-card-description" : "folio-card-meta"}
    >
      <div className="folio-card-copy">
        <div className="folio-card-heading">
          <h2 id="folio-card-title">{project.cn}</h2>
          <span id="folio-card-action">
            {language === "zh" ? "查看详情" : "View project"}<ArrowRightIcon aria-hidden />
          </span>
        </div>
        <p id="folio-card-meta">{meta.join(" · ")}</p>
        {project.description && <p id="folio-card-description">{project.description}</p>}
      </div>
      <ProjectCover project={project} />
    </Link>
  );
}

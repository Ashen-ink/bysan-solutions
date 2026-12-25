"use client";

import { ArrowRightIcon, ArrowTopRightIcon, Cross2Icon, ListBulletIcon, MagnifyingGlassIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import SiteLink from "@/components/site-link";
import { memo, useMemo, useRef, useState, useSyncExternalStore, type RefObject } from "react";
import { preload } from "react-dom";
import { assetUrl } from "@/lib/asset-url";
import { englishLabel } from "@/lib/project-language";
import type { PortfolioProject } from "@/lib/portfolio";
import { brand } from "@/lib/brand";
import HomeNavigation from "@/components/home-navigation";
import { useSiteLanguage } from "@/components/site-language";
import { detailSheet, heroSheet } from "./field-images";
import ProjectCityFilter from "./project-city-filter";
import ProjectCover from "./project-cover";
import { allProjects, matchesProject, matchingIndices, projectCities, serviceLabel, services, type ProjectFilters } from "./project-filters";
import { useOrbit } from "./use-orbit";
import "./project-archive.css";

const mobileQuery = "(max-width: 760px), (max-width: 960px) and (max-height: 559px), (max-width: 1023px) and (pointer: coarse)";

function subscribeViewport(update: () => void) {
  const query = window.matchMedia(mobileQuery);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

const mobileViewport = () => window.matchMedia(mobileQuery).matches;
const unknownViewport = () => null;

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
  const zh = useSiteLanguage().language === "zh";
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
        onClick={() => controls.current?.select(index)}
      >
        <span className="folio-row-title">{zh ? project.cn : project.en}</span>
        <span className="folio-row-city">{zh ? project.city : englishLabel(project.city)}</span>
      </button>
    </li>
  );
});

function MobileProjectRow({ project, first, zh }: { project: PortfolioProject; first: boolean; zh: boolean }) {
  return (
    <li className="folio-row">
      <SiteLink className="folio-project" href={`/projects/${project.slug}`} prefetch={false} transitionTypes={["open-project"]}>
        <span className="folio-row-cover">
          <Image src={assetUrl(project.image)} alt="" fill unoptimized loading="eager" fetchPriority={first ? "high" : "low"} />
        </span>
        <span className="folio-row-title">{zh ? project.cn : project.en}</span>
        <span className="folio-row-city">{zh ? project.city : englishLabel(project.city)}</span>
        <span className="folio-row-service">{zh ? project.service : serviceLabel(project.service)}</span>
        <ArrowTopRightIcon aria-hidden />
      </SiteLink>
    </li>
  );
}

export default function ProjectArchive({ projects }: { projects: PortfolioProject[] }) {
  const mobile = useSyncExternalStore(subscribeViewport, mobileViewport, unknownViewport);
  // Wait for the actual viewport before requesting either set of images.
  const desktop = mobile === false;
  if (desktop) {
    preload(heroSheet, { as: "image", fetchPriority: "high" });
    preload(detailSheet, { as: "image", fetchPriority: "high" });
  }
  const [open, setOpen] = useState(false);
  const listOpen = mobile || open;
  const { language } = useSiteLanguage();
  const zh = language === "zh";
  const toggleLabel = zh
    ? (open ? "收起列表" : "作品列表")
    : (open ? "Hide list" : "Project list");
  const [tabStop, setTabStop] = useState(0);
  const [filters, setFilters] = useState(allProjects);
  const searching = filters.query !== undefined;
  const searchInput = useRef<HTMLInputElement>(null);
  const searchToggle = useRef<HTMLButtonElement>(null);
  const searchLabel = zh ? "搜索项目、城市或服务" : "Search projects, cities or services";
  const cities = useMemo(() => projectCities(projects), [projects]);
  const citySelect = useRef<HTMLButtonElement>(null);
  const results = useRef<HTMLUListElement>(null);
  const matches = useMemo(() => matchingIndices(projects, filters), [projects, filters]);
  const activeStop = matches.includes(tabStop) ? tabStop : matches[0];
  // An expanding or keyboard-scrolled list can slide under a stationary mouse.
  const followPointerRef = useRef(true);
  const { canvas, hint, controls, activity } = useOrbit(projects, desktop);
  const focused = activity.source === "selection" && activity.index !== null ? projects[activity.index] : null;

  function filterProjects(next: ProjectFilters) {
    followPointerRef.current = false;
    controls.current?.highlight(null);
    if (focused && !matchesProject(focused, next)) controls.current?.clearSelection();
    setFilters(next);
    setTabStop(-1);
    if (results.current) results.current.scrollTop = 0;
  }

  function focusRow(position: number) {
    results.current?.children[position]?.querySelector<HTMLElement>(".folio-project")?.focus();
  }

  function closeSearch() {
    filterProjects({ service: filters.service, city: filters.city });
    searchToggle.current?.focus({ preventScroll: true });
  }

  return (
    <main className="folio" data-list-open={listOpen} data-mobile={mobile} data-lenis-prevent>
      <h1 className="sr-only">{zh ? "彼山全部项目" : "All projects by Bysan Solutions"}</h1>
      <SiteLink className="folio-logo" href="/" prefetch={false} aria-label={zh ? "彼山设计，返回首页" : "Bysan Solutions home"}>
        <Image
          src={brand.image} alt={zh ? brand.name : "Bysan Solutions"} width={brand.width} height={brand.height}
          unoptimized loading="eager" fetchPriority="high" draggable={false}
        />
      </SiteLink>
      <div className="folio-actions">
        <HomeNavigation page="projects" />
        {desktop && <button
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
        </button>}
      </div>
      {desktop && <div ref={hint} lang={language} className="folio-hint" aria-hidden="true"><span /><small /></div>}
      <section id="folio-list" className="folio-list" inert={!listOpen} aria-label={zh ? "作品列表" : "Project list"}
        onKeyDown={event => {
          if (searching && event.key === "Escape" && !event.nativeEvent.isComposing) {
            event.preventDefault();
            event.stopPropagation();
            closeSearch();
          }
        }}>
        <div className="folio-filters" role="group" aria-label={zh ? "筛选项目" : "Filter projects"}
          onKeyDown={event => {
            if (event.key === "ArrowDown" && matches.length && !event.nativeEvent.isComposing) {
              event.preventDefault();
              focusRow(0);
            }
          }}>
          {searching ? (
            <input
              ref={searchInput} type="search" className="folio-query" autoFocus autoComplete="off"
              placeholder={searchLabel} aria-label={searchLabel} aria-controls="folio-results" enterKeyHint="search"
              value={filters.query} onChange={event => filterProjects({ ...filters, query: event.target.value })}
              onKeyDown={event => {
                if (mobile && event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur();
              }}
            />
          ) : services.map(service => {
            const active = filters.service === service;
            return (
              <button
                key={service} type="button" className="folio-filter"
                aria-pressed={active} aria-controls="folio-results"
                onClick={() => filterProjects({ ...filters, service: active ? null : service })}
              >
                {zh ? service : serviceLabel(service)}
              </button>
            );
          })}
          {!searching && <ProjectCityFilter ref={citySelect} cities={cities} value={filters.city}
            onChange={city => filterProjects({ ...filters, city })} />}
          <button
            ref={searchToggle} type="button" className="folio-search-toggle" aria-expanded={searching}
            aria-label={searching ? (zh ? "关闭搜索" : "Close search") : (zh ? "搜索项目" : "Search projects")}
            onClick={() => searching ? closeSearch() : filterProjects({ ...filters, query: "" })}
          >
            {searching ? <Cross2Icon aria-hidden /> : <MagnifyingGlassIcon aria-hidden />}
          </button>
          <output className="sr-only" aria-live="polite">
            {matches.length}{zh ? " 个项目" : matches.length === 1 ? " project" : " projects"}
          </output>
        </div>
        <ul
          ref={results} id="folio-results" className="folio-results"
          onPointerLeave={() => { if (followPointerRef.current) controls.current?.highlight(null); }}
          onBlur={event => {
            if (!event.currentTarget.contains(event.relatedTarget)) controls.current?.highlight(null);
          }}
          onKeyDown={event => {
            if (mobile) return;
            const position = matches.indexOf(activeStop);
            const next = {
              ArrowUp: position - 1, ArrowDown: position + 1, Home: 0, End: matches.length - 1,
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            if (next < 0) (searchInput.current ?? citySelect.current)?.focus();
            else focusRow(next);
          }}
        >
          {matches.map((index, position) => mobile ? (
            <MobileProjectRow key={projects[index].slug} project={projects[index]} first={position < 5} zh={zh} />
          ) : (
            <ProjectRow
              key={projects[index].slug} project={projects[index]} index={index} controls={controls} followPointerRef={followPointerRef}
              current={activity.index === index} selected={activity.source === "selection" && activity.index === index}
              tabbable={activeStop === index} setTabStop={setTabStop}
            />
          ))}
          {!matches.length && (
            <li className="folio-empty">
              {zh ? "没有匹配的项目" : "No matching projects"}
              <button type="button" onClick={() => {
                filterProjects(searching ? { ...filters, query: "" } : allProjects);
                (searchInput.current ?? citySelect.current)?.focus();
              }}>{searching ? (zh ? "清空搜索" : "Clear search") : (zh ? "清除筛选" : "Clear filters")}</button>
            </li>
          )}
        </ul>
      </section>
      {desktop && <div className="folio-stage" aria-live="polite">
        <canvas ref={canvas} className="folio-field" aria-hidden="true" />
        {focused && <ProjectCard project={focused} key={focused.slug} />}
      </div>}
    </main>
  );
}

function ProjectCard({ project }: { project: PortfolioProject }) {
  const { language } = useSiteLanguage();
  const [visited, setVisited] = useState(false);
  const zh = language === "zh";
  const title = zh ? project.cn : project.en;
  const description = zh ? project.description : project.descriptionEn;
  const meta = (zh
    ? [project.city, project.service, project.client, project.period]
    : [englishLabel(project.city), serviceLabel(project.service), englishLabel(project.client), project.period]
  ).filter(Boolean);

  return (
    <SiteLink
      className="folio-card" href={`/projects/${project.slug}`} prefetch transitionTypes={["open-project"]}
      data-visited={visited} onNavigate={() => setVisited(true)}
      aria-labelledby="folio-card-title folio-card-action"
      aria-describedby={description ? "folio-card-meta folio-card-description" : "folio-card-meta"}
    >
      <div className="folio-card-copy">
        <div className="folio-card-heading">
          <h2 id="folio-card-title">{title}</h2>
          <span id="folio-card-action">
            {language === "zh" ? "查看详情" : "View project"}<ArrowRightIcon aria-hidden />
          </span>
        </div>
        <p id="folio-card-meta">{meta.join(" · ")}</p>
        {description && <p id="folio-card-description">{description}</p>}
      </div>
      <ProjectCover project={project} title={title} />
    </SiteLink>
  );
}

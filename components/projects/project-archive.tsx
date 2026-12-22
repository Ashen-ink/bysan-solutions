"use client";

import Image from "next/image";
import Link from "next/link";
import { preload } from "react-dom";
import { useState } from "react";
import type { PortfolioProject } from "@/lib/portfolio";
import { brand } from "@/lib/brand";
import { detailSheet, heroSheet } from "./field-images";
import { useOrbit } from "./use-orbit";
import "./project-archive.css";

export default function ProjectArchive({ projects }: { projects: PortfolioProject[] }) {
  preload(heroSheet, { as: "image", fetchPriority: "high" });
  preload(detailSheet, { as: "image", fetchPriority: "high" });
  const [tabStop, setTabStop] = useState(0);
  const { canvas, hint, controls } = useOrbit(projects);

  return (
    <main className="folio" data-lenis-prevent>
      <h1 className="sr-only">彼山全部项目</h1>
      <canvas ref={canvas} className="folio-field" aria-hidden="true" />
      <Link className="folio-logo" href="/" prefetch={false} aria-label="彼山设计，返回首页">
        <Image
          src={brand.image} alt={brand.name} width={brand.width} height={brand.height}
          unoptimized loading="eager" fetchPriority="high" draggable={false}
        />
      </Link>
      <ul
        className="sr-only" aria-label="全部项目，用方向键浏览，回车聚焦，退出键返回"
        onKeyDown={event => {
          if (!event.key.startsWith("Arrow")) return;
          event.preventDefault();
          const step = event.key === "ArrowLeft" || event.key === "ArrowUp" ? -1 : 1;
          const next = (tabStop + step + projects.length) % projects.length;
          event.currentTarget.querySelectorAll("button")[next].focus({ preventScroll: true });
        }}
      >
        {projects.map((project, index) => (
          <li key={project.slug}>
            <button
              type="button" tabIndex={index === tabStop ? 0 : -1}
              onFocus={() => { setTabStop(index); controls.current?.highlight(index); }}
              onBlur={() => controls.current?.highlight(null)}
              onClick={() => controls.current?.select(index)}
            >
              {[project.cn, project.city, project.period].filter(Boolean).join("，")}
            </button>
          </li>
        ))}
      </ul>
      <div ref={hint} className="folio-hint" aria-hidden="true"><span /><small /></div>
    </main>
  );
}

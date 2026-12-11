"use client";

import Image from "next/image";
import { useRef } from "react";
import covers from "@/lib/data/project-covers.json";
import { homeCopy, type HomeLanguage } from "@/lib/home";
import useRibbonScroll from "@/components/use-ribbon-scroll";
import "./project-ribbon.css";

export default function ProjectRibbon({ language }: { language: HomeLanguage }) {
  const root = useRef<HTMLDivElement>(null);

  useRibbonScroll(root);

  return (
    <div ref={root} className="project-ribbon">
      <div className="project-ribbon-viewport" role="region" aria-label={homeCopy[language].ribbonLabel} tabIndex={0} data-lenis-prevent-horizontal>
        <div className="project-ribbon-track">
          {[0, 1, 2].map((copy) => (
            <div key={copy} className="project-ribbon-group" aria-hidden={copy !== 1 || undefined}>
              {covers.map((cover, index) => {
                const entryResource = (copy === 0 && index >= covers.length - 4) || (copy === 1 && index < 4);
                const title = language === "zh" ? cover.cn : cover.en;
                return (
                  <figure key={cover.slug} className="project-ribbon-card">
                    <Image
                      className="project-ribbon-image"
                      src={cover.image}
                      width={cover.width}
                      height={cover.height}
                      alt={copy === 1 ? title : ""}
                      loading={entryResource ? "eager" : "lazy"}
                      data-entry-resource={entryResource ? "" : undefined}
                      unoptimized
                      draggable={false}
                    />
                    <figcaption aria-hidden="true">{title}</figcaption>
                  </figure>
                );
              })}
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

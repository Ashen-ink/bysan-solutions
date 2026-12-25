"use client";

import Image from "next/image";
import SiteLink from "@/components/site-link";
import { useRef } from "react";
import { assetUrl } from "@/lib/asset-url";
import { englishCoverName } from "@/lib/project-language";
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
                const title = language === "zh" ? cover.cn : englishCoverName(cover);
                // The ribbon opens on the first card of the middle copy.
                const atStart = (copy === 1 && index < 2) || (copy === 0 && index === covers.length - 1);
                return (
                  <SiteLink
                    key={cover.slug} className="project-ribbon-card"
                    href={`/projects/${cover.slug}?from=home`} prefetch={false}
                    draggable={false} tabIndex={-1} aria-label={title}
                  >
                    <Image
                      className="project-ribbon-image"
                      src={assetUrl(cover.image)}
                      width={cover.width}
                      height={cover.height}
                      alt=""
                      loading={atStart ? "eager" : "lazy"}
                      unoptimized
                      draggable={false}
                    />
                    <span aria-hidden="true">{title}</span>
                  </SiteLink>
                );
              })}
            </div>
          ))}
        </div>
        <span className="sr-only" aria-live="polite" data-ribbon-announcement />
      </div>
    </div>
  );
}

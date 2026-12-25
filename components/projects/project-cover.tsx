import Image from "next/image";
import { ViewTransition } from "react";
import { assetUrl } from "@/lib/asset-url";
import type { PortfolioProject } from "@/lib/portfolio";
import "./project-cover.css";

type Cover = Pick<PortfolioProject, "slug" | "hero">;

export default function ProjectCover({ project, title }: { project: Cover; title: string }) {
  return (
    <ViewTransition
      name={`cover-${project.slug}`} default="none"
      share={{ "open-project": "project-cover-zoom", default: "none" }}
    >
      <div className="project-cover">
        <Image
          src={assetUrl(project.hero.src)} alt={title} fill unoptimized
          style={{ objectPosition: project.hero.position }}
          loading="eager" fetchPriority="high" draggable={false}
        />
      </div>
    </ViewTransition>
  );
}

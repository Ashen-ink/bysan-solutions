import type { Metadata } from "next";
import { ViewTransition } from "react";
import ProjectArchive from "@/components/projects/project-archive";
import { getPortfolio } from "@/lib/portfolio";
import { site } from "@/lib/content";

export const metadata: Metadata = {
  title: `全部项目 · ${site.cn} ${site.en}`,
  description: "浏览彼山在策划、设计与运营领域的作品，探索不同项目与系列之间的关联。",
};

export default function ProjectsPage() {
  return (
    <ViewTransition
      default="none"
      exit={{ "open-project": "archive-out", default: "none" }}
      enter={{ "close-project": "archive-return", default: "none" }}
    >
      <ProjectArchive projects={getPortfolio()} />
    </ViewTransition>
  );
}

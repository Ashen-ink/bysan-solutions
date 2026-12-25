import type { Metadata } from "next";
import PageMetadata from "@/components/page-metadata";
import { projectsMetadata } from "@/lib/page-metadata";
import { ViewTransition } from "react";
import ProjectArchive from "@/components/projects/project-archive";
import { getPortfolio } from "@/lib/portfolio";

export const metadata: Metadata = projectsMetadata.zh;

export default function ProjectsPage() {
  return (
    <ViewTransition
      default="none"
      exit={{ "open-project": "archive-out", default: "none" }}
      enter={{ "close-project": "archive-return", default: "none" }}
    >
      <PageMetadata {...projectsMetadata} />
      <ProjectArchive projects={getPortfolio()} />
    </ViewTransition>
  );
}

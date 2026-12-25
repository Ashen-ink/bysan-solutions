import type { Metadata } from "next";
import { getProject } from "@/app/_views/project";
import { projectMetadata } from "@/lib/page-metadata";
import projects from "@/lib/data/projects.json";

// Keep the card visible until its matching cover can join the same view transition.
export const instant = false;

type Props = { params: Promise<{ slug: string }> };

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { detail } = await getProject(props);
  return projectMetadata(detail).zh;
}

export { default } from "@/app/_views/project";

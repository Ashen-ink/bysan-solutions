import { englishLabel } from "@/lib/project-language";
import type { PortfolioProject } from "@/lib/portfolio";

export const services = ["策划", "设计", "运营"] as const;
const serviceNames: Record<string, string> = { 策划: "Planning", 设计: "Design", 运营: "Operations" };
export type ProjectFilters = { service: (typeof services)[number] | null; city: string; query?: string };
export const allProjects: ProjectFilters = { service: null, city: "" };

type Project = Pick<PortfolioProject, "cn" | "en" | "service" | "city">;

export function serviceLabel(service: string) {
  return service.split("+").map(name => serviceNames[name] ?? name).join(" + ");
}

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase();
}

export function matchesProject(project: Project, { service, city, query }: ProjectFilters) {
  // Search the whole archive while the shortcut controls are hidden.
  if (query !== undefined) {
    const text = normalize([project.cn, project.en, project.city, englishLabel(project.city), project.service, serviceLabel(project.service)].join(" "));
    return normalize(query).trim().split(/\s+/).every(word => text.includes(word));
  }
  return (!city || project.city === city) && (!service || project.service.split("+").includes(service));
}

// Return the original indices so a filtered row still targets the same image group.
export function matchingIndices(projects: Project[], filters: ProjectFilters) {
  return projects.flatMap((project, index) => matchesProject(project, filters) ? [index] : []);
}

export function projectCities(projects: Project[]) {
  const counts = new Map<string, number>();
  for (const { city } of projects) {
    if (city) counts.set(city, (counts.get(city) ?? 0) + 1);
  }
  return [...counts]
    .sort(([a, countA], [b, countB]) => Number(a === "多地") - Number(b === "多地") || countB - countA)
    .map(([city]) => city);
}

export const homeProjectSlugs = {
  garden: "lu1885-luli-shanghai",
  museum: "iag-art-museum-shanghai",
  between: "beitun-between-shanghai",
  winery: "dehua-winery-quanzhou",
} as const;

export function homeProjectHref(section: keyof typeof homeProjectSlugs) {
  return `/projects/${homeProjectSlugs[section]}?from=home&section=${section}`;
}

export function homeReturnHref(section: string | null) {
  return section && Object.hasOwn(homeProjectSlugs, section) ? `/#${section}-title` : "/";
}

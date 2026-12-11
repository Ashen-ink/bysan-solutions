import snapshot from "./content.json";

export const { about, capabilities, renewal, contact } = snapshot;
export type Project = (typeof snapshot.projects)[number];

export function project(slug: string): Project {
  const item = snapshot.projects.find((item) => item.slug === slug);
  if (!item) throw new Error(`Missing archived project: ${slug}`);
  return item;
}

import covers from "./data/project-covers.json";
import projects from "./data/projects.json";
import tags from "./data/project-tags.json";
import field from "./data/project-field.json";
import series from "./data/project-series.json";

const bySlug = new Map(covers.map(cover => [cover.slug, cover]));
const metadata = new Map(Object.entries(tags));
const galleries = new Map(Object.entries(field.projects));
const families = new Map(Object.entries(series).flatMap(([name, slugs]) =>
  slugs.map(slug => [slug, { name, lead: slugs[0] }] as const)
));

export const portfolio = projects.map(({ slug, cn, city }) => {
  const cover = bySlug.get(slug);
  const gallery = galleries.get(slug);
  const data = metadata.get(slug);
  if (!cover || !gallery || !data) throw new Error(`Incomplete portfolio entry: ${slug}`);
  return {
    slug,
    cn: city && cn.endsWith("·" + city) ? cn.slice(0, -(city.length + 1)) : cn,
    city,
    series: families.get(slug) ?? null,
    ...data,
    // A multi-year commission sits at its last documented year.
    year: data.period ? Number(data.period.slice(-4)) : null,
    gallery,
    image: cover.image,
  };
});

export type PortfolioProject = (typeof portfolio)[number];

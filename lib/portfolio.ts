import { englishName } from "./project-language";
import projects from "./data/projects.json";
import tags from "./data/project-tags.json";
import field from "./data/project-field.json";
import series from "./data/project-series.json";
import { readProjectFile } from "./project-file";

const metadata = new Map(Object.entries(tags));
const galleries = new Map(Object.entries(field.projects));
const families = new Map(Object.entries(series).flatMap(([name, slugs]) =>
  slugs.map(slug => [slug, { name, lead: slugs[0] }] as const)
));

export function getPortfolio() {
  return projects.map(({ slug, folder, cn, en, city, service, client, category }) => {
    const gallery = galleries.get(slug);
    const data = metadata.get(slug);
    if (!gallery || !data) throw new Error(`Incomplete portfolio entry: ${slug}`);
    const { cover, hero, intro, english } = readProjectFile(folder);
    return {
      slug,
      cn: city && cn.endsWith("·" + city) ? cn.slice(0, -(city.length + 1)) : cn,
      en: englishName({ slug, en }),
      city,
      service,
      client,
      category,
      description: intro[0] ?? "",
      descriptionEn: english[intro[0]] ?? intro[0] ?? "",
      series: families.get(slug) ?? null,
      ...data,
      gallery,
      image: cover,
      hero: { src: hero.src, position: hero.position },
    };
  });
}

export type PortfolioProject = ReturnType<typeof getPortfolio>[number];

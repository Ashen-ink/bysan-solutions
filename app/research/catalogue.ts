// Source: https://www.workbuddy.link/p/kfJCVZSw6LJZGaKxRl1cVs
// The original page keeps articles in research-data.js and videos in the HTML.
import articles from "@/lib/data/research.json";
import { topicNames } from "@/lib/research-topics";
import { authorNames, projects } from "./search-terms";
import videoGroups from "@/lib/data/research-videos.json";

export { articles, videoGroups };
export const videoCount = videoGroups.reduce((sum, group) => sum + group.videos.length, 0);
export const topics = [...new Set(articles.flatMap(article => article.tags))];
export const years = [...new Set(articles.map(article => article.date.slice(0, 4)))]
  .sort().reverse();

export type Filters = { year: string; topic: string; query: string };
export const allArticles: Filters = { year: "", topic: "", query: "" };

function normalize(text: string) {
  return text.normalize("NFKC").toLowerCase().replace(/[\s’'·—-]+/g, "");
}

const searchIndex = articles.map(({ title, titleEn, author, project, date, tags }) =>
  [
    title, titleEn, author, authorNames(author), project ?? "", projects[project ?? ""] ?? "",
    date, date.replaceAll("-", "."), ...tags, ...tags.map(tag => topicNames[tag]),
  ].map(normalize).join("\n")
);

export function findArticles({ year, topic, query }: Filters) {
  const terms = query.split(/[\s,，、]+/).map(normalize).filter(Boolean);
  return articles.filter((article, i) =>
    (!year || article.date.startsWith(year)) &&
    (!topic || article.tags.includes(topic)) &&
    terms.every(term => searchIndex[i].includes(term))
  );
}

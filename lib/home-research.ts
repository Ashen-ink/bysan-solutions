import news from "@/lib/data/news.json";
import research from "@/lib/data/research.json";

const titles = new Map(research.map(article => [article.link, article.titleEn]));

export const homeArticles = news.articles.flatMap(({ cover, title, date, tags, link }) => {
  if (!cover) return [];
  const titleEn = titles.get(link);
  if (!titleEn) throw new Error(`Missing research translation for ${title}`);
  return [{ cover, title, titleEn, date, tags, link }];
});

export type HomeArticle = (typeof homeArticles)[number];

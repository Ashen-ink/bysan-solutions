import news from "@/lib/data/news.json";

export const homeArticles = news.articles.flatMap(({ cover, title, date, tags, link }) =>
  cover ? [{ cover, title, date, tags, link }] : []
);

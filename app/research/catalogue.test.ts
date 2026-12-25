import assert from "node:assert/strict";
import { statSync } from "node:fs";
import { test } from "node:test";
import { homeArticles } from "@/lib/home-research";
import { topicNames } from "@/lib/research-topics";
import { authorNames, projects } from "./search-terms";
import { allArticles, articles, findArticles, videoCount, videoGroups, years } from "./catalogue";

test("every article has a unique link and a local cover", () => {
  assert.equal(new Set(articles.map(item => item.link)).size, articles.length);
  for (const article of articles) {
    assert.equal(new URL(article.link).origin, "https://mp.weixin.qq.com");
    assert.ok(statSync("public" + article.cover).isFile(), article.title);
  }
});

test("the year filter reaches the entire archive in publication order", () => {
  const collected = years.flatMap(year => findArticles({ ...allArticles, year }));
  assert.deepEqual(collected, articles);
});

test("article filters combine topics, dates, projects, authors and normalized search terms", () => {
  const museum = articles.find(article => article.project === "上博东馆");
  assert.ok(museum);
  for (const topic of ["项目复盘", "趋势洞察"]) {
    assert.deepEqual(findArticles({ topic, year: "2024", query: "上博东馆 博物馆" }), [museum]);
  }
  assert.deepEqual(findArticles({ year: "2025", topic: "", query: "上博东馆" }), []);
  assert.equal(findArticles({ ...allArticles, query: "徐霆威，ｃＢＤ  陆里" })[0]?.project, "LU1885陆里");
  assert.deepEqual(findArticles({ ...allArticles, query: "Museum East" }), [museum]);
  assert.equal(findArticles({ ...allArticles, query: "Tingwei Xu CBD LU1885" })[0]?.project, "LU1885陆里");
  assert.deepEqual(findArticles({ ...allArticles, query: "  " }), articles);
});

test("the video index has a distinct source link and a local poster for every item", () => {
  const videos = videoGroups.flatMap(group => group.videos);
  assert.equal(new Set(videos.map(video => video.link)).size, videoCount);
  for (const video of videos) {
    assert.equal(new URL(video.link).origin, "https://www.xiaohongshu.com");
    assert.ok(statSync("public" + video.cover).isFile(), video.title);
  }
});

test("research titles, topics and search terms are available in English", () => {
  function check(label: string) {
    assert.ok(label?.trim());
    assert.doesNotMatch(label, /\p{Script=Han}/u);
  }
  for (const article of [...articles, ...homeArticles]) {
    check(article.titleEn);
    for (const tag of article.tags) check(topicNames[tag]);
  }
  for (const { author, project } of articles) {
    check(authorNames(author));
    if (project) check(projects[project] ?? project);
  }
  for (const group of videoGroups) {
    check(group.en);
    for (const video of group.videos) {
      check(video.titleEn);
      check(video.labelEn);
    }
  }
});

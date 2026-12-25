import assert from "node:assert/strict";
import { test } from "node:test";
import { allProjects, matchingIndices, projectCities } from "./project-filters";

const projects = [
  { cn: "产品研究", en: "Research", city: "多地", service: "策划" },
  { cn: "彼屯Between", en: "Between", city: "上海", service: "运营" },
  { cn: "美团无人机", en: "Meituan Drone", city: "深圳", service: "策划+设计" },
  { cn: "LU1885陆里", en: "Luli", city: "上海", service: "设计" },
  { cn: "阿里银泰", en: "Intime", city: "多地", service: "策划" },
];

test("service filters include combined projects and preserve original canvas indices", () => {
  assert.deepEqual(matchingIndices(projects, allProjects), [0, 1, 2, 3, 4]);
  assert.deepEqual(matchingIndices(projects, { service: "策划", city: "" }), [0, 2, 4]);
  assert.deepEqual(matchingIndices(projects, { service: "设计", city: "" }), [2, 3]);
  assert.deepEqual(matchingIndices(projects, { service: "运营", city: "" }), [1]);
  assert.deepEqual(matchingIndices(projects, { service: "运营", city: "深圳" }), []);
});

test("city and service can be applied and cleared independently", () => {
  assert.deepEqual(matchingIndices(projects, { service: "设计", city: "上海" }), [3]);
  assert.deepEqual(matchingIndices(projects, { service: null, city: "上海" }), [1, 3]);
  assert.deepEqual(matchingIndices(projects, { service: "策划", city: "上海" }), []);
  assert.deepEqual(matchingIndices(projects, { service: "策划", city: "多地" }), [0, 4]);
});

test("city choices are unique, with the most frequent first and multi-city work last", () => {
  assert.deepEqual(projectCities(projects), ["上海", "深圳", "多地"]);
});

test("search matches names, cities and services without applying hidden shortcuts", () => {
  const shortcuts = { service: "运营", city: "上海" } as const;
  const search = (query: string) => matchingIndices(projects, { ...shortcuts, query });
  assert.deepEqual(search("   "), [0, 1, 2, 3, 4]);
  assert.deepEqual(search(" ｌｕ1885 陆里 "), [3]);
  assert.deepEqual(search("深圳 design"), [2]);
  assert.deepEqual(search("Shenzhen planning drone"), [2]);
  assert.deepEqual(search("SHANGHAI Operations"), [1]);
  assert.deepEqual(search("MEITUAN 策划"), [2]);
  assert.deepEqual(search("彼屯 上海"), [1]);
  assert.deepEqual(search("多地 设计"), []);
  assert.deepEqual(matchingIndices(projects, shortcuts), [1]);
});

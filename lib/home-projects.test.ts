import assert from "node:assert/strict";
import { test } from "node:test";
import projects from "./data/projects.json";
import { homeProjectHref, homeProjectSlugs, homeReturnHref } from "./home-projects";

test("homepage cases open distinct published projects and return to their own headings", () => {
  const published = new Set(projects.map(project => project.slug));
  const seen = new Set<string>();
  for (const section of Object.keys(homeProjectSlugs) as (keyof typeof homeProjectSlugs)[]) {
    const url = new URL(homeProjectHref(section), "https://example.org");
    const slug = url.pathname.slice("/projects/".length);
    assert.ok(published.has(slug), slug);
    assert.ok(!seen.has(slug), slug);
    seen.add(slug);
    assert.equal(url.searchParams.get("from"), "home");
    assert.equal(homeReturnHref(url.searchParams.get("section")), `/#${section}-title`);
  }
});

test("ribbon links and unknown sections fall back to the homepage", () => {
  assert.equal(homeReturnHref(null), "/");
  assert.equal(homeReturnHref("unknown"), "/");
  assert.equal(homeReturnHref("constructor"), "/");
});

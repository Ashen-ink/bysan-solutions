import assert from "node:assert/strict";
import { test } from "node:test";
import covers from "./data/project-covers.json";
import projects from "./data/projects.json";
import { homePartners } from "./home-partners";
import { getPortfolio } from "./portfolio";
import { readProjectFile } from "./project-file";
import { englishCoverName, englishLabel, englishName } from "./project-language";
import { projectStory } from "./project-story";

const chinese = /\p{Script=Han}/u;

test("every project has English copy for its introduction, facts, chapters and photos", async () => {
  for (const project of projects) {
    const { title, subtitle, intro, facts, story, english } = readProjectFile(project.folder);
    const chapters = await projectStory(project.folder, story);
    assert.equal(english[title], englishName(project), project.slug);

    // Walk the same parsed blocks the page renders. Asset names and links
    // intentionally keep their original paths in both languages.
    function check(value: unknown) {
      if (typeof value === "string" && chinese.test(value)) {
        const label = `${project.folder} — ${value.slice(0, 60)}`;
        assert.ok(english[value]?.trim(), label);
        assert.doesNotMatch(english[value], chinese, label);
      } else if (value && typeof value === "object") {
        for (const [key, child] of Object.entries(value)) {
          if (key !== "src" && key !== "href") check(child);
        }
      }
    }
    check([title, subtitle, intro, facts, chapters]);
  }
});

test("project labels cover both the archive and the homepage galleries", () => {
  for (const project of getPortfolio()) {
    const labels = [project.city, project.client, project.series?.name, ...project.topics];
    for (const label of labels) {
      if (label) assert.doesNotMatch(englishLabel(label), chinese, project.slug);
    }
    assert.doesNotMatch(project.en, chinese);
    assert.doesNotMatch(project.descriptionEn, chinese);
    if (project.description) assert.ok(project.descriptionEn.trim());
  }
  for (const partner of homePartners) {
    assert.doesNotMatch(partner.en, chinese);
    for (const work of partner.works) assert.doesNotMatch(work.en, chinese);
  }
  const captions = covers.map(englishCoverName);
  assert.equal(new Set(captions).size, covers.length, "Disambiguate projects with the same name by city");
  for (const caption of captions) assert.doesNotMatch(caption, chinese);
});

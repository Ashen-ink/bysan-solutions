import assert from "node:assert/strict";
import { existsSync } from "node:fs";
import { test } from "node:test";
import projects from "./data/projects.json";
import { homePartners } from "./home-partners";

test("partner folders link to published projects and local artwork without duplicates", () => {
  const published = new Set(projects.map(project => project.slug));
  for (const { logo, works } of homePartners) {
    assert.ok(existsSync(`public/images/partner-logos/${logo}.svg`), logo);
    assert.equal(new Set(works.map(work => work.slug)).size, works.length, logo);
    for (const { slug, image, cn, en } of works) {
      assert.ok(published.has(slug), slug);
      assert.ok(existsSync("public" + image), image);
      assert.ok(cn && en, slug);
    }
  }
});

test("Shui On Land includes its commissions and the Hong Shou Fang installation", () => {
  const { works } = homePartners.find(partner => partner.logo === "shui-on-land")!;
  const commissions = projects.filter(project => project.client === "瑞安房地产");
  assert.deepEqual(works.slice(0, -1).map(work => work.slug), commissions.map(project => project.slug));
  assert.equal(works.at(-1)?.slug, "beitun-market-props-system-shanghai");
  assert.match(works.at(-1)!.image, /鸿寿坊/);
});

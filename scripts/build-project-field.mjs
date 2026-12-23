// The existing sheets are read-only. Their slot order and file fingerprints
// are fixed in field-previews.json. New images can be drawn from the original.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { readPhoto, readProjectFile } from "../lib/project-file.ts";

const projects = JSON.parse(readFileSync("lib/data/projects.json", "utf8"));
const previews = JSON.parse(readFileSync("scripts/field-previews.json", "utf8"));

function lookup(entries) {
  const byHash = new Map(entries.map(([hash, color], slot) => [hash, { slot, color }]));
  return src => {
    const bytes = readFileSync("public" + src);
    const hash = createHash("sha256").update(bytes).digest("hex");
    return { src, ...byHash.get(hash) };
  };
}

const findCover = lookup(previews.covers);
const findPhoto = lookup(previews.details);
const cells = {};
const covers = [];
const details = [];

for (const { slug, folder } of projects) {
  const { cover, story } = readProjectFile(folder);
  const files = story.filter(block => !block.startsWith("<!-- 标志 -->"))
    .flatMap(block => block.split("\n"))
    .filter(line => line.startsWith("!["))
    .map(line => readPhoto(folder, line).src);
  const photos = [...new Set(files)].map(findPhoto);
  // Prefer the studio's existing preview slots for distant images. Fill
  // any remaining space with direct references to the supplied files.
  const sample = photos.filter(photo => photo.slot !== undefined);
  if (sample.length < 16) sample.push(...photos.filter(photo => photo.slot === undefined));
  const count = Math.min(16, sample.length);
  const hero = findCover(cover);
  cells[slug] = { cover: covers.length, start: details.length, count };
  covers.push(hero);
  for (const photo of sample.slice(0, count)) {
    details.push({ ...photo, color: photo.color ?? hero.color });
  }
}

const manifest = {
  projects: cells,
  heroColors: covers.map(image => image.color ?? "bdbdbd"),
  detailColors: details.map(image => image.color ?? "bdbdbd"),
  heroSlots: covers.map(image => image.slot ?? -1),
  detailSlots: details.map(image => image.slot ?? -1),
  detailSources: details.map(image => image.src),
};
writeFileSync("lib/data/project-field.json", JSON.stringify(manifest, null, 2) + "\n");
console.log(`Indexed ${covers.length} covers and ${details.length} gallery images without modifying any images.`);

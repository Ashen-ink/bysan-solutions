// Optional asset preparation. Run with Node from the project root when the local
// Workbuddy export changes. The site serves the generated sheets directly.
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { basename, join } from "node:path";
import sharp from "sharp";

const read = name => JSON.parse(readFileSync(`lib/data/${name}.json`, "utf8"));
const covers = read("project-covers");
const links = read("project-links");
const input = "docs/source/pages";
const output = "public/images/project-field";
if (!existsSync(input)) throw new Error(`Local case archive missing at ${input}`);
mkdirSync(output, { recursive: true });

function gallery({ slug, cn }) {
  const id = links[slug]?.split("/").pop();
  if (!id) return [];
  const dir = join(input, id, "project-images");
  if (!existsSync(dir)) return [];
  let files = readdirSync(dir, { recursive: true }).filter(file =>
    /\.(jpe?g|png|webp)$/i.test(file) && !/logo-|related-|rel-|map-static|^.*\/hero[-.]/i.test(file)
  );
  // Some published pages contain several cases. Keep the images with their owner.
  if (slug === "nanhai-yiku-shenzhen" || slug === "minghua-wheel-shenzhen") {
    files = files.filter(file => file.startsWith(cn + "/"));
  }
  if (slug === "xiaotian-lab-shanghai") files = files.filter(file => /\/ov-lab-/.test(file));
  if (slug === "beitun-between-shanghai") files = files.filter(file => /\/(p[1-5]|sp-c)-/.test(file));
  const parts = {
    "shisanwan-lane-hangzhou": [1, 2],
    "xujiahui-business-district-shanghai": [3, 4, 5],
    "meilongzhen-plaza-shanghai": [6, 7, 8],
  };
  if (parts[slug]) files = files.filter(file => parts[slug].includes(parseInt(basename(file), 10)));
  return files.sort((a, b) => a.localeCompare(b, "zh-CN", { numeric: true })).map(file => join(dir, file));
}

const projectCells = {};
const details = [];
const heroes = [];
for (const cover of covers) {
  const files = gallery(cover);
  const count = Math.min(16, files.length);
  projectCells[cover.slug] = { cover: heroes.length, start: details.length, count };
  heroes.push("public" + cover.image);
  for (let i = 0; i < count; i++) details.push(files[Math.floor((i + 0.5) * files.length / count)]);
}
if (details.length < 300) throw new Error("Incomplete case archive");

async function sheet(paths, name, size, columns, quality, sampleColors = true) {
  const h = size * 3 / 4;
  const rows = Math.ceil(paths.length / columns);
  const layers = [];
  const colors = [];
  for (const [i, file] of paths.entries()) {
    const input = await sharp(file).rotate().resize(size, h, { fit: "cover" })
      .flatten({ background: "#efe9de" }).removeAlpha().toColourspace("srgb").raw().toBuffer();
    const raw = { width: size, height: h, channels: 3 };
    if (sampleColors) {
      const avg = await sharp(input, { raw }).resize(1, 1).raw().toBuffer();
      colors.push(avg.toString("hex"));
    }
    layers.push({ input, raw, left: i % columns * size, top: Math.floor(i / columns) * h });
  }
  const raw = { width: size * columns, height: h * rows, channels: 3 };
  const pixels = await sharp({ create: { ...raw, background: "#efe9de" } })
    .composite(layers).removeAlpha().raw().toBuffer();
  if (pixels.length !== raw.width * raw.height * raw.channels) throw new Error("Unexpected atlas pixel format");
  await sharp(pixels, { raw }).webp({ quality }).toFile(join(output, name + ".webp"));
  return colors;
}

const heroColors = await sheet(heroes, "covers", 240, 6, 85);
const detailColors = await sheet(details, "details", 64, 21, 78);
mkdirSync(join(output, "zoom"), { recursive: true });
for (const [slug, { start, count }] of Object.entries(projectCells)) {
  if (count) await sheet(details.slice(start, start + count), "zoom/" + slug, 384, 4, 78, false);
}
const manifest = { projects: projectCells, heroColors, detailColors };
writeFileSync("lib/data/project-field.json", JSON.stringify(manifest, null, 2) + "\n");
console.log(`Generated ${heroes.length} covers and ${details.length} gallery thumbnails.`);

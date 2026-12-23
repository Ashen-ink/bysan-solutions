// Rebuild the human-readable inventory from the actual site documents.
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createHash } from "node:crypto";
import { basename, dirname } from "node:path";
import sharp from "sharp";
import { readProjectFile } from "../lib/project-file.ts";
import { projectStory } from "../lib/project-story.ts";

const projects = JSON.parse(readFileSync("lib/data/projects.json", "utf8"));
const links = JSON.parse(readFileSync("lib/data/project-links.json", "utf8"));
const folders = new Map(projects.map(p => [p.folder, p]));
const imageFiles = new Map();
const references = new Map();
const dimensions = new Map();
const covers = new Set();
const openings = new Set();
const rows = [];
const pending = [];
const attachments = [];
const shared = [];
const same = [];
const unused = [];
let total = 0;
let comparisons = 0;
let assignments = 0;

const dir = folder => "public/projects/" + folder;
const entry = folder => "[" + folder + "](" + dir(folder) + "/项目.md)";
const anchor = (path, label) => "[" + label + "](public" + path + ")";

// Read pixels in memory for comparison. No image is written or re-encoded.
async function similarPhotos() {
  const pictures = [...dimensions];
  const previews = [];
  const pairs = [];
  for (let i = 0; i < pictures.length; i += 4) {
    const batch = await Promise.all(pictures.slice(i, i + 4).map(async ([src, size]) => {
      const pixels = await sharp("public" + src).rotate().resize(32, 32, { fit: "fill" })
        .flatten({ background: "white" }).toColourspace("srgb").raw().toBuffer();
      return { src, ratio: size.width / size.height, pixels };
    }));
    for (const image of batch) {
      for (const prev of previews) {
        if (Math.abs(image.ratio / prev.ratio - 1) > 0.01) continue;
        if (alike(image.pixels, prev.pixels)) pairs.push([prev.src, image.src]);
      }
      previews.push(image);
    }
  }
  return pairs;
}

function alike(a, b) {
  let distance = 0;
  for (let i = 0; i < a.length; i++) {
    const delta = Math.abs(a[i] - b[i]);
    distance += delta;
    if (delta > 32 || distance > a.length * 2) return false;
  }
  return true;
}

function record(src, folder) {
  const users = references.get(src) ?? new Set();
  users.add(folder);
  references.set(src, users);
}

for (const [folder, project] of folders) {
  const { slug } = project;
  const { cover, hero, intro, story } = readProjectFile(folder);
  if (!existsSync("public" + cover)) throw new Error("Missing cover " + cover);
  if (!existsSync("public" + hero.src)) throw new Error("Missing opening image " + hero.src);
  covers.add(cover);
  openings.add(hero.src);
  const chapters = await projectStory(folder, story);
  const pictures = new Set();
  record(cover, folder);
  record(hero.src, folder);
  for (const { blocks } of chapters) {
    for (const block of blocks) {
      if (block.kind === "attachment") {
        if (!existsSync("public" + block.href)) throw new Error("Missing file " + block.href);
        attachments.push("- " + entry(folder) + "　" + anchor(block.href, basename(block.href)));
      }
      if (block.kind === "compare") comparisons++;
      const images = block.kind === "compare" ? [block.before, block.after]
        : block.kind === "article" ? [block.thumbnail] : block.images ?? [];
      for (const photo of images) {
        assignments++;
        record(photo.src, folder);
        pictures.add(photo.src);
        dimensions.set(photo.src, { width: photo.width, height: photo.height });
      }
    }
  }
  const files = readdirSync(dir(folder), { recursive: true })
    .filter(file => /\.(webp|jpe?g|png|avif)$/i.test(file));
  for (const file of files) {
    const src = "/projects/" + folder + "/" + file;
    const key = createHash("sha256").update(readFileSync("public" + src)).digest("hex");
    if (imageFiles.has(key)) same.push([imageFiles.get(key), src]);
    else imageFiles.set(key, src);
    total++;
  }
  const variants = files.filter(file => file.startsWith("其他版本/")).length;
  const source = links[slug] ? "[原文](" + links[slug] + ")" : "无独立原文";
  const attention = [];
  if (!intro.length) attention.push("原目录未提供项目正文");
  if (intro.some(text => text.includes("正在整理"))) attention.push("原文标注资料正在整理");
  if (!pictures.size) attention.push("仅有封面");
  if (!pictures.size && slug === "shoukai-long-street-beijing") attention.push("原图链接失效，现存图集属于宋庄，未采用");
  if (attention.length) pending.push("- " + entry(folder) + "　" + attention.join("，"));
  const directory = (count, name) => count && existsSync(dir(folder) + "/" + name)
    ? "[" + count + "](" + dir(folder) + "/" + name + "/)" : count;
  const preview = "[打开](http://localhost:3000/projects/" + slug + ")";
  const opening = anchor(hero.src, hero.src === cover ? "集合封面" : pictures.has(hero.src) ? "正文配图" : "其他版本");
  const distinct = new Set([cover, hero.src, ...pictures]).size;
  rows.push({
    count: pictures.size, distinct,
    cells: [entry(folder), preview, opening, directory(pictures.size, "配图"), anchor(cover, "1"), distinct,
      directory(variants, "其他版本"), files.length, source],
  });
}

for (const [src, users] of references) {
  const owner = src.split("/")[2];
  if (users.size > 1) shared.push("- " + anchor(src, owner + " / " + basename(src)) + "　" + [...users].map(entry).join("、"));
}
for (const src of imageFiles.values()) {
  if (dirname(src).endsWith("/配图") && !references.has(src)) unused.push(src);
}
rows.sort((a, b) => b.count - a.count || b.distinct - a.distinct);
const photos = dimensions.size;
const sharedCoverCount = [...covers].filter(src => dimensions.has(src)).length;
const extraOpenings = [...openings].filter(src => !covers.has(src) && !dimensions.has(src)).length;
const similar = await similarPhotos();
function photoLink(src) {
  const { width, height } = dimensions.get(src);
  return anchor(src, src.slice("/projects/".length).replace("/配图/", " / ") + "　" + width + " × " + height);
}
const index = [
  "# 彼山项目素材",
  projects.length + " 个项目，" + photos + " 张独立配图，" + covers.size + " 张集合封面，其中 " + sharedCoverCount + " 张封面也用于正文。另有 " + extraOpenings + " 张首屏取自其他版本。作品集合和详情页共引用 " + references.size + " 张不同的图片，含 " + comparisons + " 组前后对照。",
  "## 项目首页与图片数量",
  "本地网站运行时，点击「打开」进入项目首页，点击「首屏原图」一栏查看图片。按正文配图从多到少排列。引用总数合并正文、集合封面和首屏，同一项目中相同的文件只计一次。文件夹图片数按实际存放位置统计，含其他版本，不含引用自其他目录的图片。",
  ["| 项目与文案 | 项目首页 | 首屏原图 | 正文配图 | 集合封面 | 引用总数 | 其他版本 | 文件夹图片数 | 来源 |",
    "| --- | --- | --- | ---: | ---: | ---: | ---: | ---: | --- |",
    ...rows.map(row => "| " + row.cells.join(" | ") + " |")].join("\n"),
  "## 编辑方法",
  "点击项目名打开 `项目.md`，点击配图或其他版本的数字打开所在目录。主标题、副标题、封面、项目资料和介绍放在分隔线之前。首段同时出现在作品集合的底部卡片里。",
  "底部卡片与项目首页默认使用 `![封面](封面.jpg)`。要单独选图，在封面下空一行写 `![首屏](其他版本/原站封面.jpg \"50% 46% 深色标志\")`。引号内的两个百分比分别控制水平和垂直取景，默认居中。浅色区域可加 `深色标题` 或 `深色标志`。没有单独选图时，这些设置写在封面行即可。",
  "分隔线之后用 `##` 标记章节、`###` 标记小标题、`>` 标记图注。图片写作 `![图片描述](配图/001.jpg)`，连写的多张图片会排成一组。需要前后对照时，在两张图的前一行加 `<!-- 对照 -->`。",
  "替换原图时保留文件名即可。新增图片放进本项目的 \`配图\` 目录。文件夹内的 \`其他版本\` 存放首页、缩略图或画册等用途的素材。跨项目共用图片通过相对路径引用，替换前可在下方查阅引用范围。",
  "修改封面或配图后，用 `bun run projects:sync` 更新索引。脚本只读取原图，不压缩、转码或覆盖图片。文案请直接在各自的项目文件里编辑。",
  "用空行分隔段落、图片组和链接。相关文章写作 `[![文章题目](配图/文章封面.jpg)](https://...)`，可在紧接的下一行用 `> ` 添加摘要。PDF 与 `项目.md` 并排存放，用 `[下载资料](文件名.pdf)` 引用。这里只存放可公开的资料。",
  "## 资料缺口",
  pending.join("\n") || "无",
  "## 项目附件",
  attachments.join("\n") || "无",
  "## 跨项目共用图片",
  shared.join("\n") || "无",
  "## 画面相近的配图",
  "按宽高比和缩小后的像素对比，发现 " + similar.length + " 对相近的配图。它们可能有裁切、尺寸或细节差异，均保留。这里只比较正文配图，封面和其他版本不参与。",
  similar.map(pair => "- " + pair.map(photoLink).join("　与　")).join("\n"),
  "## 文件清单",
  "共 " + total + " 个图片文件，含封面、正文配图和其他版本。正文引用图片 " + assignments + " 次。",
  "按文件内容比对，相同文件有 " + same.length + " 组。未被正文引用的配图有 " + unused.length + " 张。",
  ...same.map(pair => pair.map(src => anchor(src, src.slice(10))).join("、")),
  ...unused.map(src => anchor(src, src.slice(10))),
];
writeFileSync("项目素材索引.md", index.join("\n\n") + "\n");
console.log(index[1], index.at(-1));

import { join } from "node:path";
import sharp from "sharp";
import { readPhoto } from "./project-file";

export type ProjectPhoto = {
  src: string;
  width: number;
  height: number;
  alt: string;
  caption: string;
};

type Block =
  | { kind: "text" | "subhead" | "note"; text: string }
  | { kind: "link"; label: string; href: string }
  | { kind: "article"; thumbnail: ProjectPhoto; href: string; summary?: string }
  | { kind: "attachment"; label: string; href: string }
  | { kind: "list"; rows: string[][] }
  | { kind: "images" | "logos"; images: ProjectPhoto[] }
  | { kind: "compare"; before: ProjectPhoto; after: ProjectPhoto };

export type Chapter = { title: string; blocks: Block[] };

async function photo(folder: string, line: string): Promise<ProjectPhoto> {
  const image = readPhoto(folder, line);
  const { width, height } = await sharp(join(process.cwd(), "public", image.src)).metadata();
  return { ...image, width, height };
}

async function parseBlock(folder: string, chunk: string): Promise<Block> {
  if (chunk.startsWith("### ")) return { kind: "subhead", text: chunk.slice(4) };
  if (chunk.startsWith("> ")) return { kind: "note", text: chunk.slice(2) };
  if (chunk.startsWith("- ")) {
    return { kind: "list", rows: chunk.split("\n").map(row => row.slice(2).split("　|　")) };
  }

  const article = chunk.match(/^\[(!\[.+\]\(.+\))\]\((https:\/\/.+)\)(?:\n> (.+))?$/);
  if (article) {
    return { kind: "article", thumbnail: await photo(folder, article[1]), href: article[2], summary: article[3] };
  }
  const link = chunk.match(/^\[(.+)\]\((https:\/\/.+|\/projects\/[^)]+)\)$/);
  if (link) return { kind: "link", label: link[1], href: link[2] };
  const attachment = chunk.match(/^\[(.+)\]\(([^/\\()]+\.pdf)\)$/i);
  if (attachment) {
    return { kind: "attachment", label: attachment[1], href: "/projects/" + folder + "/" + attachment[2] };
  }

  if (chunk.startsWith("![") || chunk.startsWith("<!--")) {
    const lines = chunk.split("\n");
    const mode = lines[0].startsWith("<!--") ? lines.shift() : "";
    const images = await Promise.all(lines.map(line => photo(folder, line.trim())));
    if (mode === "<!-- 对照 -->" && images.length === 2) {
      return { kind: "compare", before: images[0], after: images[1] };
    }
    return { kind: mode === "<!-- 标志 -->" ? "logos" : "images", images };
  }
  return { kind: "text", text: chunk };
}

export async function projectStory(folder: string, story: string[]): Promise<Chapter[]> {
  const chapters: { title: string; parts: string[] }[] = [];
  for (const chunk of story) {
    if (chunk.startsWith("## ")) chapters.push({ title: chunk.slice(3), parts: [] });
    else {
      if (!chapters.length) chapters.push({ title: "", parts: [] });
      chapters[chapters.length - 1].parts.push(chunk);
    }
  }
  return Promise.all(chapters.map(async ({ title, parts }) => ({
    title,
    blocks: await Promise.all(parts.map(part => parseBlock(folder, part))),
  })));
}


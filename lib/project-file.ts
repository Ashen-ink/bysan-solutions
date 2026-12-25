import { readFileSync } from "node:fs";
import { join, posix } from "node:path";

export function projectAsset(folder: string, file: string) {
  const url = posix.join("/projects", folder, file);
  if (!url.startsWith("/projects/") || !/\.(?:webp|png|jpe?g|avif)$/i.test(url)) {
    throw new Error("Invalid project image in " + folder + ": " + file);
  }
  return url;
}

export function readPhoto(folder: string, line: string) {
  const match = line.match(/^!\[(.*)\]\(([^"]+?)(?:\s+"(.*)")?\)$/);
  if (!match) throw new Error("Invalid image in " + folder + ": " + line);
  const [, alt, file, caption = ""] = match;
  return {
    src: projectAsset(folder, file),
    alt: alt.replaceAll("&#93;", "]"),
    caption: caption.replaceAll("&quot;", '"'),
  };
}

// The opening part of 项目.md is shared by the archive card and the case study.
// Only the detail route needs to read image dimensions and render the chapters.
export function readProjectFile(folder: string) {
  const file = join(process.cwd(), "public/projects", folder, "项目.md");
  const english: Record<string, string> = JSON.parse(
    readFileSync(join(process.cwd(), "public/projects", folder, "project.en.json"), "utf8")
  );
  const source = readFileSync(file, "utf8").replace(/\r\n?/g, "\n");
  const [header, ...story] = source.split(/^---[ \t]*$/m);
  const chunks = header.trim().split(/\n[ \t]*\n+/);
  const title = chunks.shift()?.replace(/^#\s+/, "") ?? "";
  const subtitle = chunks[0]?.startsWith("*") ? chunks.shift()!.slice(1, -1) : "";
  if (!chunks[0]?.startsWith("![封面](")) throw new Error("Missing cover in " + file);
  const cover = readPhoto(folder, chunks.shift()!);
  // A project may have a portrait index image and a separate panoramic opening.
  const opening = chunks[0]?.startsWith("![首屏](") ? readPhoto(folder, chunks.shift()!) : cover;
  const framing = opening.caption.match(/^(100|\d{1,2})% (100|\d{1,2})%(?: |$)/);
  const hero = {
    src: opening.src,
    position: framing ? `${framing[1]}% ${framing[2]}%` : "50% 50%",
    darkTitle: opening.caption.includes("深色标题"),
    darkLogo: opening.caption.includes("深色标志"),
  };
  const facts = chunks[0]?.startsWith("- ") ? chunks.shift()!.split("\n").map(line => {
    const sep = line.indexOf("：");
    return [line.slice(2, sep), line.slice(sep + 1)];
  }) : [];
  return {
    title, subtitle, cover: cover.src, hero, facts, english,
    intro: chunks, story: story.join("\n").trim().split(/\n[ \t]*\n+/).filter(Boolean),
  };
}

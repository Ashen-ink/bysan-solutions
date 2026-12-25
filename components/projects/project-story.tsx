"use client";

import { ArrowRightIcon, ArrowTopRightIcon, DownloadIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import SiteLink from "@/components/site-link";
import { useSiteLanguage } from "@/components/site-language";
import type { Chapter, ProjectPhoto } from "@/lib/project-story";
import { ProjectComparison, ProjectPhotos } from "./project-photos";
import "./project-story.css";

type Translate = (source: string) => string;

const ratio = (photo: ProjectPhoto) => photo.width / photo.height;

// Keep each authored group together, and give panoramas and diagrams room.
function rows(images: ProjectPhoto[]) {
  const result: ProjectPhoto[][] = [];
  let row: ProjectPhoto[] = [];
  const flush = () => {
    if (row.length) result.push(row);
    row = [];
  };
  for (const image of images) {
    const width = ratio(image);
    if (width >= 2 || row.length === 3 || row.reduce((n, photo) => n + ratio(photo), width) > 3.9) flush();
    row.push(image);
    if (width >= 2) flush();
  }
  flush();
  return result;
}

function Spread({ images, title, t }: { images: ProjectPhoto[]; title: string; t: Translate }) {
  const zh = useSiteLanguage().language === "zh";
  return (
    <div className="case-spread">
      {rows(images).map((row, i) => (
        <div
          className="case-row" key={i}
          data-portrait-pair={(row.length === 2 && row.every(image => ratio(image) < 1)) || undefined}
        >
          {row.map((image, j) => {
            const label = t(image.caption || image.alt || title);
            return (
              <figure key={j} style={{ flexGrow: ratio(image) }}>
                <a href={image.src} data-photo={label} aria-label={(zh ? "查看大图　" : "Enlarge image — ") + label}>
                  <Image
                    src={image.src} width={image.width} height={image.height}
                    alt={t(image.alt) || label} unoptimized
                  />
                </a>
                {image.caption && <figcaption>{t(image.caption)}</figcaption>}
              </figure>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function StoryBlock({ block, title, t }: { block: Chapter["blocks"][number]; title: string; t: Translate }) {
  switch (block.kind) {
    case "text": return <p className="case-paragraph">{t(block.text)}</p>;
    case "subhead": return <h3>{t(block.text)}</h3>;
    case "note": return <p className="case-note">{t(block.text)}</p>;
    case "images": return <Spread images={block.images} title={title} t={t} />;
    case "logos": return (
      <div className="case-logos">
        {block.images.map(image =>
          <Image key={image.src} src={image.src} width={image.width} height={image.height} alt={t(image.alt)} unoptimized />
        )}
      </div>
    );
    case "compare": return <ProjectComparison before={{ ...block.before, alt: t(block.before.alt) }} after={{ ...block.after, alt: t(block.after.alt) }} />;
    case "list": return (
      <ul className="case-items">
        {block.rows.map((row, i) => (
          <li key={i}>{row.map((item, j) => <span key={j}>{t(item)}</span>)}</li>
        ))}
      </ul>
    );
    case "article": {
      const { thumbnail, href, summary } = block;
      return (
        <a href={href} className="case-article" target="_blank" rel="noopener noreferrer">
          <Image src={thumbnail.src} width={thumbnail.width} height={thumbnail.height} alt="" unoptimized />
          <span>
            {thumbnail.caption && <small>{t(thumbnail.caption)}</small>}
            <span>{t(thumbnail.alt)}</span>
            {summary && <small>{t(summary)}</small>}
          </span>
          <ArrowTopRightIcon aria-hidden />
        </a>
      );
    }
    case "attachment": return (
      <a href={block.href} className="case-reference" download>
        {t(block.label)}<DownloadIcon aria-hidden />
      </a>
    );
    case "link": return block.href.startsWith("/") ? (
      <SiteLink href={block.href} className="case-reference" prefetch={false}>
        {t(block.label)}<ArrowRightIcon aria-hidden />
      </SiteLink>
    ) : (
      <a href={block.href} className="case-reference" target="_blank" rel="noopener noreferrer">
        {t(block.label)}<ArrowTopRightIcon aria-hidden />
      </a>
    );
  }
}

type StoryProps = { chapters: Chapter[]; title: string; english: Record<string, string> };

export default function ProjectStory({ chapters, title, english }: StoryProps) {
  const zh = useSiteLanguage().language === "zh";
  const t = (text: string) => zh ? text : english[text] ?? text;
  return (
    <ProjectPhotos>
      {chapters.map((chapter, i) => (
        <section key={i} className="case-section">
          {chapter.title && <h2>{t(chapter.title)}</h2>}
          <div className="case-content">
            {chapter.blocks.map((block, j) => (
              <StoryBlock key={j} block={block} title={chapter.title || title} t={t} />
            ))}
          </div>
        </section>
      ))}
    </ProjectPhotos>
  );
}

import { ArrowRightIcon, ArrowTopRightIcon, DownloadIcon } from "@radix-ui/react-icons";
import Image from "next/image";
import Link from "next/link";
import { projectStory, type Chapter, type ProjectPhoto } from "@/lib/project-story";
import { ProjectComparison, ProjectPhotos } from "./project-photos";
import "./project-story.css";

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

function Spread({ images, title }: { images: ProjectPhoto[]; title: string }) {
  return (
    <div className="case-spread">
      {rows(images).map((row, i) => (
        <div
          className="case-row" key={i}
          data-portrait-pair={(row.length === 2 && row.every(image => ratio(image) < 1)) || undefined}
        >
          {row.map((image, j) => {
            const label = image.caption || image.alt || title;
            return (
              <figure key={j} style={{ flexGrow: ratio(image) }}>
                <a href={image.src} data-photo={label} aria-label={"查看大图　" + label}>
                  <Image
                    src={image.src} width={image.width} height={image.height}
                    alt={image.alt || label} unoptimized
                  />
                </a>
                {image.caption && <figcaption>{image.caption}</figcaption>}
              </figure>
            );
          })}
        </div>
      ))}
    </div>
  );
}

function StoryBlock({ block, title }: { block: Chapter["blocks"][number]; title: string }) {
  switch (block.kind) {
    case "text": return <p className="case-paragraph">{block.text}</p>;
    case "subhead": return <h3>{block.text}</h3>;
    case "note": return <p className="case-note">{block.text}</p>;
    case "images": return <Spread images={block.images} title={title} />;
    case "logos": return (
      <div className="case-logos">
        {block.images.map(image =>
          <Image key={image.src} src={image.src} width={image.width} height={image.height} alt={image.alt} unoptimized />
        )}
      </div>
    );
    case "compare": return <ProjectComparison before={block.before} after={block.after} />;
    case "list": return (
      <ul className="case-items">
        {block.rows.map((row, i) => (
          <li key={i}>{row.map((item, j) => <span key={j}>{item}</span>)}</li>
        ))}
      </ul>
    );
    case "article": {
      const { thumbnail, href, summary } = block;
      return (
        <a href={href} className="case-article" target="_blank" rel="noopener noreferrer">
          <Image src={thumbnail.src} width={thumbnail.width} height={thumbnail.height} alt="" unoptimized />
          <span>
            {thumbnail.caption && <small>{thumbnail.caption}</small>}
            <span>{thumbnail.alt}</span>
            {summary && <small>{summary}</small>}
          </span>
          <ArrowTopRightIcon aria-hidden />
        </a>
      );
    }
    case "attachment": return (
      <a href={block.href} className="case-reference" download>
        {block.label}<DownloadIcon aria-hidden />
      </a>
    );
    case "link": return block.href.startsWith("/") ? (
      <Link href={block.href} className="case-reference" prefetch={false}>
        {block.label}<ArrowRightIcon aria-hidden />
      </Link>
    ) : (
      <a href={block.href} className="case-reference" target="_blank" rel="noopener noreferrer">
        {block.label}<ArrowTopRightIcon aria-hidden />
      </a>
    );
  }
}

type StoryProps = { folder: string; story: string[]; title: string; opening: string };

export default async function ProjectStory({ folder, story, title, opening }: StoryProps) {
  const chapters = await projectStory(folder, story);
  if (!chapters.length) return null;
  // In a photo-only album the opening shot closes the sequence, uncropped.
  // Keep captions, comparisons and authored chapters in their original order.
  const first = chapters[0].blocks[0];
  const album = chapters.length === 1 && chapters[0].blocks.length === 1;
  if (album && first?.kind === "images" && first.images.every(photo => !photo.caption)) {
    const index = first.images.findIndex(photo => photo.src === opening);
    if (index >= 0 && index < first.images.length - 1) {
      const [cover] = first.images.splice(index, 1);
      first.images.push(cover);
    }
  }
  return (
    <ProjectPhotos>
      {chapters.map((chapter, i) => (
        <section key={i} className="case-section">
          {chapter.title && <h2>{chapter.title}</h2>}
          <div className="case-content">
            {chapter.blocks.map((block, j) => (
              <StoryBlock key={j} block={block} title={chapter.title || title} />
            ))}
          </div>
        </section>
      ))}
    </ProjectPhotos>
  );
}


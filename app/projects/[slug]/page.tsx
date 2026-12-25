import type { Metadata } from "next";
import HomeLink from "@/components/home-link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import HomeNavigation from "@/components/home-navigation";
import ProjectBackLink from "@/components/projects/project-back-link";
import ProjectIntro from "@/components/projects/project-intro";
import { projectStory } from "@/lib/project-story";
import ProjectStory from "@/components/projects/project-story";
import PageMetadata from "@/components/page-metadata";
import { projectMetadata } from "@/lib/page-metadata";
import projects from "@/lib/data/projects.json";
import { readProjectFile } from "@/lib/project-file";
import "./project-detail.css";

// Keep the card visible until its matching cover can join the same view transition.
export const instant = false;

type Props = { params: Promise<{ slug: string }> };
const bySlug = new Map(projects.map(project => [project.slug, project]));

export function generateStaticParams() {
  return projects.map(({ slug }) => ({ slug }));
}

async function getProject({ params }: Props) {
  const { slug } = await params;
  const project = bySlug.get(slug);
  if (!project) notFound();
  return { project, detail: readProjectFile(project.folder) };
}

export async function generateMetadata(props: Props): Promise<Metadata> {
  const { detail } = await getProject(props);
  return projectMetadata(detail).zh;
}

async function Story({ folder, detail }: { folder: string; detail: ReturnType<typeof readProjectFile> }) {
  const chapters = await projectStory(folder, detail.story);
  if (!chapters.length) return null;
  const opening = detail.hero.src;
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
  return <ProjectStory chapters={chapters} title={detail.title} english={detail.english} />;
}

export default async function ProjectPage(props: Props) {
  const { project, detail } = await getProject(props);
  const { hero, title, subtitle, intro, facts, english } = detail;

  return (
    <ViewTransition default="none" exit={{ "close-project": "project-drop", default: "none" }}>
      <main className="project-detail" data-dark-logo={hero.darkLogo}>
        <PageMetadata {...projectMetadata(detail)} />
        <header className="project-detail-header">
          <HomeLink className="project-detail-logo" />
          <div className="project-detail-actions">
            <HomeNavigation page="project" />
            <Suspense fallback={null}>
              <ProjectBackLink />
            </Suspense>
          </div>
        </header>
        <article>
          <ProjectIntro slug={project.slug} city={project.city} detail={{ title, subtitle, hero, intro, facts, english }} />
          <Suspense fallback={null}>
            <Story folder={project.folder} detail={detail} />
          </Suspense>
        </article>
      </main>
    </ViewTransition>
  );
}

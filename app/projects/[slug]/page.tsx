import { ArrowDownIcon } from "@radix-ui/react-icons";
import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { notFound } from "next/navigation";
import { Suspense, ViewTransition } from "react";
import HomeNavigation from "@/components/home-navigation";
import ProjectBackLink from "@/components/projects/project-back-link";
import ProjectCover from "@/components/projects/project-cover";
import ProjectStory from "@/components/projects/project-story";
import { brand } from "@/lib/brand";
import { site } from "@/lib/content";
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
  return {
    title: [detail.title, site.cn + " " + site.en].join(" · "),
    description: detail.intro[0] || detail.title,
  };
}

export default async function ProjectPage(props: Props) {
  const { project, detail } = await getProject(props);
  const { hero, title, subtitle } = detail;

  return (
    <ViewTransition default="none" exit={{ "close-project": "project-drop", default: "none" }}>
      <main className="project-detail" data-dark-logo={hero.darkLogo}>
        <header className="project-detail-header">
          <Link href="/" aria-label="彼山设计，返回首页" className="project-detail-logo">
            <Image src={brand.image} width={brand.width} height={brand.height} alt={brand.name} unoptimized />
          </Link>
          <div className="project-detail-actions">
            <HomeNavigation page="project" />
            <Suspense fallback={null}>
              <ProjectBackLink />
            </Suspense>
          </div>
        </header>
        <article>
          <div className="project-detail-hero" data-dark-title={hero.darkTitle}>
            <ProjectCover project={{ slug: project.slug, cn: title, hero }} />
            <div className="project-detail-caption" key={project.slug}>
              <hgroup className="project-detail-title">
                <h1 data-long={title.length > 14}>{title}</h1>
                {subtitle && <p>{subtitle}</p>}
              </hgroup>
              <a href="#project-intro" className="project-detail-down" aria-label="查看项目资料">
                <ArrowDownIcon aria-hidden />
              </a>
            </div>
          </div>
          <section className="project-detail-copy" id="project-intro" aria-label="项目资料">
            <div className="project-detail-intro">
              {detail.intro.map((paragraph, index) => <p key={index}>{paragraph}</p>)}
            </div>
            <dl>
              {detail.facts.map(([label, value]) => value && (
                <div key={label}>
                  <dt>{label}</dt>
                  <dd>{value}</dd>
                </div>
              ))}
            </dl>
          </section>
          <Suspense fallback={null}>
            <ProjectStory folder={project.folder} story={detail.story} title={title} opening={hero.src} />
          </Suspense>
        </article>
      </main>
    </ViewTransition>
  );
}

"use client";

import { ArrowDownIcon } from "@radix-ui/react-icons";
import { useSiteLanguage } from "@/components/site-language";
import type { readProjectFile } from "@/lib/project-file";
import { englishLabel } from "@/lib/project-language";
import ProjectCover from "./project-cover";

type Intro = Omit<ReturnType<typeof readProjectFile>, "story" | "cover">;

export default function ProjectIntro({ slug, city, detail }: { slug: string; city: string; detail: Intro }) {
  const zh = useSiteLanguage().language === "zh";
  const { hero, english } = detail;
  const t = (text: string) => zh ? text : english[text] ?? text;
  const title = t(detail.title);
  // Most original subtitles are English repeats of the title. Preserve authored taglines.
  const subtitle = zh ? detail.subtitle : english[detail.subtitle] ?? englishLabel(city);

  return (
    <>
      <div className="project-detail-hero" data-dark-title={hero.darkTitle}>
        <ProjectCover project={{ slug, hero }} title={title} />
        <div className="project-detail-caption" key={slug}>
          <hgroup className="project-detail-title">
            <h1 data-long={title.length > (zh ? 14 : 30)}>{title}</h1>
            {subtitle && <p>{subtitle}</p>}
          </hgroup>
          <a href="#project-intro" className="project-detail-down" aria-label={zh ? "查看项目资料" : "View project information"}>
            <ArrowDownIcon aria-hidden />
          </a>
        </div>
      </div>
      <section className="project-detail-copy" id="project-intro" aria-label={zh ? "项目资料" : "Project information"}>
        <div className="project-detail-intro">
          {detail.intro.map((paragraph, index) => <p key={index}>{t(paragraph)}</p>)}
        </div>
        <dl>
          {detail.facts.map(([label, value]) => value && (
            <div key={label}>
              <dt>{t(label)}</dt>
              <dd>{t(value)}</dd>
            </div>
          ))}
        </dl>
      </section>
    </>
  );
}

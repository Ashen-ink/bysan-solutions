import { site } from "./content";
import type { readProjectFile } from "./project-file";

const fullName = `${site.cn} ${site.en}`;

export const homeMetadata = {
  zh: {
    title: site.cn,
    description: "彼山是一家专注于城市、商业与生活方式的咨询与设计机构，以策划、设计与运营，探索城市与空间的更多可能。",
  },
  en: {
    title: site.en,
    description: "Bysan Solutions is a consulting and design studio exploring cities, commerce and everyday life through planning, design and operations.",
  },
};

export const projectsMetadata = {
  zh: {
    title: `全部项目 · ${fullName}`,
    description: "浏览彼山在策划、设计与运营领域的作品，探索不同项目与系列之间的关联。",
  },
  en: {
    title: `All Projects · ${site.en}`,
    description: "Explore Bysan’s portfolio of planning, design and operations projects by service, location or name.",
  },
};

export const researchMetadata = {
  zh: {
    title: `研究与表达 · ${fullName}`,
    description: "阅读彼山团队关于城市、商业与人的文章与访谈，按年份、主题、作者或项目查找研究。",
  },
  en: {
    title: `Research · ${site.en}`,
    description: "Read articles and interviews on cities, commerce and people. Search Bysan’s research by year, topic, author or project.",
  },
};

export const contactMetadata = {
  zh: {
    title: `联系我们 · ${fullName}`,
    description: "与彼山设计聊聊你的项目，或在微信公众号和小红书关注彼山的研究与实践。",
  },
  en: {
    title: `Contact · ${site.en}`,
    description: "Talk to Bysan Solutions about a project or follow our research and work on WeChat and Xiaohongshu.",
  },
};

export function projectMetadata({ title, intro, english }: Pick<ReturnType<typeof readProjectFile>, "title" | "intro" | "english">) {
  const name = english[title] ?? title;
  return {
    zh: { title: `${title} · ${fullName}`, description: intro[0] || title },
    en: { title: `${name} · ${site.en}`, description: english[intro[0]] || name },
  };
}

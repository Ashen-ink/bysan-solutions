import projectsData from "@/lib/data/projects.json";
import { assetUrl } from "./asset-url";

export type Project = Extract<(typeof projectsData)[number], { image: string }>;

const bySlug = new Map(projectsData.map((p) => [p.slug, p]));

const EN_FIX: Record<string, string> = {
  "minghua-wheel-shenzhen": "Minhua Ship Shenzhen",
  "huashan-river-shangan-park-wuhan": "Huashan River Park Wuhan",
  "poly-time-lane-chengdu": "Poly Times Chengdu",
  "poly-time-lane-hangzhou": "Poly Times Hangzhou",
};

export function project(slug: string): Project {
  const p = bySlug.get(slug);
  if (!p?.image) throw new Error(`Missing project cover: ${slug}`);
  return { ...p, en: EN_FIX[slug] ?? p.en, image: assetUrl(p.image) };
}

export const site = { cn: "彼山设计", en: "Bysan Solutions" };

export const contact = {
  email: "contact@bysan.com",
  lead: "无论是城市更新、商业空间还是社区营造，我们都可以从一次对话开始，帮助你找到项目的独特方向。",
  socials: [
    { label: "小红书", href: "https://www.xiaohongshu.com/user/profile/562a5cc54476084e974b7011" },
    { label: "微信公众号", href: null },
  ] as const,
};

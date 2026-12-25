import { englishLabel, englishCoverName } from "./project-language";
import covers from "./data/project-covers.json";
import projects from "./data/projects.json";

type Partner = {
  name: string;
  logo: string;
  clients?: string[];
  market?: { cn: string; en: string; photo: string };
};

// The project list also credits several installations documented together in
// the Beitun case study. Show the matching installation, not its generic cover.
const partners: Partner[] = [
  {
    name: "瑞安房地产", logo: "shui-on-land",
    market: { cn: "鸿寿坊 · 彼屯市集道具", en: "Hong Shou Fang · Between", photo: "016-上海瑞安鸿寿坊街巷中的木箱与花车.jpg" },
  },
  {
    name: "万科", logo: "vanke", clients: ["万科集团"],
    market: { cn: "天空之城 · 彼屯市集道具", en: "Sky City · Between", photo: "018-天空-藤集-模块推车.jpg" },
  },
  { name: "龙湖集团", logo: "longfor-group" },
  { name: "保利地产", logo: "poly-real-estate" },
  { name: "招商蛇口", logo: "china-merchants-shekou" },
  { name: "上海地产集团", logo: "shanghai-land-group" },
  { name: "陆家嘴集团", logo: "lujiazui-group" },
  { name: "张江集团", logo: "zhangjiang-group" },
  { name: "新长宁集团", logo: "xin-changning-group" },
  { name: "首开", logo: "shokai", clients: ["首开集团"] },
  { name: "阿里巴巴", logo: "alibaba", clients: ["阿里巴巴", "阿里银泰"] },
  { name: "美团", logo: "meituan" },
  { name: "银泰商业", logo: "intime-retail", clients: ["银泰商业集团", "阿里银泰"] },
  {
    name: "东原", logo: "dongyuan", clients: ["东原集团"],
    market: { cn: "OVAL STATION · 彼屯市集道具", en: "OVAL STATION · Between", photo: "035-东原-OVAL-STATION.jpg" },
  },
  { name: "麓湖", logo: "luxelakes", clients: ["万华投资集团"] },
  {
    name: "上海博物馆", logo: "shanghai-museum",
    market: { cn: "上博东馆 · 彼屯市集道具", en: "Shanghai Museum East · Between", photo: "011-上博东馆文创商店.jpg" },
  },
  { name: "上海当代艺术博览会", logo: "art021" },
  { name: "陈一丹基金会", logo: "chen-yidan-group" },
  { name: "天津轨道交通", logo: "tianjin-rail-transit", clients: ["天津轨道交通集团"] },
  { name: "中国建筑五局", logo: "china-construction-fifth-engineering-bureau" },
];

const bySlug = new Map(covers.map(cover => [cover.slug, cover]));
const marketProject = projects.find(project => project.slug === "beitun-market-props-system-shanghai")!;

// Only pass the fields needed by the expandable rows to the client.
export const homePartners = partners.map(({ name, logo, clients = [name], market }) => {
  const works = projects.filter(({ slug, client }) => {
    // The workbook identifies the client missing from this project's front matter.
    if (!client && slug === "central-china-science-eco-city-wuhan") return name === "陈一丹基金会";
    return clients.includes(client);
  }).map(({ slug }) => {
    const { cn, en, image } = bySlug.get(slug)!;
    return { slug, cn, en: englishCoverName({ slug, cn, en }), image };
  });
  if (market) {
    works.push({
      slug: marketProject.slug, cn: market.cn, en: market.en,
      image: `/projects/${marketProject.folder}/配图/${market.photo}`,
    });
  }
  return { name, en: englishLabel(name), logo, works };
});

export type HomePartner = (typeof homePartners)[number];

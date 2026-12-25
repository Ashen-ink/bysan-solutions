"use client";

import { ArrowTopRightIcon } from "@radix-ui/react-icons";
import { useSiteLanguage } from "./site-language";
import Image from "next/image";
import SiteLink from "@/components/site-link";
import { homeProjectHref } from "@/lib/home-projects";
import "./home-projects.css";

const garden = "/projects/12-LU1885陆里";
const museum = "/projects/20-iag美术馆·上海";
const between = "/projects/26-彼屯Between·上海";
const winery = "/projects/60-德化酒庄·泉州";

const wineryPhotos = [
  { file: "006-德化酒庄-泉州.jpg", alt: "山坡前的德化酒庄全景", altEn: "Dehua Winery at the foot of a hillside", objectPosition: "36% 50%" },
  { file: "001-德化酒庄-泉州.jpg", alt: "暮色中俯瞰群山环绕的德化酒庄", altEn: "An aerial view of Dehua Winery among the hills at dusk", objectPosition: "center" },
  { file: "004-德化酒庄-泉州.jpg", alt: "葡萄架后的白色镂空砖墙与红色内墙", altEn: "White brick screens and red walls behind the vines", objectPosition: "70% 50%" },
];

const exhibitions = [
  {
    name: "「凝结二十」CLOT 20 周年回顾展", en: "CLOT 20th Anniversary Retrospective", date: "2023.09",
    image: museum + "/配图/010-CLOT-20-周年回顾展-图腾墙.jpg",
    width: 896, height: 597, alt: "展厅里的图腾墙与服装", altEn: "Garments and a wall of motifs in the gallery",
  },
  {
    name: "「摸着收藏家过河」周大为收藏展", en: "Crossing the River with a Collector: The David Chau Collection", date: "2023.11",
    image: museum + "/配图/013-周大为收藏展-展厅.jpg",
    width: 652, height: 434, alt: "观众俯身端详展品", altEn: "Visitors leaning in to examine the work",
  },
  {
    name: "「THE 哆啦A梦展」", en: "The Doraemon Exhibition", date: "2024.08",
    image: museum + "/配图/016-艺术院线主题展-墙绘.jpg",
    width: 922, height: 614, alt: "孩子凑近观看墙绘", altEn: "A child looking closely at a mural",
  },
];

export default function HomeProjects() {
  const zh = useSiteLanguage().language === "zh";
  return (
    <section id="projects" className="paper-grid home-paper home-projects" aria-labelledby="projects-heading">
      <h2 className="paper-heading" id="projects-heading" data-reveal="lines">
        <span className="paper-label">{zh ? "项目与实践" : "Selected projects"}</span>
        <span>{zh ? "多元项目实践，" : "Exploring the value of space"}</span>
        <span>{zh ? "探索不同尺度与领域的空间价值。" : "across scales and disciplines."}</span>
      </h2>
      <p className="paper-description" data-reveal="copy">{zh ? "彼山的策划业务覆盖城市发展、项目开发、创新场景与产品研发等多个领域，针对不同项目的发展需求与研究方向，提供从前期研究、策略构建到产品定义的专业支持。" : "Our planning work ranges from city districts to individual sites, new experiences and products. We start with the questions specific to each brief, then work with our clients on research, strategy and a clear definition of what to build."}</p>

      <article className="practice-work practice-garden" aria-labelledby="garden-title">
        <SiteLink href={homeProjectHref("garden")} tabIndex={-1} className="practice-scene" data-reveal="photo" data-white-logo>
          <Image src={garden + "/封面.jpg"} alt={zh ? "傍晚的陆里步行街，树荫下的店铺亮起灯光，远处是陆家嘴的高楼" : "Shops light up along Luli’s tree-lined street at dusk, with the towers of Lujiazui beyond"} fill unoptimized />
        </SiteLink>
        <SiteLink href={homeProjectHref("garden")} tabIndex={-1} className="practice-detail" data-reveal="photo">
          <Image src={garden + "/配图/035.jpg"} alt={zh ? "人们在林间草坪的躺椅上午休" : "People resting on deckchairs beneath the trees"} fill unoptimized />
        </SiteLink>
        <h3 id="garden-title" data-reveal="line">
          <SiteLink href={homeProjectHref("garden")}>{zh ? "LU1885 陆里" : "LU1885 Luli"}</SiteLink>
          <span>{zh ? "上海" : "Shanghai"}</span>
        </h3>
        <p data-reveal="copy">
          <strong>{zh ? "以场景营造连接人群。" : "Spaces that bring people together."}</strong>
          {zh ? "1885 陆里广场是陆家嘴核心区的都市聚落更新，围绕内庭院大草坪与稀缺林地，打造微醺街区与都市松弛感目的地，将浦西小酒馆文化移植浦东，重建 CBD 生活感。" : "At the heart of Shanghai’s financial district, a courtyard lawn and a rare stand of trees anchor the renewal of LU1885 Luli. We brought Puxi’s small bars across the river to Pudong, giving Lujiazui a place to slow down and catch up with friends."}
        </p>
      </article>

      <article className="practice-work practice-museum" aria-labelledby="museum-title">
        <SiteLink href={homeProjectHref("museum")} tabIndex={-1} className="practice-scene">
          <Image src={museum + "/其他版本/原站封面.jpg"} alt={zh ? "阳光从美术馆中庭的天窗落在白色叠级上" : "Daylight falls through the gallery skylight onto white steps"} width={2400} height={1800} unoptimized />
        </SiteLink>
        <h3 id="museum-title" data-reveal="line">
          <SiteLink href={homeProjectHref("museum")}>{zh ? "iag 美术馆" : "iag Art Museum"}</SiteLink>
          <span>{zh ? "上海" : "Shanghai"}</span>
        </h3>
        <p data-reveal="copy">
          <strong>{zh ? "以内容生态激活空间。" : "A gallery shaped by its programme."}</strong>
          {zh ? "在位于长宁区核心城市绿洲腹地海粟公园的新家 CPARK 中，我们为 iag 设计了一张“精致的白纸”。纸张的质地旨在为未来空间中的展示、活动与事件，提供一个低调的、精致的、开放的基础性平台。" : "For iag’s new home at C PARK in Haisu Park, Changning, we designed the architectural equivalent of a fine sheet of blank paper. Its quiet surfaces and open plan leave room for exhibitions, gatherings and events to take different forms."}
        </p>
        <div className="practice-exhibitions" data-lenis-prevent-horizontal>
          {exhibitions.map(show => (
            <figure key={show.image}>
              <div className="exhibition-image" data-reveal="photo">
                <Image src={show.image} width={show.width} height={show.height} alt={zh ? show.alt : show.altEn} unoptimized />
              </div>
              <figcaption data-reveal="copy">{zh ? show.name : show.en}<time dateTime={show.date.replace(".", "-")}>{show.date}</time></figcaption>
            </figure>
          ))}
        </div>
      </article>

      <article className="practice-work practice-between" aria-labelledby="between-title">
        <SiteLink href={homeProjectHref("between")} tabIndex={-1} className="practice-scene" data-reveal="photo">
          <Image src={between + "/配图/034-面包师工作坊.jpg"} alt={zh ? "彼屯的面包师工作坊，大家围在长桌旁看面包师示范" : "A baking demonstration around the long table at Between"} fill unoptimized />
        </SiteLink>
        <h3 id="between-title" data-reveal="line">
          <SiteLink href={homeProjectHref("between")}>{zh ? "彼屯 Between" : "Between"}</SiteLink>
          <span>{zh ? "上海" : "Shanghai"}</span>
        </h3>
        <p data-reveal="copy">
          <strong>{zh ? "把下班后的时间变成成长轨迹。" : "An evening school above a shop."}</strong>
          {zh ? "在上海前滩，彼屯采用「下店上厂」的空间布局。一楼是设计师商店，长桌也用来办面包师工作坊。上到二楼，人们可以录播客、上夜校，或一起筹办展览。" : "At Between in Shanghai’s Qiantan district, a workshop sits above a design shop. Downstairs, bakers teach at a long communal table. Upstairs, people record podcasts, take evening classes and put on exhibitions together."}
        </p>
        <SiteLink href={homeProjectHref("between")} tabIndex={-1} className="practice-detail" data-reveal="photo" data-white-logo>
          <Image src={between + "/配图/021-彼屯-Between.jpg"} alt={zh ? "彼屯一楼设计师商店里的长桌、货架与吧台" : "A long table, shelves and counter in the ground-floor shop at Between"} fill unoptimized />
        </SiteLink>
      </article>

      <article className="practice-work practice-winery" aria-labelledby="winery-title">
        <h3 id="winery-title" data-reveal="line">
          <SiteLink href={homeProjectHref("winery")}>{zh ? "德化酒庄" : "Dehua Winery"}</SiteLink>
          <span>{zh ? "泉州" : "Quanzhou"}</span>
        </h3>
        <div className="practice-winery-photos" data-white-logo data-lenis-prevent-horizontal>
          {wineryPhotos.map(({ file, alt, altEn, objectPosition }) => (
            <SiteLink key={file} href={homeProjectHref("winery")} tabIndex={-1} className="practice-scene" data-reveal="photo">
              <Image src={`${winery}/配图/${file}`} alt={zh ? alt : altEn} style={{ objectPosition }} fill unoptimized draggable={false} />
            </SiteLink>
          ))}
        </div>
      </article>

      <SiteLink className="paper-link project-archive" data-reveal="copy" href="/projects">
        {zh ? "查看全部项目" : "All projects"}
        <ArrowTopRightIcon aria-hidden width="1em" height="1em" />
      </SiteLink>
    </section>
  );
}

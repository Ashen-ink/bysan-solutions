import Image from "next/image";
import Link from "next/link";
import "./home-projects.css";

const garden = "/projects/12-LU1885陆里";
const museum = "/projects/20-iag美术馆·上海";

const exhibitions = [
  {
    name: "「凝结二十」CLOT 20 周年回顾展", date: "2023.09",
    image: museum + "/配图/010-CLOT-20-周年回顾展-图腾墙.jpg",
    width: 896, height: 597, alt: "展厅里的图腾墙与服装",
  },
  {
    name: "「摸着收藏家过河」周大为收藏展", date: "2023.11",
    image: museum + "/配图/013-周大为收藏展-展厅.jpg",
    width: 652, height: 434, alt: "观众俯身端详展品",
  },
  {
    name: "「THE 哆啦A梦展」", date: "2024.08",
    image: museum + "/配图/016-艺术院线主题展-墙绘.jpg",
    width: 922, height: 614, alt: "孩子凑近观看墙绘",
  },
];

export default function HomeProjects() {
  return (
    <section id="projects" className="paper-grid home-paper home-projects" aria-labelledby="projects-heading" lang="zh-CN">
      <h2 className="paper-heading" id="projects-heading" data-reveal="lines">
        <span className="paper-label">项目与实践</span>
        <span>多元项目实践，</span>
        <span>探索不同尺度与领域的空间价值。</span>
      </h2>
      <p className="paper-description" data-reveal="copy">彼山的策划业务覆盖城市发展、项目开发、创新场景与产品研发等多个领域，针对不同项目的发展需求与研究方向，提供从前期研究、策略构建到产品定义的专业支持。</p>

      <article className="practice-work practice-garden" aria-labelledby="garden-title">
        <div className="practice-scene" data-reveal="photo" data-white-logo>
          <Image src={garden + "/配图/022-after.jpg"} alt="陆里草坪旁的木构围亭与屋顶的黄色月亮" fill unoptimized />
        </div>
        <div className="practice-detail" data-reveal="photo">
          <Image src={garden + "/配图/035.jpg"} alt="人们在林间草坪的躺椅上午休" fill unoptimized />
        </div>
        <h3 id="garden-title" data-reveal="line">
          <Link href="/projects/lu1885-luli-shanghai?from=home&section=garden">LU1885 陆里</Link>
          <span>上海</span>
        </h3>
        <p data-reveal="copy">
          <strong>以场景营造连接人群。</strong>
          1885 陆里广场是陆家嘴核心区的都市聚落更新，围绕内庭院大草坪与稀缺林地，打造微醺街区与都市松弛感目的地，将浦西小酒馆文化移植浦东，重建 CBD 生活感。
        </p>
      </article>

      <article className="practice-work practice-museum" aria-labelledby="museum-title">
        <div className="practice-scene">
          <Image src={museum + "/其他版本/原站封面.jpg"} alt="阳光从美术馆中庭的天窗落在白色叠级上" width={2400} height={1800} unoptimized />
        </div>
        <h3 id="museum-title" data-reveal="line">
          <Link href="/projects/iag-art-museum-shanghai?from=home&section=museum">iag 美术馆</Link>
          <span>上海</span>
        </h3>
        <p data-reveal="copy">
          <strong>以内容生态激活空间。</strong>
          在位于长宁区核心城市绿洲腹地海粟公园的新家 CPARK 中，我们为 iag 设计了一张“精致的白纸”。纸张的质地旨在为未来空间中的展示、活动与事件，提供一个低调的、精致的、开放的基础性平台。
        </p>
        <div className="practice-exhibitions" data-lenis-prevent-horizontal>
          {exhibitions.map(show => (
            <figure key={show.image}>
              <div className="exhibition-image" data-reveal="photo">
                <Image src={show.image} width={show.width} height={show.height} alt={show.alt} unoptimized />
              </div>
              <figcaption data-reveal="copy">{show.name}<time dateTime={show.date.replace(".", "-")}>{show.date}</time></figcaption>
            </figure>
          ))}
        </div>
      </article>
      <Link className="paper-link project-archive" data-reveal="copy" href="/projects">
        查看全部项目 ↗
      </Link>
    </section>
  );
}

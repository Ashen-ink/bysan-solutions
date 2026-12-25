"use client";

import { useSiteLanguage } from "./site-language";
import PartnerPortrait from "@/components/partner-portrait";
import "./home-team.css";

const partners = [
  {
    name: "徐霆威",
    english: "Tingwei Xu",
    en: {
      role: "Partner & Executive Director",
      credentials: ["LEED AP BD+C", "Associate AIA", "M.Arch, University of Pennsylvania"],
      bio: [
        "After graduating from the University of Pennsylvania, Tingwei worked in architecture and urban research at international practices on the US West Coast.",
        "In China, he focuses on urban renewal, adaptive reuse and the revival of older retail districts. He has helped plan central districts in major cities and regularly speaks at urban renewal forums.",
      ],
    },
    role: "彼山合伙人 · 执行董事",
    photo: "/images/team/xutingwei.png",
    focusX: 0.68,
    credentials: ["LEED AP BD+C 绿色建筑认证", "Asso. AIA 美国建筑师学会联合会员", "美国宾夕法尼亚大学建筑学硕士"],
    bio: [
      "毕业于美国宾夕法尼亚大学，曾在美国西海岸多家国际知名建筑事务所从事建筑设计及城市研究。",
      "回国后聚焦于城市更新、建筑改造以及老商业活化更新领域，多次参与一线城市核心片区的整体规划，并受邀在多个城市更新论坛发表主题演讲。",
    ],
  },
  {
    name: "王晨歌",
    english: "Chenge Wang",
    en: {
      role: "Director of Strategy",
      credentials: ["M.Arch, UCLA", "LEED AP BD+C", "Retail concepts, strategy and operations research"],
      bio: [
        "After graduating from UCLA, Chenge spent several years designing commercial projects in Los Angeles. Back in China, she brought retail research and strategy into her design practice.",
        "Her work on positioning, product development and renovations spans projects for Shui On, Shanghai Land, Joy City, China Merchants Shekou, China Resources and Vanke.",
      ],
    },
    role: "策划董事",
    photo: "/images/team/wangchenge.png",
    focusX: 0.7,
    credentials: ["美国加州大学 UCLA 建筑学硕士", "LEED AP BD+C", "资深商业主题 / 策划 / 运营研究人士"],
    bio: [
      "于 UCLA 毕业后在洛杉矶从事商业项目设计多年，回国后积极探索商业策划、研究与设计领域。",
      "参与多个地产商项目定位策划、产品端研策和设计改造，与瑞安、上海地产、大悦城、招商蛇口、华润、万科等具有影响力的业主合作。",
    ],
  },
];

export default function HomeTeam() {
  const zh = useSiteLanguage().language === "zh";
  return (
    <section className="paper-grid home-team" id="team" aria-labelledby="team-heading">
      <header className="team-introduction">
        <h2 id="team-heading" data-reveal="lines">
          <span className="paper-label">{zh ? "团队成员" : "Our team"}</span>
          <span>{zh ? "从建筑到商业策划，" : "Architecture and retail strategy."}</span>
          <span>{zh ? "两种视角构成同一个判断。" : "Two perspectives on every project."}</span>
        </h2>
        <p data-reveal="copy">{zh ? "两位合伙人的专业背景——建筑设计与商业策划研究——构成彼山处理每一个项目时的双重校验：空间能不能成立，商业能不能持续。" : "Our partners draw on architecture and retail research to ask two questions on every project. Will the space work for the people who use it? Can the business sustain itself over time?"}</p>
      </header>
      {partners.map(person => {
        const profile = zh ? person : person.en;
        return (
          <article className="partner-profile" key={person.english}>
            <PartnerPortrait src={person.photo} alt={zh ? person.name : person.english} focusX={person.focusX}>
              <div className="partner-heading">
                <h3 data-reveal="line">{zh ? <>{person.name}<span lang="en">{person.english.toUpperCase()}</span></> : person.english}</h3>
                <p className="partner-role" data-reveal="copy">{profile.role}</p>
              </div>
              <div className="partner-slot">
                <ul className="partner-credentials" data-reveal="copy">
                  {profile.credentials.map(item => <li key={item}>{item}</li>)}
                </ul>
                <div className="partner-bio">
                  {profile.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
                </div>
              </div>
            </PartnerPortrait>
          </article>
        );
      })}
    </section>
  );
}

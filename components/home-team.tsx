import Image from "next/image";
import "./home-team.css";

const partners = [
  {
    name: "徐霆威",
    english: "TINGWEI XU",
    role: "彼山合伙人 · 执行董事",
    photo: "/images/team/xutingwei.png",
    credentials: ["LEED AP BD+C 绿色建筑认证", "Asso. AIA 美国建筑师学会联合会员", "美国宾夕法尼亚大学建筑学硕士"],
    bio: [
      "毕业于美国宾夕法尼亚大学，曾在美国西海岸多家国际知名建筑事务所从事建筑设计及城市研究。",
      "回国后聚焦于城市更新、建筑改造以及老商业活化更新领域，多次参与一线城市核心片区的整体规划，并受邀在多个城市更新论坛发表主题演讲。",
    ],
  },
  {
    name: "王晨歌",
    english: "CHENGE WANG",
    role: "策划董事",
    photo: "/images/team/wangchenge.png",
    credentials: ["美国加州大学 UCLA 建筑学硕士", "LEED AP BD+C", "资深商业主题 / 策划 / 运营研究人士"],
    bio: [
      "于 UCLA 毕业后在洛杉矶从事商业项目设计多年，回国后积极探索商业策划、研究与设计领域。",
      "参与多个地产商项目定位策划、产品端研策和设计改造，与瑞安、上海地产、大悦城、招商蛇口、华润、万科等具有影响力的业主合作。",
    ],
  },
];

export default function HomeTeam() {
  return (
    <section className="paper-grid home-team" id="team" aria-labelledby="team-heading" lang="zh-CN">
      <header className="team-introduction">
        <h2 id="team-heading" data-reveal="lines">
          <span className="paper-label">团队成员</span>
          <span>从建筑到商业策划，</span>
          <span>两种视角构成同一个判断。</span>
        </h2>
        <p data-reveal="copy">两位合伙人的专业背景——建筑设计与商业策划研究——构成彼山处理每一个项目时的双重校验：空间能不能成立，商业能不能持续。</p>
      </header>
      {partners.map(person => (
        <article className="partner-profile" key={person.name}>
          <div className="partner-identity">
            <div className="partner-portrait" data-reveal="photo">
              <Image width={1120} height={1340} src={person.photo} alt={person.name} unoptimized />
            </div>
            <h3 data-reveal="line">{person.name}<span lang="en">{person.english}</span></h3>
            <p className="partner-role" data-reveal="copy">{person.role}</p>
          </div>
          <div className="partner-details">
            <div className="partner-bio" data-reveal="copy">
              {person.bio.map(paragraph => <p key={paragraph}>{paragraph}</p>)}
            </div>
            <ul className="partner-credentials" data-reveal="copy">
              {person.credentials.map(item => <li key={item}>{item}</li>)}
            </ul>
          </div>
        </article>
      ))}
    </section>
  );
}

import Image from "next/image";
import news from "@/lib/data/news.json";

const CARDS = news.articles.slice(0, 6);
const ROWS = news.articles.slice(6);

export default function News() {
  return (
    <section id="news" className="v3-news">
      <div className="g12">
        <h2 className="t-h2 col-span-9" data-reveal>
          关于城市、商业与人：
          <span className="block grey">
            彼山团队的深度研究与思考<i className="dot">。</i>
          </span>
        </h2>
      </div>

      <ul className="news-cards">
        {CARDS.map((a) => (
          <li key={a.link} data-reveal>
            <a href={a.link} target="_blank" rel="noreferrer" className="news-card" data-cursor="阅读全文">
              <span className="news-card-img">
                <Image
                  src={a.image}
                  alt={a.title}
                  fill
                  unoptimized
                  referrerPolicy="no-referrer"
                  sizes="33vw"
                  className="object-cover"
                />
              </span>
              <span className="news-card-tags t-small grey">{a.tags.join(" · ")}</span>
              <span className="news-card-title">{a.title}</span>
              <span className="t-small grey tabular">
                {a.author} · {a.date}
              </span>
            </a>
          </li>
        ))}
      </ul>

      <div className="news-list">
        <div className="news-head t-small" data-reveal>
          <span>更多文章</span>
          <span className="grey tabular">公众号共 {news.more.count} 篇</span>
        </div>
        <ul>
          {ROWS.map((a) => (
            <li key={a.link} data-reveal>
              <a href={a.link} target="_blank" rel="noreferrer" className="news-row">
                <span className="news-title">{a.title}</span>
                <span className="news-meta t-small grey">
                  <span>{a.tags[0]}</span>
                  <span className="tabular">{a.date}</span>
                </span>
              </a>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

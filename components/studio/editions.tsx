"use client";

import Image from "next/image";
import { useRef, useState } from "react";
import { gsap, useGSAP } from "@/lib/gsap";
import articles from "@/lib/data/research.json";
import "./editions.css";

const issues = [
  { slug: "huashan-river-shangan-park-wuhan", match: "上岸公园", style: "river", title: "上岸", subtitle: "十记" },
  { slug: "beitun-between-shanghai", match: "彼屯共创场", style: "stairs", title: "重建附近", subtitle: "Between" },
  { slug: "lu1885-luli-shanghai", match: "陆里1885", style: "lawn", title: "LU1885" },
  { slug: "minghua-wheel-shenzhen", match: "从明华轮聊起", style: "ship", title: "明华轮", subtitle: "戏剧与线下商业" },
].map(issue => ({ ...issue, article: articles.find(item => item.title.includes(issue.match))! }));

export default function Editions() {
  const root = useRef<HTMLElement>(null);
  const [active, setActive] = useState<number | null>(null);
  const reading = active === null ? null : issues[active].article;

  useGSAP(() => {
    const motion = gsap.matchMedia();
    motion.add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(".edition-book", {
        xPercent: i => (1.5 - i) * 78,
        yPercent: 105,
        rotation: i => 14 - 8 * i,
        stagger: .085,
        duration: 1.14,
        ease: "power3.out",
        scrollTrigger: { trigger: ".edition-shelf", start: "top 92%", toggleActions: "play none none reverse" },
      });
    });
    return () => motion.revert();
  }, { scope: root });

  return (
    <section ref={root} className="editions" aria-labelledby="edition-title">
      <div className="edition-shelf">
        {issues.map((issue, i) => (
          <a className="edition-book" key={issue.slug} href={issue.article.link}
            target="_blank" rel="noopener noreferrer" aria-label={issue.article.title}
            data-pose={active === null ? undefined : i === active ? "open" : i < active ? "left" : "right"}
            onMouseEnter={() => setActive(i)} onMouseLeave={() => setActive(null)}
            onFocus={() => setActive(i)} onBlur={() => setActive(null)}>
            <span className={`edition-cover edition-${issue.style}`} aria-hidden="true">
              <span className="edition-image">
                <Image src={`/images/folio/${issue.slug}/${issue.style === "ship" ? 0 : 1}.webp`} alt="" fill unoptimized draggable={false} />
              </span>
              <strong>{issue.title}</strong>
              {issue.subtitle && <span className="edition-subtitle">{issue.subtitle}</span>}
            </span>
          </a>
        ))}
      </div>
      <div className="edition-caption studio-grid">
        <h2 id="edition-title">研究</h2>
        {reading && <span key={reading.link}>{reading.title}</span>}
      </div>
    </section>
  );
}

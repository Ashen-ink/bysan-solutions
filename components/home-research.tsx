"use client";

import Image from "next/image";
import SiteLink from "@/components/site-link";
import { useLayoutEffect, useRef } from "react";
import { Splide } from "@splidejs/splide";
import { SplitText } from "gsap/SplitText";
import { gsap } from "@/lib/gsap";
import type { HomeArticle } from "@/lib/home-research";
import type { HomeLanguage } from "@/lib/home";
import { topicNames } from "@/lib/research-topics";
import { bindNewsTrackpad } from "@/lib/news-trackpad";
import "@splidejs/splide/css/core";
import "./home-research.css";

gsap.registerPlugin(SplitText);

const dates = {
  zh: new Intl.DateTimeFormat("zh-CN", { dateStyle: "long", timeZone: "UTC" }),
  en: new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" }),
};

export default function HomeResearch({ articles, language }: { articles: HomeArticle[]; language: HomeLanguage }) {
  const zh = language === "zh";
  const current = useRef(0);
  const carousel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = carousel.current!;
    const splide = new Splide(root, {
      start: current.current,
      perPage: 2,
      perMove: 1,
      speed: 620,
      easing: "cubic-bezier(.22, 1, .36, 1)",
      gap: 20,
      pagination: false,
      autoplay: "pause",
      interval: 6000,
      rewind: false,
      // Trackpad scrolling can cancel the CSS transition before transitionend.
      // Let the next arrow click or snap take over immediately.
      waitForTransition: false,
      breakpoints: { 600: { perPage: 1, gap: 12 } },
      i18n: zh ? { prev: "上一页", next: "下一页", carousel: "文章轮播", slide: "文章", slideLabel: "第 %s 篇，共 %s 篇" } : { prev: "Previous article", next: "Next article", carousel: "Featured articles", slide: "Article" },
    });
    splide.mount();
    const unbind = bindNewsTrackpad(splide);

    const media = gsap.matchMedia();
    media.add("(prefers-reduced-motion: no-preference)", () => {
      const { Autoplay } = splide.Components;
      let visible = false;
      const syncPlayback = () => {
        if (visible && !document.hidden) Autoplay.play();
        else Autoplay.pause();
      };
      const observer = new IntersectionObserver(([entry]) => {
        visible = entry.intersectionRatio >= .6;
        syncPlayback();
      }, { threshold: .6 });
      observer.observe(root);
      document.addEventListener("visibilitychange", syncPlayback);

      const titles = Array.from(root.querySelectorAll<HTMLElement>(".c-card-insight_title"), title =>
        SplitText.create(title, {
          type: "lines", tag: "span", linesClass: "journal-line", wordDelimiter: zh ? "" : " ", autoSplit: true,
          onSplit: ({ lines }) => {
            lines.forEach((line, index) => { (line as HTMLElement).style.transitionDelay = `${.35 + index * .15}s`; });
          },
        })
      );
      return () => {
        observer.disconnect();
        document.removeEventListener("visibilitychange", syncPlayback);
        Autoplay.pause();
        titles.forEach(title => title.revert());
      };
    });

    return () => {
      current.current = splide.index;
      media.revert();
      unbind();
      splide.destroy(true);
    };
  }, [zh]);

  return (
    <section id="research" className="home-research c-carousel" data-carousel-type="insights">
      <div className="c-carousel_container">
        <div ref={carousel} className="splide c-carousel_el u-anim-parent" aria-labelledby="research-heading" data-reveal="journal">
          <div className="c-carousel_header">
            <h2 className="c-text -body-large u-line-mask-anim -parent" id="research-heading"><span className="journal-line">{zh ? "研究与表达" : "Research"}</span></h2>
            <SiteLink className="c-carousel_all u-anim-scroll" href="/research">
              {zh ? "查看全部" : "View all"}
            </SiteLink>
          </div>
          <div className="c-carousel_body">
            <div className="splide__arrows c-carousel_arrows u-anim-scroll">
              {["prev", "next"].map(direction => (
                <button key={direction} type="button" className={"splide__arrow splide__arrow--" + direction}
                  aria-label={direction === "prev" ? (zh ? "上一页" : "Previous article") : (zh ? "下一页" : "Next article")}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6.25 3.75L10.5 8L6.25 12.25" />
                  </svg>
                </button>
              ))}
            </div>
            <div className="splide__track c-carousel_track" data-lenis-prevent-horizontal>
              <div className="splide__list">
                {articles.map((article, index) => (
                  <div className={`splide__slide c-carousel_track_item u-translate-anim -parent -i-${index + 1}`} key={article.link}>
                    <article className="c-card-insight">
                      <p className="c-card-insight_tag c-tag -dark">{article.tags.map(tag => zh ? tag : topicNames[tag]).join(" · ")}</p>
                      <div className="c-card-insight_image_wrapper">
                        <div className="c-image -cover u-scale-anim -parent -ratio">
                          <picture className="c-image_inner">
                            <Image className="c-image_img" src={article.cover} width={1200} height={675} alt="" unoptimized draggable={false} />
                          </picture>
                        </div>
                      </div>
                      <div className="c-card-insight_content">
                        <time className="c-text -body-small u-anim-scroll -delay-3 -parent" dateTime={article.date}>
                          {dates[language].format(new Date(article.date))}
                        </time>
                        <h3 key={language} className="c-card-insight_title c-heading -h6 u-line-mask-anim -parent">{zh ? article.title : article.titleEn}</h3>
                        <a className="c-card-insight_link" href={article.link} aria-label={zh ? article.title : article.titleEn} target="_blank" rel="noreferrer" draggable={false} />
                      </div>
                    </article>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

"use client";

import Image from "next/image";
import Link from "next/link";
import { useLayoutEffect, useRef } from "react";
import { Splide } from "@splidejs/splide";
import { SplitText } from "gsap/SplitText";
import { gsap } from "@/lib/gsap";
import { homeArticles } from "@/lib/home-research";
import { bindNewsTrackpad } from "@/lib/news-trackpad";
import "@splidejs/splide/css/core";
import "./home-research.css";

gsap.registerPlugin(SplitText);

const dateFormat = new Intl.DateTimeFormat("zh-CN", { dateStyle: "long", timeZone: "UTC" });

export default function HomeResearch() {
  const carousel = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const root = carousel.current!;
    const splide = new Splide(root, {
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
      i18n: { prev: "上一页", next: "下一页", carousel: "文章轮播", slide: "文章", slideLabel: "第 %s 篇，共 %s 篇" },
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
          type: "lines", tag: "span", linesClass: "journal-line", wordDelimiter: "", autoSplit: true,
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
      media.revert();
      unbind();
      splide.destroy(true);
    };
  }, []);

  return (
    <section id="research" className="home-research c-carousel" data-carousel-type="insights">
      <div className="c-carousel_container">
        <div ref={carousel} className="splide c-carousel_el u-anim-parent" aria-labelledby="research-heading" data-reveal="journal">
          <div className="c-carousel_header">
            <h2 className="c-text -body-large u-line-mask-anim -parent" id="research-heading"><span className="journal-line">研究与表达</span></h2>
            <Link className="c-carousel_all u-anim-scroll" href="/research">
              查看全部
            </Link>
          </div>
          <div className="c-carousel_body">
            <div className="splide__arrows c-carousel_arrows u-anim-scroll">
              {["prev", "next"].map(direction => (
                <button key={direction} type="button" className={"splide__arrow splide__arrow--" + direction}
                  aria-label={direction === "prev" ? "上一页" : "下一页"}>
                  <svg width="16" height="16" viewBox="0 0 16 16" fill="none" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M6.25 3.75L10.5 8L6.25 12.25" />
                  </svg>
                </button>
              ))}
            </div>
            <div className="splide__track c-carousel_track" data-lenis-prevent-horizontal>
              <div className="splide__list">
                {homeArticles.map((article, index) => (
                  <div className={`splide__slide c-carousel_track_item u-translate-anim -parent -i-${index + 1}`} key={article.link}>
                    <article className="c-card-insight">
                      <p className="c-card-insight_tag c-tag -dark">{article.tags.join(" · ")}</p>
                      <div className="c-card-insight_image_wrapper">
                        <div className="c-image -cover u-scale-anim -parent -ratio">
                          <picture className="c-image_inner">
                            <Image className="c-image_img" src={article.cover} width={1200} height={675} alt="" unoptimized draggable={false} />
                          </picture>
                        </div>
                      </div>
                      <div className="c-card-insight_content">
                        <time className="c-text -body-small u-anim-scroll -delay-3 -parent" dateTime={article.date}>
                          {dateFormat.format(new Date(article.date))}
                        </time>
                        <h3 className="c-card-insight_title c-heading -h6 u-line-mask-anim -parent">{article.title}</h3>
                        <a className="c-card-insight_link" href={article.link} aria-label={article.title} target="_blank" rel="noreferrer" draggable={false} />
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

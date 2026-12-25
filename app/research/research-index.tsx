"use client";

import { ArrowUpIcon, ChevronDownIcon, Cross2Icon, MagnifyingGlassIcon } from "@radix-ui/react-icons";
import { useLenis } from "lenis/react";
import Image from "next/image";
import { useRef, useState, type ReactNode } from "react";
import { useSiteLanguage } from "@/components/site-language";
import SocialLogo from "@/components/social-logo";
import { assetUrl } from "@/lib/asset-url";
import { topicNames } from "@/lib/research-topics";
import { allArticles, findArticles, topics, videoGroups, years, type Filters } from "./catalogue";

function ArticleFilters({ filters, update }: { filters: Filters; update: (next: Filters) => void }) {
  const zh = useSiteLanguage().language === "zh";
  const search = useRef<HTMLInputElement>(null);
  const { topic, year, query } = filters;
  const topicLabel = (tag: string) => zh ? tag : topicNames[tag] ?? tag;
  const placeholder = zh ? "搜索标题、作者或项目" : "Title, author or project";

  return (
    <div className="research-filters" role="search" aria-label={zh ? "筛选文章" : "Filter articles"}>
      <div className="research-search">
        <input ref={search} type="search" enterKeyHint="search" value={query} autoComplete="off" spellCheck={false}
          placeholder={placeholder} aria-label={placeholder} aria-controls="research-entries"
          onChange={event => update({ ...filters, query: event.target.value })}
          onKeyDown={event => {
            if (event.nativeEvent.isComposing) return;
            if (event.key === "Enter" && window.matchMedia("(max-width: 520px)").matches) {
              event.currentTarget.blur();
              return;
            }
            if (event.key !== "Escape") return;
            event.preventDefault();
            if (query) update({ ...filters, query: "" });
            else event.currentTarget.blur();
          }}
        />
        {query ? (
          <button type="button" aria-label={zh ? "清空搜索" : "Clear search"}
            onClick={() => { update({ ...filters, query: "" }); search.current?.focus(); }}>
            <Cross2Icon aria-hidden />
          </button>
        ) : <MagnifyingGlassIcon aria-hidden />}
      </div>
      <label className="research-select">
        {topic ? topicLabel(topic) : (zh ? "主题" : "Topic")}<ChevronDownIcon aria-hidden />
        <select aria-label={zh ? "文章主题" : "Article topic"} value={topic}
          onChange={event => update({ ...filters, topic: event.target.value })}>
          <option value="">{zh ? "全部主题" : "All topics"}</option>
          {topics.map(tag => <option key={tag} value={tag}>{topicLabel(tag)}</option>)}
        </select>
      </label>
      <label className="research-select">
        {year || (zh ? "年份" : "Year")}<ChevronDownIcon aria-hidden />
        <select aria-label={zh ? "发表年份" : "Publication year"} value={year}
          onChange={event => update({ ...filters, year: event.target.value })}>
          <option value="">{zh ? "全部年份" : "All years"}</option>
          {years.map(value => <option key={value}>{value}</option>)}
        </select>
      </label>
    </div>
  );
}

type Entry = {
  title: string;
  titleEn: string;
  link: string;
  cover: string;
  coverPosition?: string;
  coverBackground?: string;
};

function ResearchEntry({ item, eager, children, ratio }: {
  item: Entry;
  eager: boolean;
  children: ReactNode;
  ratio?: string;
}) {
  const zh = useSiteLanguage().language === "zh";
  return (
    <li>
      <a href={item.link} target="_blank" rel="noopener noreferrer" className="research-entry">
        <span className="research-cover" style={{ aspectRatio: ratio, backgroundColor: item.coverBackground }}>
          <Image src={assetUrl(item.cover)} alt="" fill unoptimized draggable={false}
            loading={eager ? "eager" : "lazy"}
            style={{ objectPosition: item.coverPosition, objectFit: item.coverBackground ? "contain" : "cover" }} />
        </span>
        <h2>{zh ? item.title : item.titleEn}</h2>
        <div className="research-caption">{children}</div>
      </a>
    </li>
  );
}

export default function ResearchIndex() {
  const zh = useSiteLanguage().language === "zh";
  const lenis = useLenis();
  const [videos, setVideos] = useState(false);
  const [filters, setFilters] = useState(allArticles);
  const articles = findArticles(filters);

  function toTop() {
    if (lenis) lenis.scrollTo(0, { immediate: true });
    else window.scrollTo(0, 0);
  }

  function filter(next: Filters) {
    toTop();
    setFilters(next);
  }

  return (
    <>
      <h1 className="sr-only">{zh ? "研究与表达" : "Research"}</h1>
      <div className="research-tools">
        <div className="research-formats" role="group" aria-label={zh ? "内容类型" : "Format"}>
          <button type="button" aria-pressed={!videos} aria-controls="research-entries"
            onClick={() => { toTop(); setVideos(false); }}>
            {zh ? "文章" : "Articles"}
          </button>
          <button type="button" aria-pressed={videos} aria-controls="research-entries"
            onClick={() => { toTop(); setVideos(true); }}>
            {zh ? "视频" : "Videos"}
          </button>
        </div>
        {!videos && <ArticleFilters filters={filters} update={filter} />}
      </div>
      <div id="research-entries">
        {videos ? (
          <ul className="research-grid research-videos">
            {videoGroups.map((group, groupIndex) => group.videos.map((video, index) => (
              <ResearchEntry key={video.link} item={video} eager={groupIndex === 0 && index < 3}
                ratio={`${video.width} / ${video.height}`}>
                {zh ? group.title : group.en} · <span>{zh ? video.label : video.labelEn}</span>
              </ResearchEntry>
            )))}
          </ul>
        ) : (
          <>
            <output className="sr-only">{zh ? `${articles.length} 篇文章` : `${articles.length} ${articles.length === 1 ? "article" : "articles"}`}</output>
            {articles.length ? (
              <ul className="research-grid">
                {articles.map((article, index) => (
                  <ResearchEntry key={article.link} item={article} eager={index < 3}>
                    <time dateTime={article.date}>{article.date.replaceAll("-", ".")}</time>
                  </ResearchEntry>
                ))}
              </ul>
            ) : (
              <div className="research-empty">
                <p>{zh ? "没有找到相关文章" : "No articles found"}</p>
                <button type="button" onClick={() => filter(allArticles)}>{zh ? "清除筛选" : "Clear filters"}</button>
              </div>
            )}
          </>
        )}
      </div>
      <footer className="research-footer">
        <button type="button" popoverTarget="research-wechat">
          {zh ? "彼山微信公众号" : "Bysan on WeChat"}<SocialLogo platform="wechat" />
        </button>
        <button type="button" data-scroll-to="research-top">{zh ? "回到顶部" : "Back to top"}<ArrowUpIcon aria-hidden /></button>
      </footer>
      <aside id="research-wechat" popover="auto" className="research-wechat">
        <button type="button" popoverTarget="research-wechat" popoverTargetAction="hide" aria-label={zh ? "关闭" : "Close"}>
          <Cross2Icon aria-hidden />
        </button>
        <Image src="/images/research/wechat.png" alt={zh ? "彼山公众号二维码" : "Bysan WeChat QR code"}
          width={409} height={409} unoptimized />
        <p>{zh ? "微信扫码关注彼山" : "Scan to follow Bysan on WeChat"}</p>
      </aside>
    </>
  );
}

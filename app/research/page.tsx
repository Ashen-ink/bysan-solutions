import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HomeNavigation from "@/components/home-navigation";
import { brand } from "@/lib/brand";
import ResearchIndex from "./research-index";
import "./research.css";

export const metadata: Metadata = {
  title: "研究与表达 · 彼山设计 Bysan Solutions",
  description: "阅读彼山团队关于城市、商业与人的文章与访谈，按年份、主题、作者或项目查找研究。",
};

export default function ResearchPage() {
  return (
    <main className="research" id="research-top">
      <header className="research-header">
        <Link href="/" aria-label="彼山设计，返回首页" className="research-logo">
          <Image src={brand.image} width={brand.width} height={brand.height} alt={brand.name} unoptimized loading="eager" />
        </Link>
        <HomeNavigation page="research" />
      </header>
      <ResearchIndex />
    </main>
  );
}

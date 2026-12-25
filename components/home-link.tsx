"use client";

import Image from "next/image";
import SiteLink from "@/components/site-link";
import { brand } from "@/lib/brand";
import { useSiteLanguage } from "./site-language";

export default function HomeLink({ className }: { className: string }) {
  const zh = useSiteLanguage().language === "zh";
  return (
    <SiteLink href="/" aria-label={zh ? "彼山设计，返回首页" : "Bysan Solutions home"} className={className}>
      <Image src={brand.image} width={brand.width} height={brand.height}
        alt={zh ? brand.name : "Bysan Solutions"} unoptimized loading="eager" draggable={false} />
    </SiteLink>
  );
}

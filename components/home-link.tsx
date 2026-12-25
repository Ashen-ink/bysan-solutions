"use client";

import Image from "next/image";
import Link from "next/link";
import { brand } from "@/lib/brand";
import { useSiteLanguage } from "./site-language";

export default function HomeLink({ className }: { className: string }) {
  const zh = useSiteLanguage().language === "zh";
  return (
    <Link href="/" aria-label={zh ? "彼山设计，返回首页" : "Bysan Solutions home"} className={className}>
      <Image src={brand.image} width={brand.width} height={brand.height}
        alt={zh ? brand.name : "Bysan Solutions"} unoptimized loading="eager" draggable={false} />
    </Link>
  );
}

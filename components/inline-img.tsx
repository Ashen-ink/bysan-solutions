import Image from "next/image";
import type { Project } from "@/lib/content";
import { englishName } from "@/lib/project-language";
import type { HomeLanguage } from "@/lib/home";

export default function InlineImg({ p, at, language = "zh" }: { p: Project; at?: number; language?: HomeLanguage }) {
  return (
    <span
      className="inl"
      data-cursor={language === "zh" ? p.client || p.category : englishName(p)}
      role="img"
      aria-label={language === "zh" ? p.cn : englishName(p)}
      {...(at === undefined ? {} : { "data-at": at })}
    >
      <Image src={p.image} alt="" fill sizes="240px" className="object-cover" />
    </span>
  );
}

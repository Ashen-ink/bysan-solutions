import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import HomeNavigation from "@/components/home-navigation";
import { brand } from "@/lib/brand";
import { contact, site } from "@/lib/content";
import ContactPanel from "./contact-panel";
import "./contact.css";

export const metadata: Metadata = {
  title: `联系我们 · ${site.cn} ${site.en}`,
  description: "与彼山设计聊聊你的项目，或在微信公众号和小红书关注彼山的研究与实践。",
};

export default function ContactPage() {
  return (
    <main className="contact-page">
      <header className="contact-masthead">
        <Link className="contact-logo" href="/" aria-label={brand.name}>
          <Image src={brand.image} width={brand.width} height={brand.height} alt={brand.name}
            unoptimized loading="eager" draggable={false} />
        </Link>
        <HomeNavigation page="contact" />
      </header>
      <ContactPanel email={contact.email} xiaohongshu={contact.socials[0].href} />
    </main>
  );
}

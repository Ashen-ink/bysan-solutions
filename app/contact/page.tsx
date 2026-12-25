import type { Metadata } from "next";
import PageMetadata from "@/components/page-metadata";
import { contactMetadata } from "@/lib/page-metadata";
import HomeLink from "@/components/home-link";
import HomeNavigation from "@/components/home-navigation";
import { contact } from "@/lib/content";
import ContactPanel from "./contact-panel";
import "./contact.css";

export const metadata: Metadata = contactMetadata.zh;

export default function ContactPage() {
  return (
    <main className="contact-page">
      <PageMetadata {...contactMetadata} />
      <header className="contact-masthead">
        <HomeLink className="contact-logo" />
        <HomeNavigation page="contact" />
      </header>
      <ContactPanel email={contact.email} xiaohongshu={contact.socials[0].href} />
    </main>
  );
}

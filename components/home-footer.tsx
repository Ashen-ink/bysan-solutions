"use client";

import SiteLink from "@/components/site-link";
import FooterTerrain from "@/components/footer-terrain";
import { useSiteLanguage } from "@/components/site-language";
import "./home-footer.css";

export default function HomeFooter() {
  const zh = useSiteLanguage().language === "zh";

  return (
    <footer className="paper-grid home-footer" id="contact" aria-labelledby="contact-heading">
      <div className="footer-contact">
        <h2 id="contact-heading" data-reveal="line">{zh ? "有项目想聊聊？" : "Have a project in mind?"}</h2>
        <SiteLink className="paper-link" href="/contact" data-reveal="copy">
          {zh ? "联系我们" : "Contact us"}
        </SiteLink>
      </div>
      <FooterTerrain />
    </footer>
  );
}

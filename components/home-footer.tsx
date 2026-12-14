import FooterTerrain from "@/components/footer-terrain";
import { contact } from "@/lib/content";
import "./home-footer.css";

export default function HomeFooter() {
  return (
    <footer className="paper-grid home-footer" id="contact" aria-labelledby="contact-heading" lang="zh-CN">
      <div className="footer-contact">
        <h2 id="contact-heading" data-reveal="line">有项目想聊聊？</h2>
        <a className="paper-link" href={`mailto:${contact.email}`} lang="en" data-reveal="copy">
          {contact.email}
        </a>
      </div>
      <FooterTerrain />
    </footer>
  );
}

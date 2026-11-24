import type { CSSProperties } from "react";
import { atlas, contact } from "@/lib/content";
import Wordmark from "@/components/v3/wordmark";

const TALK = "Let's Talk.";

export default function Contact() {
  return (
    <section id="contact" className="v3-contact">
      <div className="contact-top">
        <a href={`mailto:${contact.email}`} className="v3-talk" aria-label="Let's Talk">
          <span aria-hidden>
            {[...TALK].map((c, i) => (
              <span key={i} className={c === "." ? "ch dot" : "ch"} style={{ "--i": i } as CSSProperties}>
                <span data-c={c}>{c === " " ? "\u00a0" : c}</span>
              </span>
            ))}
          </span>
          <span aria-hidden className="v3-talk-arrow">
            ↘
          </span>
        </a>

        <div className="halves contact-lead">
          <div />
          <p className="t-lead" data-reveal>
            {contact.lead.split(/(?<=，)/).map((s) => (
              <span key={s} className="block">
                {s}
              </span>
            ))}
          </p>
        </div>
      </div>

      <footer className="v3-footer">
        <div className="footer-cols t-small">
          <div>
            <p className="footer-key">邮箱</p>
            <a href={`mailto:${contact.email}`} className="ul">
              {contact.email}
            </a>
          </div>
          <div>
            <p className="footer-key">社交</p>
            {contact.socials.map((s) =>
              s.href ? (
                <a key={s.label} href={s.href} target="_blank" rel="noreferrer" className="ul">
                  {s.label}
                </a>
              ) : (
                <span key={s.label}>{s.label}</span>
              ),
            )}
          </div>
          <div>
            <p className="footer-key">作品地图</p>
            <p className="tabular">
              {atlas.projects} 个项目 · {atlas.cities} 座城市
            </p>
          </div>
        </div>

        <Wordmark />

        <div className="footer-base t-small">
          <p>© 2026 彼山</p>
          <a href="#top" className="ul">
            回到顶部 ↑
          </a>
        </div>
      </footer>
    </section>
  );
}

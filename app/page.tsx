import type { Metadata } from "next";
import AboutText from "@/components/about-text";
import ProjectHero from "@/components/v5/project-hero";
import StatNumber from "@/components/v5/stat-number";
import { about, contact } from "@/lib/content";

export const metadata: Metadata = {
  title: "作品 · 彼山",
};

export default function Home() {
  return (
    <main>
      <ProjectHero email={contact.email} />
      <section id="about" className="v5-introduction" aria-labelledby="about-heading">
        <h2 id="about-heading">关于彼山</h2>
        <AboutText />
      </section>
      <dl className="v5-stats" aria-label="彼山数据">
        {about.stats.map(({ cn, value, suffix }, order) => (
          <div key={cn}>
            <dt>{cn}</dt>
            <dd><StatNumber value={value.toLocaleString("zh-CN") + suffix} order={order} /></dd>
          </div>
        ))}
      </dl>
    </main>
  );
}

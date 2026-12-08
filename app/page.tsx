import type { Metadata } from "next";
import AboutText from "@/components/about-text";
import Capabilities from "@/components/home/capabilities";
import ProjectHero from "@/components/home/project-hero";
import StatNumber from "@/components/home/stat-number";
import { about, contact } from "@/lib/content";

export const metadata: Metadata = {
  title: "作品 · 彼山",
};

export default function Home() {
  return (
    <main>
      <ProjectHero email={contact.email} />
      <section id="about" className="home-introduction" aria-labelledby="about-heading">
        <h2 id="about-heading">关于彼山</h2>
        <AboutText />
      </section>
      <Capabilities />
      <dl className="home-stats" aria-label="彼山数据">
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

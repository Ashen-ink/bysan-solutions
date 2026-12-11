import "./archive.css";
import AboutText from "@/components/v4/v4-about-text";
import Capabilities from "@/components/v4/capabilities";
import ProjectHero from "@/components/v4/project-hero";
import Renewal from "@/components/v4/renewal";
import StatNumber from "@/components/v4/stat-number";
import { about, contact } from "@/lib/v4/content";

export default function V4Page() {
  return (
    <main className="theme-v4">
      <ProjectHero email={contact.email} />
      <section id="about" className="v4-home-introduction" aria-labelledby="about-heading">
        <h2 id="about-heading">关于彼山</h2>
        <AboutText />
      </section>
      <Capabilities />
      <Renewal />
      <dl className="v4-home-stats" aria-label="彼山数据">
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

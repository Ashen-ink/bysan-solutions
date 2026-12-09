import AboutText from "@/components/about-text";
import Capabilities from "@/components/home/capabilities";
import ProjectHero from "@/components/home/project-hero";
import Renewal from "@/components/home/renewal";
import StatNumber from "@/components/home/stat-number";
import { about, contact } from "@/lib/content";

export default function Home() {
  return (
    <main>
      <ProjectHero email={contact.email} />
      <section id="about" className="home-introduction" aria-labelledby="about-heading">
        <h2 id="about-heading">关于彼山</h2>
        <AboutText />
      </section>
      <Capabilities />
      <Renewal />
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

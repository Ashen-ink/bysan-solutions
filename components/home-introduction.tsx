import AboutText from "@/components/about-text";
import { homeIntroduction } from "@/lib/home-introduction";
import { useSiteLanguage } from "./site-language";
import "./home-introduction.css";

export default function HomeIntroduction() {
  const { language } = useSiteLanguage();
  return (
    <section id="about" className="home-introduction" aria-labelledby="home-introduction-heading">
      <h2 id="home-introduction-heading" data-reveal="copy">{homeIntroduction[language].heading}</h2>
      <AboutText key={language} language={language} />
    </section>
  );
}

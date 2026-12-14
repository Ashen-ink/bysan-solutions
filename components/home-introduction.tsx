import AboutText from "@/components/about-text";
import { homeIntroduction } from "@/lib/home-introduction";
import "./home-introduction.css";

export default function HomeIntroduction() {
  return (
    <section id="about" className="home-introduction" aria-labelledby="home-introduction-heading">
      <h2 id="home-introduction-heading" data-reveal="copy">{homeIntroduction.heading}</h2>
      <AboutText />
    </section>
  );
}

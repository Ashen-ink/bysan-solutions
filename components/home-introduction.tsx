import { useRef } from "react";
import AboutText from "@/components/about-text";
import { gsap, useGSAP } from "@/lib/gsap";
import { homeFigures, homeIntroduction } from "@/lib/home-introduction";
import { useSiteLanguage } from "./site-language";
import "./home-introduction.css";

export default function HomeIntroduction() {
  const { language } = useSiteLanguage();
  const figures = useRef<HTMLUListElement>(null);

  useGSAP(() => {
    const list = figures.current!;
    gsap.matchMedia().add("(prefers-reduced-motion: no-preference)", () => {
      gsap.from(list.querySelectorAll("li > span"), {
        yPercent: 110,
        duration: 1,
        ease: "expo.out",
        stagger: 0.0625,
        scrollTrigger: { trigger: list, start: "top 85%", once: true },
      });
    });
  });

  return (
    <section id="about" className="home-introduction" aria-labelledby="home-introduction-heading">
      <h2 id="home-introduction-heading" data-reveal="copy">{homeIntroduction[language].heading}</h2>
      <AboutText key={language} language={language} />
      <ul ref={figures} className="home-figures" aria-label={language === "zh" ? "彼山概况" : "Bysan in numbers"}>
        {homeFigures.map(figure => (
          <li key={figure.en}>
            <span>
              <span className="home-figure-value">
                {language === "en" && typeof figure.value === "number"
                  ? figure.value.toLocaleString("en-US")
                  : figure.value}
              </span>{" "}
              {figure[language]}
            </span>
          </li>
        ))}
      </ul>
    </section>
  );
}

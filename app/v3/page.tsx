import Preloader from "@/components/v3/preloader";
import Backdrop from "@/components/v3/backdrop";
import Hero from "@/components/v3/hero";
import Sphere from "@/components/v3/sphere";
import About from "@/components/v3/about";
import Numbers from "@/components/v3/numbers";
import Principles from "@/components/v3/principles";
import Services from "@/components/v3/services";
import Works from "@/components/v3/works";
import News from "@/components/v3/news";
import Clients from "@/components/v3/clients";
import Contact from "@/components/v3/contact";
import Marquee from "@/components/v3/marquee";
import Cursor from "@/components/v3/cursor";
import Reveals from "@/components/v3/reveals";

export default function V3Page() {
  return (
    <div className="theme-v3">
      <Preloader />
      <Backdrop />
      <main>
        <Hero />
        <About />
        <Numbers />
        <Sphere />
        <Principles />
        <Services />
        <Works />
        <News />
        <Clients />
        <Contact />
      </main>
      <Marquee />
      <Cursor />
      <Reveals />
    </div>
  );
}

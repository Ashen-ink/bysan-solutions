import Hero from "@/components/hero";
import About from "@/components/v1/about";
import Interlude from "@/components/v1/interlude";
import Principles from "@/components/v1/principles";
import Works from "@/components/v1/works";
import Clients from "@/components/v1/clients";
import Services from "@/components/v1/services";
import Contact from "@/components/contact";
import SiteHeader from "@/components/site-header";

export default function V1Page() {
  return (
    <div className="theme-v1">
      <SiteHeader />
      <main>
        <Hero />
        <About />
        <Interlude />
        <Principles />
        <Works />
        <Clients />
        <Services />
        <Contact />
      </main>
    </div>
  );
}

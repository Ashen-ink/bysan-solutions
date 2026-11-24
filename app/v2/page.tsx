import Nav from "@/components/sections/nav";
import Opening from "@/components/sections/opening";
import About from "@/components/sections/about";
import Principles from "@/components/sections/principles";
import Works from "@/components/sections/works";
import Clients from "@/components/sections/clients";
import Services from "@/components/sections/services";
import Contact from "@/components/sections/contact";
import Reveals from "@/components/sections/reveals";

export default function V2Page() {
  return (
    <div className="theme-v2">
      <Nav />
      <main>
        <Opening />
        <About />
        <Principles />
        <Works />
        <Clients />
        <Services />
        <Contact />
      </main>
      <Reveals />
    </div>
  );
}

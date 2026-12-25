import HomeExperience from "@/components/home-experience";
import HomeFooter from "@/components/home-footer";
import HomeGrid from "@/components/home-grid";
import "@/components/home-paper.css";
import HomeProjects from "@/components/home-projects";
import HomeTeam from "@/components/home-team";
import { homePartners } from "@/lib/home-partners";

export default function Home() {
  return (
    <HomeExperience>
      <HomeProjects />
      <HomeTeam />
      <HomeGrid partners={homePartners} />
      <HomeFooter />
    </HomeExperience>
  );
}

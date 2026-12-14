import HomeExperience from "@/components/home-experience";
import HomeFooter from "@/components/home-footer";
import "@/components/home-paper.css";
import HomeProjects from "@/components/home-projects";
import HomeResearch from "@/components/home-research";
import HomeTeam from "@/components/home-team";

export default function Home() {
  return (
    <HomeExperience>
      <div className="home-paper" lang="zh-CN">
        <HomeProjects />
        <HomeResearch />
        <HomeTeam />
      </div>
      <HomeFooter />
    </HomeExperience>
  );
}

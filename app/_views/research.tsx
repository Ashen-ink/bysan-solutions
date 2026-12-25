import PageMetadata from "@/components/page-metadata";
import { researchMetadata } from "@/lib/page-metadata";
import HomeLink from "@/components/home-link";
import HomeNavigation from "@/components/home-navigation";
import ResearchIndex from "@/app/research/research-index";
import "@/app/research/research.css";

export default function ResearchPage() {
  return (
    <main className="research" id="research-top">
      <PageMetadata {...researchMetadata} />
      <header className="research-header">
        <HomeLink className="research-logo" />
        <HomeNavigation page="research" />
      </header>
      <ResearchIndex />
    </main>
  );
}

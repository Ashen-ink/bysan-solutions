import Projects from "@/app/_views/projects";
import { requirePortfolioAccess } from "@/lib/admin/auth";

export const instant = false;

export default async function InternalProjectsPage() {
  await requirePortfolioAccess();
  return <Projects />;
}

import Research from "@/app/_views/research";
import { requirePortfolioAccess } from "@/lib/admin/auth";

export const instant = false;

export default async function InternalResearchPage() {
  await requirePortfolioAccess();
  return <Research />;
}

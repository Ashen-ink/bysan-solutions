import Home from "@/app/_views/home";
import { requirePortfolioAccess } from "@/lib/admin/auth";

export const instant = false;

export default async function InternalHomePage() {
  await requirePortfolioAccess();
  return <Home />;
}

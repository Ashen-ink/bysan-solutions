import Contact from "@/app/_views/contact";
import { requirePortfolioAccess } from "@/lib/admin/auth";

export const instant = false;

export default async function InternalContactPage() {
  await requirePortfolioAccess();
  return <Contact />;
}

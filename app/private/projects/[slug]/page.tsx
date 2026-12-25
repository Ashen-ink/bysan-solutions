import Project from "@/app/_views/project";
import { requirePortfolioAccess } from "@/lib/admin/auth";

export const instant = false;

export default async function InternalProjectPage({ params }: PageProps<"/private/projects/[slug]">) {
  await requirePortfolioAccess();
  return <Project params={params} />;
}

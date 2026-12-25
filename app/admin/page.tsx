import { redirect } from "next/navigation";
import { currentAdmin } from "@/lib/admin/auth";
import { linkSnapshot } from "@/lib/admin/store";
import Dashboard from "./dashboard";

export const instant = false;

export default async function AdminPage() {
  if (!await currentAdmin()) redirect("/admin/login");
  const { links, now } = linkSnapshot();
  return <Dashboard initialLinks={links} initialTime={now} />;
}

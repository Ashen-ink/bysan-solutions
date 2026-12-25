import { redirect } from "next/navigation";
import { configured, currentAdmin } from "@/lib/admin/auth";
import LoginForm from "./login-form";

export const instant = false;

export default async function LoginPage() {
  if (await currentAdmin()) redirect("/admin");
  return <LoginForm configured={configured()} />;
}

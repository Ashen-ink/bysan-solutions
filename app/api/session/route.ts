import { currentAdmin } from "@/lib/admin/auth";
import { json } from "@/lib/admin/http";

// Only the current browser's admin flag is needed for the edition control.
// Public pages remain static. This flag never grants access to private content.
export async function GET() {
  return json({ admin: Boolean(await currentAdmin()) });
}

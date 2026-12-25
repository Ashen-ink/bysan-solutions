import { currentAdmin } from "@/lib/admin/auth";
import { json, sameOrigin } from "@/lib/admin/http";
import { deleteLink } from "@/lib/admin/store";

export async function DELETE(request: Request, context: RouteContext<"/api/admin/links/[id]/record">) {
  if (!await currentAdmin()) return json({ error: "unauthorized" }, 401);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const { id } = await context.params;
  if (!deleteLink(id)) return json({ error: "missing" }, 404);
  return json({ ok: true });
}

import { currentAdmin, sha256, shareToken } from "@/lib/admin/auth";
import { json, sameOrigin } from "@/lib/admin/http";
import { findActiveLink, revokeLink } from "@/lib/admin/store";

export async function GET(_request: Request, context: RouteContext<"/api/admin/links/[id]">) {
  if (!await currentAdmin()) return json({ error: "unauthorized" }, 401);
  const { id } = await context.params;
  const token = shareToken(id);
  const now = Date.now();
  // Never show a different address for a legacy link or a rotated secret.
  if (findActiveLink("token_hash", sha256(token), now)?.id !== id) {
    const active = findActiveLink("id", id, now);
    return json({ error: active ? "unavailable" : "inactive" }, 409);
  }
  return json({ path: "/s/" + token });
}

export async function DELETE(request: Request, context: RouteContext<"/api/admin/links/[id]">) {
  if (!await currentAdmin()) return json({ error: "unauthorized" }, 401);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const { id } = await context.params;
  const revokedAt = Date.now();
  if (!revokeLink(id, revokedAt)) return json({ error: "inactive" }, 409);
  return json({ revokedAt });
}

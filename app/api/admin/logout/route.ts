import { adminCookie, cookieOptions, currentAdmin, visitorCookie } from "@/lib/admin/auth";
import { json, sameOrigin } from "@/lib/admin/http";
import { dropSession } from "@/lib/admin/store";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const session = await currentAdmin();
  if (!session) return json({ error: "unauthorized" }, 401);
  dropSession(session);
  const response = json({ ok: true });
  for (const name of [adminCookie, visitorCookie]) {
    response.cookies.set(name, "", { ...cookieOptions, maxAge: 0 });
  }
  return response;
}

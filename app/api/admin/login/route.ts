import { adminCookie, configured, cookieOptions, correctPassword, createAdminSession } from "@/lib/admin/auth";
import { json, readForm, sameOrigin } from "@/lib/admin/http";
import { loginWait } from "@/lib/admin/store";

export async function POST(request: Request) {
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  if (!configured()) return json({ error: "unconfigured" }, 503);

  const body = await readForm(request);
  const now = Date.now();
  const wait = loginWait(now);
  if (wait) {
    const response = json({ error: "limited", wait }, 429);
    response.headers.set("Retry-After", String(wait));
    return response;
  }
  if (!correctPassword(body?.password)) return json({ error: "invalid" }, 401);

  const { value, expires } = createAdminSession(now);
  const response = json({ ok: true });
  response.cookies.set(adminCookie, value, { ...cookieOptions, expires });
  return response;
}

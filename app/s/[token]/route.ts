import { NextResponse } from "next/server";
import { cookieOptions, redeemLink, visitorCookie } from "@/lib/admin/auth";

export async function GET(_request: Request, context: RouteContext<"/s/[token]">) {
  const { token } = await context.params;
  const grant = redeemLink(token);
  const response = new NextResponse(null, {
    status: 303,
    headers: {
      Location: grant ? "/private/projects" : "/s/invalid",
      "Cache-Control": "private, no-store",
      "Referrer-Policy": "no-referrer",
    },
  });
  if (grant) response.cookies.set(visitorCookie, grant.value, { ...cookieOptions, expires: grant.expires });
  return response;
}

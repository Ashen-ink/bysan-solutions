import { hasPortfolioAccess } from "@/lib/admin/auth";

export async function GET() {
  return new Response(null, {
    status: await hasPortfolioAccess() ? 204 : 401,
    headers: { "Cache-Control": "private, no-store" },
  });
}

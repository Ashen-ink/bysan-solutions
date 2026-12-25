import "server-only";
import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import { connection } from "next/server";
import { addSession, findActiveLink, sessionActive } from "./store";

export const adminCookie = "__Host-bysan_admin";
export const visitorCookie = "__Host-bysan_share";
export const cookieOptions = { httpOnly: true, secure: true, sameSite: "lax", path: "/" } as const;

export function configured() {
  return /^[a-f0-9]{64}$/.test(process.env.BYSAN_ADMIN_PASSWORD_SHA256 ?? "")
    && /^[a-f0-9]{64}$/.test(process.env.BYSAN_SESSION_SECRET ?? "");
}

export function sha256(value: string) {
  return createHash("sha256").update(value).digest("hex");
}

// The random link ID and a server-only key reproduce the same URL on demand.
// Keep this purpose distinct from session cookies. SQLite stores only the token hash.
export function shareToken(id: string) {
  return createHmac("sha256", Buffer.from(process.env.BYSAN_SESSION_SECRET!, "hex"))
    .update("bysan/share-link/v1:").update(id).digest("base64url");
}

export function correctPassword(password: unknown) {
  if (!configured() || typeof password !== "string" || !password || password.length > 256) return false;
  return timingSafeEqual(Buffer.from(sha256(password)), Buffer.from(process.env.BYSAN_ADMIN_PASSWORD_SHA256!));
}

function sign(name: string, id: string) {
  const signature = createHmac("sha256", process.env.BYSAN_SESSION_SECRET!)
    .update(name).update(".").update(id).digest("base64url");
  return id + "." + signature;
}

function verify(name: string, value?: string) {
  if (!value || !configured() || !/^[A-Za-z0-9_-]{36,43}\.[A-Za-z0-9_-]{43}$/.test(value)) return null;
  const id = value.split(".")[0];
  return timingSafeEqual(Buffer.from(value), Buffer.from(sign(name, id))) ? id : null;
}

export function createAdminSession(now: number) {
  const id = randomBytes(32).toString("base64url");
  const expires = new Date(now + 8 * 60 * 60 * 1000);
  addSession(sha256(id), expires.getTime(), now);
  return { value: sign(adminCookie, id), expires };
}

export async function currentAdmin() {
  // Session expiry and SQLite reads must run on the live request, never a partial prefetch.
  await connection();
  const raw = (await cookies()).get(adminCookie)?.value;
  const id = verify(adminCookie, raw);
  if (!id) return null;
  const hash = sha256(id);
  return sessionActive(hash, Date.now()) ? hash : null;
}

export function redeemLink(token: string) {
  if (!configured() || !/^[A-Za-z0-9_-]{43}$/.test(token)) return null;
  const link = findActiveLink("token_hash", sha256(token), Date.now());
  return link ? { value: sign(visitorCookie, link.id), expires: new Date(link.expiresAt) } : null;
}

export async function hasPortfolioAccess() {
  if (await currentAdmin()) return true;
  const id = verify(visitorCookie, (await cookies()).get(visitorCookie)?.value);
  // A visitor cookie is only an identifier. Always check the live link.
  return !!id && !!findActiveLink("id", id, Date.now());
}

export async function requirePortfolioAccess() {
  if (!await hasPortfolioAccess()) redirect("/s/invalid");
}

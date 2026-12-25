import { randomBytes } from "node:crypto";
import { currentAdmin, sha256, shareToken } from "@/lib/admin/auth";
import { json, readForm, sameOrigin } from "@/lib/admin/http";
import { linkExpiry, maxNoteLength } from "@/lib/admin/links";
import { linkSnapshot, saveLink } from "@/lib/admin/store";

export async function GET() {
  if (!await currentAdmin()) return json({ error: "unauthorized" }, 401);
  return json(linkSnapshot());
}

export async function POST(request: Request) {
  if (!await currentAdmin()) return json({ error: "unauthorized" }, 401);
  if (!sameOrigin(request)) return json({ error: "origin" }, 403);
  const body = await readForm(request);
  const note = body?.note ?? "";
  const createdAt = Date.now();
  const expiresAt = linkExpiry(body?.duration, body?.expiresAt, createdAt);
  if (!expiresAt || typeof note !== "string" || note.length > maxNoteLength) {
    return json({ error: "invalid" }, 400);
  }

  const id = randomBytes(32).toString("base64url");
  const token = shareToken(id);
  const link = { id, note: note.trim(), createdAt, expiresAt, revokedAt: null };
  saveLink(link, sha256(token));
  return json({ link, path: "/s/" + token }, 201);
}

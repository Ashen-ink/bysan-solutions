export type ShareLink = {
  id: string;
  note: string;
  createdAt: number;
  expiresAt: number;
  revokedAt: number | null;
};

export type Duration = "day" | "week" | "custom";
export const maxNoteLength = 120;
const day = 86_400_000;

export function linkStatus(link: ShareLink, now: number) {
  if (link.revokedAt !== null) return "revoked";
  return link.expiresAt <= now ? "expired" : "active";
}

export function linkExpiry(duration: unknown, custom: unknown, now: number) {
  if (duration === "day") return now + day;
  if (duration === "week") return now + 7 * day;
  if (duration === "custom" && typeof custom === "number" && Number.isSafeInteger(custom)
    && custom > now && custom <= 253402300799999) return custom;
  return null;
}

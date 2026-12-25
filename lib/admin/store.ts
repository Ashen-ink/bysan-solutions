import "server-only";
import { chmodSync, mkdirSync } from "node:fs";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";
import type { ShareLink } from "./links";

// Local development adapter. Keep SQLite and its journal outside public assets.
let connection: DatabaseSync | undefined;

function database() {
  if (connection) return connection;
  const folder = process.env.BYSAN_LOCAL_DATA_DIR || join(process.cwd(), ".bysan");
  mkdirSync(folder, { recursive: true, mode: 0o700 });
  const filename = join(folder, "admin.sqlite");
  const db = new DatabaseSync(filename);
  chmodSync(filename, 0o600);
  db.exec(`
    PRAGMA busy_timeout = 3000;
    CREATE TABLE IF NOT EXISTS share_links (
      id TEXT PRIMARY KEY NOT NULL,
      token_hash TEXT NOT NULL UNIQUE,
      note TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL,
      revoked_at INTEGER
    );
    CREATE TABLE IF NOT EXISTS admin_sessions (
      id_hash TEXT PRIMARY KEY NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS login_attempts (
      account TEXT PRIMARY KEY NOT NULL,
      attempts INTEGER NOT NULL,
      reset_at INTEGER NOT NULL
    );
  `);
  connection = db;
  return db;
}

// One administrator, so reserve an attempt atomically for that account.
// Successful sign-in clears the window. The request cannot choose a new key.
export function loginWait(now: number) {
  const row = database().prepare(`
    INSERT INTO login_attempts VALUES ('admin', 1, ?)
    ON CONFLICT(account) DO UPDATE SET
      attempts = CASE WHEN reset_at <= ? THEN 1 ELSE attempts + 1 END,
      reset_at = CASE WHEN reset_at <= ? THEN excluded.reset_at ELSE reset_at END
    RETURNING attempts, reset_at
  `).get(now + 60_000, now, now)!;
  return Number(row.attempts) > 5 ? Math.ceil((Number(row.reset_at) - now) / 1000) : 0;
}

export function addSession(hash: string, expires: number, now: number) {
  const db = database();
  db.prepare("DELETE FROM admin_sessions WHERE expires_at <= ?").run(now);
  db.prepare("INSERT INTO admin_sessions VALUES (?, ?)").run(hash, expires);
  db.prepare("DELETE FROM login_attempts WHERE account = 'admin'").run();
}

export function sessionActive(hash: string, now: number) {
  return Boolean(database().prepare("SELECT 1 FROM admin_sessions WHERE id_hash = ? AND expires_at > ?").get(hash, now));
}

export function dropSession(hash: string) {
  database().prepare("DELETE FROM admin_sessions WHERE id_hash = ?").run(hash);
}

export function saveLink(link: ShareLink, tokenHash: string) {
  database().prepare(`
    INSERT INTO share_links (id, token_hash, note, created_at, expires_at)
    VALUES (?, ?, ?, ?, ?)
  `).run(link.id, tokenHash, link.note, link.createdAt, link.expiresAt);
}

export function linkSnapshot() {
  const rows = database().prepare(`
    SELECT id, note, created_at AS createdAt, expires_at AS expiresAt, revoked_at AS revokedAt
    FROM share_links ORDER BY created_at DESC, rowid DESC
  `).all() as ShareLink[];
  // node:sqlite returns null-prototype records. React requires plain objects at the client boundary.
  return { links: rows.map(row => ({ ...row })), now: Date.now() };
}

export function revokeLink(id: string, now: number) {
  return database().prepare(`
    UPDATE share_links SET revoked_at = ? WHERE id = ? AND revoked_at IS NULL AND expires_at > ?
  `).run(now, id, now).changes === 1;
}

export function deleteLink(id: string) {
  // Visitor sessions refer to the row by ID. Removing it also ends their access.
  return database().prepare("DELETE FROM share_links WHERE id = ?").run(id).changes === 1;
}

export function findActiveLink(field: "token_hash" | "id", value: string, now: number) {
  const row = database().prepare(`
    SELECT id, expires_at FROM share_links
    WHERE ${field} = ? AND revoked_at IS NULL AND expires_at > ?
  `).get(value, now);
  return row ? { id: String(row.id), expiresAt: Number(row.expires_at) } : null;
}

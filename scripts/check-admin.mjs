// Run after the production build. Use a throwaway account and database, even
// when the developer has already configured a real local administrator.
import assert from "node:assert/strict";
import { createHash, randomBytes } from "node:crypto";
import { once } from "node:events";
import { mkdtempSync, rmSync } from "node:fs";
import { createServer } from "node:http";
import { tmpdir } from "node:os";
import { join } from "node:path";
import { DatabaseSync } from "node:sqlite";

const hash = value => createHash("sha256").update(value).digest("hex");
const dir = mkdtempSync(join(tmpdir(), "bysan-check-"));
const password = randomBytes(32).toString("base64url");
process.env.BYSAN_LOCAL_DATA_DIR = dir;
process.env.BYSAN_ADMIN_PASSWORD_SHA256 = hash(password);
process.env.BYSAN_SESSION_SECRET = randomBytes(32).toString("hex");

const { default: next } = await import("next");
const app = next({ dev: false, hostname: "127.0.0.1" });
const server = createServer(app.getRequestHandler());
let db;

try {
  await app.prepare();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const base = "http://127.0.0.1:" + server.address().port;
  async function request(path, status, { cookie, data, method = data ? "POST" : "GET", origin = base } = {}) {
    const headers = { origin };
    if (cookie) headers.cookie = cookie;
    if (data) headers["content-type"] = "application/json";
    const res = await fetch(base + path, {
      method, headers, redirect: "manual", body: JSON.stringify(data),
    });
    const route = path.startsWith("/s/") ? "/s/*" : path;
    const text = await res.text();
    if (typeof status === "string") {
      // After streaming starts, Next emits the redirect in the RSC payload or a refresh tag.
      if (res.status === 200) {
        const redirect = text.match(/<meta [^>]*http-equiv="refresh"[^>]*>/i)?.[0];
        assert(redirect?.includes("url=" + status + '"') || text.includes("NEXT_REDIRECT;replace;" + status + ";307;"),
          "Expected redirect from " + route);
      } else {
        assert.equal(res.status, 307);
        assert.equal(res.headers.get("location"), status);
      }
      assert(!text.includes("生成新链接") && !text.includes("本地检查") && !text.includes("ruian-community-research"));
    } else {
      assert.equal(res.status, status, method + " " + route + " returned " + res.status);
    }
    if (path !== "/projects") {
      const cache = res.headers.get("cache-control") ?? "";
      assert.match(cache, /no-store/, "Cache-Control " + route + " " + cache);
      assert.match(cache, /private/, "Cache-Control " + route + " " + cache);
      assert.match(res.headers.get("x-robots-tag") ?? "", /noindex/);
      assert.equal(res.headers.get("referrer-policy"), "no-referrer");
    }
    assert(!text.includes(password));
    return { headers: res.headers, text };
  }

  function session(response, type) {
    const raw = response.headers.get("set-cookie") ?? "";
    assert(raw.startsWith("__Host-bysan_" + type + "="));
    for (const flag of ["HttpOnly", "Secure", "SameSite=Lax", "Path=/", "Expires="]) {
      assert(raw.toLowerCase().includes(flag.toLowerCase()), "Missing cookie attribute " + flag);
    }
    return raw.split(";")[0];
  }

  const login = "/api/admin/login";
  const links = "/api/admin/links";
  const logout = "/api/admin/logout";
  const access = "/private/access";
  const preview = "/private/projects";
  const day = 86_400_000;
  await request("/projects", 200);
  await request("/admin", "/admin/login");
  const gate = await request("/admin/login", 200);
  assert(gate.text.includes('name="password"'));
  await request(links, 401);
  await request(links, 401, { data: { duration: "day" } });
  await request(links + "/unknown", 401, { method: "DELETE" });
  await request(access, 401);
  await request(preview, "/s/invalid");
  await request(login, 403, { data: { password }, origin: "https://other.invalid" });
  await request(login, 401, { data: { password: "invalid" } });
  const start = Date.now();
  const signedIn = await request(login, 200, { data: { password } });
  const admin = session(signedIn, "admin");
  db = new DatabaseSync(join(dir, "admin.sqlite"));
  const stored = db.prepare("SELECT * FROM admin_sessions").get();
  assert(stored.expires_at >= start + 8 * 3600_000 && stored.expires_at <= Date.now() + 8 * 3600_000);
  assert(signedIn.headers.get("set-cookie").includes(new Date(stored.expires_at).toUTCString()));
  const panel = await request("/admin", 200, { cookie: admin });
  assert(panel.text.includes("生成新链接") && panel.text.includes("还没有分享链接"));
  assert(!panel.text.includes("预览作品集") && !panel.text.includes('action="/api/admin/links"'));
  await request("/admin/login", "/admin", { cookie: admin });
  await request(access, 204, { cookie: admin });
  await request(preview, 200, { cookie: admin });
  const altered = admin.slice(0, -1) + (admin.endsWith("x") ? "y" : "x");
  await request(links, 401, { cookie: altered });
  await request(links, 403, { cookie: admin, data: { duration: "day" }, origin: "https://other.invalid" });
  await request(links, 400, { cookie: admin, data: { duration: "custom", expiresAt: Date.now() - 1 } });
  await request(links, 400, { cookie: admin, data: { duration: "week", note: "x".repeat(121) } });
  console.log("Passed public access, login, server guards and input validation.");

  async function create(data) {
    const { text } = await request(links, 201, { cookie: admin, data });
    const { path, link } = JSON.parse(text);
    assert(/^\/s\/[A-Za-z0-9_-]{43}$/.test(path));
    const row = db.prepare("SELECT * FROM share_links WHERE id = ?").get(link.id);
    assert.equal(row.token_hash, hash(path.slice(3)));
    assert(!JSON.stringify(row).includes(path.slice(3)));
    return { path, link };
  }

  const { path, link } = await create({ duration: "day", note: "  本地检查  " });
  assert.equal(link.note, "本地检查");
  assert.equal(link.expiresAt - link.createdAt, day);
  const week = await create({ duration: "week" });
  assert.equal(week.link.expiresAt - week.link.createdAt, day * 7);
  const expiresAt = Date.now() + day * 2;
  const custom = await create({ duration: "custom", expiresAt });
  assert.equal(custom.link.expiresAt, expiresAt);
  for (const url of [links, "/admin"]) {
    const { text } = await request(url, 200, { cookie: admin });
    assert(text.includes(link.note));
    if (url === "/admin") assert(text.includes("生成新链接") && !text.includes("还没有分享链接"));
    assert(!text.includes(path.slice(3)) && !text.includes(hash(path.slice(3))));
  }

  async function redeem(url) {
    const res = await request(url, 303);
    assert.equal(res.headers.get("location"), preview);
    const cookie = session(res, "share");
    assert(!cookie.includes(url.slice(3)));
    const { expires_at } = db.prepare("SELECT expires_at FROM share_links WHERE token_hash = ?").get(hash(url.slice(3)));
    assert(res.headers.get("set-cookie").includes(new Date(expires_at).toUTCString()));
    return cookie;
  }
  const guest = await redeem(path);
  await request(preview, 200, { cookie: guest });
  await request(access, 204, { cookie: await redeem(path) });
  await request("/admin", "/admin/login", { cookie: guest });
  await request(links, 401, { cookie: guest });
  await request(links, 401, { cookie: guest.replace("__Host-bysan_share", "__Host-bysan_admin") });
  await request(links, 401, { cookie: guest, data: { duration: "week" } });
  await request(links + "/" + link.id, 401, { cookie: guest, method: "DELETE" });
  await request(logout, 401, { cookie: guest, method: "POST" });
  console.log("Passed link durations, one-time display, repeated visits and guest isolation.");

  await request(links + "/" + link.id, 200, { cookie: admin, method: "DELETE" });
  await request(access, 401, { cookie: guest });
  await request(preview, "/s/invalid", { cookie: guest });
  const expiring = await redeem(custom.path);
  db.prepare("UPDATE share_links SET expires_at = ? WHERE id = ?").run(Date.now() - 1, custom.link.id);
  await request(access, 401, { cookie: expiring });
  for (const url of [path, custom.path, "/s/not-a-link"]) {
    const res = await request(url, 303);
    assert.equal(res.headers.get("location"), "/s/invalid");
    assert(!res.headers.has("set-cookie"));
  }
  await request("/s/invalid", 200);
  await request(access, 204, { cookie: await redeem(week.path) });
  await request(logout, 200, { cookie: admin, method: "POST" });
  await request(links, 401, { cookie: admin });
  await request(access, 401, { cookie: admin });
  const oldAdmin = session(await request(login, 200, { data: { password } }), "admin");
  db.prepare("UPDATE admin_sessions SET expires_at = ?").run(Date.now() - 1);
  await request(links, 401, { cookie: oldAdmin });
  await request("/admin", "/admin/login", { cookie: oldAdmin });
  for (let i = 0; i < 5; i++) await request(login, 401, { data: { password: "invalid" } });
  const limited = await request(login, 429, { data: { password } });
  assert(Number(limited.headers.get("retry-after")) > 0);
  console.log("Passed immediate revocation, expiry, logout and login throttling.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  db?.close();
  server.close();
  await app.close();
  rmSync(dir, { recursive: true, force: true });
}

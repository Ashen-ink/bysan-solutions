import { createHash, randomBytes } from "node:crypto";
import { appendFileSync, existsSync, mkdtempSync, readFileSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";

const envFile = ".env.local";
const previous = existsSync(envFile) ? readFileSync(envFile, "utf8") : "";
if (/^\s*(?:export\s+)?BYSAN_(?:ADMIN_PASSWORD_SHA256|SESSION_SECRET)\s*=/m.test(previous)
  || process.env.BYSAN_ADMIN_PASSWORD_SHA256 || process.env.BYSAN_SESSION_SECRET) {
  console.error("已配置管理凭据，未覆盖现有设置。");
  process.exit(1);
}

const password = randomBytes(32).toString("base64url");
const hash = createHash("sha256").update(password).digest("hex");
const secret = randomBytes(32).toString("hex");
const handoff = join(mkdtempSync(join(tmpdir(), "bysan-admin-")), "登录口令.txt");
writeFileSync(handoff, password + "\n", { flag: "wx", mode: 0o600 });
appendFileSync(envFile, [
  previous && !previous.endsWith("\n") ? "\n" : "",
  "BYSAN_ADMIN_PASSWORD_SHA256=" + hash + "\n",
  "BYSAN_SESSION_SECRET=" + secret + "\n",
].join(""), { mode: 0o600 });
console.log("请将口令保存在密码管理器，然后移除临时文件。");
console.log(handoff);

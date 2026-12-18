import { createHash, randomBytes, scrypt, timingSafeEqual } from "node:crypto";
import { promisify } from "node:util";

const derive = promisify(scrypt);
const settings = { N: 32768, r: 8, p: 3, maxmem: 64 * 1024 * 1024 };

export async function passwordHash(password, salt = randomBytes(16).toString("hex")) {
  const key = await derive(password, salt, 32, settings);
  return salt + ":" + key.toString("hex");
}

export async function matchesPassword(account, user, password) {
  if (typeof password !== "string" || !password || password.length > 256) return false;
  // Migrate existing staff on their first password change.
  if (!account.revision) return user.password === password;
  const candidate = await passwordHash(password, account.hash.split(":")[0]);
  return timingSafeEqual(Buffer.from(candidate), Buffer.from(account.hash));
}

export function codeHash(code) {
  return createHash("sha256").update(code.trim()).digest("hex");
}

export function newCodes() {
  return Array.from({ length: 8 }, () => randomBytes(18).toString("hex"));
}

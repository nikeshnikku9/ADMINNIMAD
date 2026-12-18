import { findUser, AUTH_COOKIE } from "./session.js";
import { codeHash, newCodes, matchesPassword, passwordHash } from "./passwords.js";

function fail(error, status = 400) {
  return Response.json({ error }, { status });
}

export async function updatePassword(req, { getCurrentUser, readAccount, saveAccount }) {
  if (!req.headers.get("content-type")?.startsWith("application/json")) return fail("JSON required");
  try {
    const { action, email, proof, password, generateCodes } = await req.json();
    const reset = action === "reset";
    if (!reset && action !== "change") return fail("Invalid action");
    if (typeof password !== "string" || password.length < 9 || password.length > 256 || !password.trim())
      return fail("Choose a password between 9 and 256 characters.");
    const session = reset ? null : await getCurrentUser();
    const user = findUser(reset ? email : session?.email);
    const denied = () => fail(reset ? "Invalid email or recovery code." : "Check your current password or sign in again.", 401);
    if (!user || typeof proof !== "string" || !proof || proof.length > 256) return denied();
    const account = await readAccount(user.email);
    let codes = account.codes;
    if (reset) {
      const digest = codeHash(proof);
      if (!codes.includes(digest)) return denied();
      codes = codes.filter(item => item !== digest);
    } else if (session.revision !== account.revision || !await matchesPassword(account, user, proof)) {
      return denied();
    }
    if (await matchesPassword(account, user, password)) return fail("Choose a different password.");
    const issued = !reset && (generateCodes === true || !codes.length) ? newCodes() : [];
    await saveAccount(user.email, account, await passwordHash(password), issued.length ? issued.map(codeHash) : codes);
    return Response.json({ ok: true, codes: issued, remaining: issued.length || codes.length }, {
      headers: {
        "Cache-Control": "no-store",
        "Set-Cookie": AUTH_COOKIE + "=; Path=/; HttpOnly; SameSite=Lax; Max-Age=0",
      },
    });
  } catch {
    return fail("Could not save changes. Sign in again and retry.", 503);
  }
}

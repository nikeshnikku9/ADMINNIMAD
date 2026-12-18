import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createSessionPayload, decodeSession, encodeSession, findUser } from "../lib/session.js";

test("staff login requires configuration and a current signed session", async () => {
  const user = { email: "test@example.invalid", password: randomBytes(32).toString("hex"), role: "billing-staff" };
  delete process.env.ADMIN_USERS_JSON;
  assert.equal(findUser(user.email), undefined);
  process.env.ADMIN_USERS_JSON = JSON.stringify([user]);
  assert.deepEqual(findUser(user.email), user);
  const session = createSessionPayload(user);
  delete process.env.ADMIN_SESSION_SECRET;
  await assert.rejects(encodeSession(session));
  process.env.ADMIN_SESSION_SECRET = randomBytes(32).toString("hex");
  const token = await encodeSession(session);
  assert.deepEqual(await decodeSession(token), session);
  assert.equal(await decodeSession(undefined), null);
  const expired = await encodeSession({ ...session, loggedInAt: new Date(0).toISOString() });
  assert.equal(await decodeSession(expired), null);
  process.env.ADMIN_USERS_JSON = "[]";
  assert.equal(await decodeSession(token), null);
});

import { matchesPassword, passwordHash, newCodes, codeHash } from "../lib/passwords.js";

test("saved passwords supersede the initial credential", async () => {
  const user = { password: randomBytes(16).toString("hex") };
  const next = randomBytes(16).toString("hex");
  const account = { revision: 1, hash: await passwordHash(next) };
  assert.equal(await matchesPassword(account, user, next), true);
  assert.equal(await matchesPassword(account, user, user.password), false);
  const codes = newCodes();
  assert.equal(new Set(codes.map(codeHash)).size, 8);
  assert.equal(codeHash(" " + codes[0]), codeHash(codes[0]));
});

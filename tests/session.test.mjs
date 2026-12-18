import test from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { createSessionPayload, decodeSession, encodeSession, findUserByCredentials } from "../lib/session.js";

test("staff login requires configuration and a current signed session", async () => {
  const user = { email: "test@example.invalid", password: randomBytes(32).toString("hex"), role: "billing-staff" };
  delete process.env.ADMIN_USERS_JSON;
  assert.equal(findUserByCredentials(user.email, user.password), undefined);
  process.env.ADMIN_USERS_JSON = JSON.stringify([user]);
  assert.deepEqual(findUserByCredentials(user.email, user.password), user);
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

import { test } from "node:test";
import assert from "node:assert/strict";
import { randomBytes } from "node:crypto";
import { updatePassword } from "../lib/update-password.js";
import * as passwords from "../lib/passwords.js";

// Exercise both modes with an isolated staff record, without touching production.
test("password change, session expiry and single-use recovery", async () => {
  const email = "staff@example.invalid";
  const secret = () => randomBytes(24).toString("hex");
  const initial = secret(), changed = secret(), reset = secret();
  const user = { email, password: initial, role: "super-admin" };
  process.env.ADMIN_USERS_JSON = JSON.stringify([user]);
  let account = { revision: 0, codes: [] };
  const readAccount = async () => account;
  const saveAccount = async (_, previous, hash, codes) => {
    assert.equal(previous.revision, account.revision);
    account = { revision: previous.revision + 1, hash, codes };
  };
  const submit = (action, proof, password) => updatePassword(
    new Request("https://example.invalid", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ action, proof, password, email }),
    }),
    { readAccount, saveAccount, getCurrentUser: async () => ({ email, revision: 0 }) },
  );
  const response = await submit("change", initial, changed);
  assert.equal(response.status, 200);
  const { codes } = await response.json();
  assert.equal(codes.length, 8);
  assert.equal((await submit("change", changed, reset)).status, 401);
  assert.equal((await submit("reset", codes[0], reset)).status, 200);
  assert.equal((await submit("reset", codes[0], changed)).status, 401);
  assert.equal(account.codes.length, 7);
  assert.equal(await passwords.matchesPassword(account, user, reset), true);
});

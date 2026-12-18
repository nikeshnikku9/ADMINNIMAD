import { decodeSession } from "./session";
import { readAccount } from "./accounts";

export async function currentSession(cookie) {
  const session = await decodeSession(cookie);
  if (!session) return null;
  const account = await readAccount(session.email);
  return session.revision === account.revision ? session : null;
}

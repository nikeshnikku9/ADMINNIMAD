import { currentSession } from "@/lib/current-session";
import { cookies } from "next/headers";
import { AUTH_COOKIE } from "./session";

export async function denyUnless(permission) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Sign in required" }, { status: 401 });
  if (!hasPermission(user, permission)) return Response.json({ error: "Access denied" }, { status: 403 });
}

export function getCurrentUser() {
  const cookieStore = cookies();
  const cookie = cookieStore.get(AUTH_COOKIE);
  return currentSession(cookie?.value);
}

export function hasPermission(user, permission) {
  return Boolean(user?.permissions?.includes(permission));
}

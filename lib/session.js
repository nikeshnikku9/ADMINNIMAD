export const AUTH_COOKIE = "nimad_admin_session";

export const roleLabels = {
  "super-admin": "Super Admin",
  "inventory-staff": "Inventory Staff",
  "billing-staff": "Billing Staff",
};

export const rolePermissions = {
  "super-admin": ["dashboard", "inventory", "billing", "products", "users", "exports"],
  "inventory-staff": ["dashboard", "inventory", "products", "exports"],
  "billing-staff": ["dashboard", "billing", "inventory"],
};

function getEnvUsers() {
  if (!process.env.ADMIN_USERS_JSON) {
    return [];
  }

  try {
    const users = JSON.parse(process.env.ADMIN_USERS_JSON);
    return Array.isArray(users) && users.length > 0 ? users : [];
  } catch {
    return [];
  }
}

export function findUserByCredentials(email, password) {
  if (typeof email !== "string" || typeof password !== "string" || !email || !password) return null;
  const users = getEnvUsers();

  return users.find(
    (user) =>
      user && Object.hasOwn(rolePermissions, user.role) && typeof user.email === "string" && user.email.toLowerCase() === String(email).toLowerCase() &&
      user.password === password
  );
}

export function createSessionPayload(user) {
  return {
    name: user.name,
    email: user.email,
    role: user.role,
    permissions: rolePermissions[user.role] || [],
    loggedInAt: new Date().toISOString(),
  };
}


const utf8 = new TextEncoder();
async function signingKey() {
  const secret = process.env.ADMIN_SESSION_SECRET;
  if (!secret || secret.length < 32) throw new Error("Missing admin configuration");
  return crypto.subtle.importKey("raw", utf8.encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign", "verify"]);
}

export async function encodeSession(session) {
  const data = encodeURIComponent(JSON.stringify(session));
  const signature = await crypto.subtle.sign("HMAC", await signingKey(), utf8.encode(data));
  return data + "|" + btoa(String.fromCharCode(...new Uint8Array(signature)));
}

export async function decodeSession(value) {
  if (!value) return null;
  try {
    const [data, signature] = value.split("|");
    const bytes = Uint8Array.from(atob(signature), c => c.charCodeAt(0));
    if (!await crypto.subtle.verify("HMAC", await signingKey(), bytes, utf8.encode(data))) return null;
    const session = JSON.parse(decodeURIComponent(data));
    const age = Date.now() - Date.parse(session.loggedInAt);
    if (!(age >= 0 && age < 43200000)) return null;
    const user = getEnvUsers().find(u => u?.email === session.email && u.role === session.role);
    return user ? { ...createSessionPayload(user), loggedInAt: session.loggedInAt } : null;
  } catch {
    return null;
  }
}

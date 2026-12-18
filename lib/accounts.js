import { unstable_noStore as noStore } from "next/cache";
import { get, put, list } from "@vercel/blob";

function path(email) {
  return "staff/" + encodeURIComponent(email.toLowerCase()) + ".json";
}

export async function readAccount(email) {
  noStore();
  const key = path(email);
  const options = { access: "private", useCache: false };
  // The percent sign in the stored key must also be escaped in a request URL.
  let file = await get(encodeURI(key), options);
  if (!file) {
    const result = await list({ prefix: key, limit: 1 });
    const existing = result.blobs.find(item => item.pathname === key);
    if (!existing) {
      file = await get(key, options);
      if (!file) return { revision: 0, codes: [] };
    } else {
      file = await get(existing.url, options);
    }
    if (!file) throw new Error("Account unavailable");
  }
  const data = await new Response(file.stream).json();
  if (!file.blob.etag || !data.hash || !data.revision) throw new Error("Invalid account");
  return { ...data, etag: file.blob.etag };
}

export async function saveAccount(email, previous, hash, codes) {
  const body = JSON.stringify({ revision: previous.revision + 1, hash, codes });
  await put(path(email), body, {
    access: "private",
    addRandomSuffix: false,
    contentType: "application/json",
    ...(previous.etag ? { allowOverwrite: true, ifMatch: previous.etag } : {}),
  });
}

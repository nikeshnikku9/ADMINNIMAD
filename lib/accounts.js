import { get, put } from "@vercel/blob";

function path(email) {
  return "staff/" + encodeURIComponent(email.toLowerCase()) + ".json";
}

export async function readAccount(email) {
  const file = await get(path(email), { access: "private", useCache: false });
  if (!file) return { revision: 0, codes: [] };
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

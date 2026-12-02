const encoder = new TextEncoder();
export const ADMIN_SESSION_COOKIE = "aanand_admin_session";

function encodeBase64Url(value: Uint8Array) {
  let binary = "";
  for (const byte of value) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

function decodeBase64Url(value: string) {
  const base64 = value.replace(/-/g, "+").replace(/_/g, "/");
  const binary = atob(base64.padEnd(Math.ceil(base64.length / 4) * 4, "="));
  return Uint8Array.from(binary, (char) => char.charCodeAt(0));
}

async function getSigningKey(secret: string) {
  return crypto.subtle.importKey(
    "raw",
    encoder.encode(secret),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"],
  );
}

export async function createAdminSessionToken(adminId: string, secret: string, now = Date.now()) {
  if (secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  const payload = encodeBase64Url(encoder.encode(JSON.stringify({ sub: adminId, exp: Math.floor(now / 1000) + 60 * 60 * 12 })));
  const signature = await crypto.subtle.sign("HMAC", await getSigningKey(secret), encoder.encode(payload));
  return `${payload}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export async function verifyAdminSessionToken(token: string | undefined, secret: string | undefined, now = Date.now()) {
  if (!token || !secret || secret.length < 32) return null;
  const [payload, signature, extra] = token.split(".");
  if (!payload || !signature || extra) return null;

  try {
    const valid = await crypto.subtle.verify(
      "HMAC",
      await getSigningKey(secret),
      decodeBase64Url(signature),
      encoder.encode(payload),
    );
    if (!valid) return null;
    const value = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload))) as { sub?: unknown; exp?: unknown };
    if (typeof value.sub !== "string" || typeof value.exp !== "number" || value.exp <= Math.floor(now / 1000)) return null;
    return { adminId: value.sub, expiresAt: value.exp };
  } catch {
    return null;
  }
}

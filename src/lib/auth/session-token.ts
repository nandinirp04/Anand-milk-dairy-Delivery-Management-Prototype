const encoder = new TextEncoder();
export const ADMIN_SESSION_COOKIE = "aanand_admin_session";
export const DRIVER_SESSION_COOKIE = "aanand_driver_session";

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

async function createSessionToken(userId: string, sessionId: string, userType: "ADMIN" | "DRIVER", secret: string, now = Date.now()) {
  if (secret.length < 32) throw new Error("SESSION_SECRET must be at least 32 characters.");
  const payload = encodeBase64Url(encoder.encode(JSON.stringify({ sub: userId, sid: sessionId, typ: userType, exp: Math.floor(now / 1000) + 60 * 60 * 12 })));
  const signature = await crypto.subtle.sign("HMAC", await getSigningKey(secret), encoder.encode(payload));
  return `${payload}.${encodeBase64Url(new Uint8Array(signature))}`;
}

export const createAdminSessionToken = (adminId: string, sessionId: string, secret: string, now = Date.now()) =>
  createSessionToken(adminId, sessionId, "ADMIN", secret, now);

export const createDriverSessionToken = (driverId: string, sessionId: string, secret: string, now = Date.now()) =>
  createSessionToken(driverId, sessionId, "DRIVER", secret, now);

async function verifySessionToken(token: string | undefined, secret: string | undefined, userType: "ADMIN" | "DRIVER", now = Date.now()) {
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
    const value = JSON.parse(new TextDecoder().decode(decodeBase64Url(payload))) as { sub?: unknown; sid?: unknown; typ?: unknown; exp?: unknown };
    if (value.typ !== userType || typeof value.sub !== "string" || typeof value.sid !== "string" || typeof value.exp !== "number" || value.exp <= Math.floor(now / 1000)) return null;
    return { userId: value.sub, sessionId: value.sid, expiresAt: value.exp };
  } catch {
    return null;
  }
}

export async function verifyAdminSessionToken(token: string | undefined, secret: string | undefined, now = Date.now()) {
  const session = await verifySessionToken(token, secret, "ADMIN", now);
  return session ? { adminId: session.userId, sessionId: session.sessionId, expiresAt: session.expiresAt } : null;
}

export async function verifyDriverSessionToken(token: string | undefined, secret: string | undefined, now = Date.now()) {
  const session = await verifySessionToken(token, secret, "DRIVER", now);
  return session ? { driverId: session.userId, sessionId: session.sessionId, expiresAt: session.expiresAt } : null;
}

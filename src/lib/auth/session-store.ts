import { createHash, randomUUID } from "node:crypto";
import { prisma } from "@/src/infrastructure/database/prisma";

export type StoredSessionType = "ADMIN" | "DRIVER";

export function hashSessionToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export function createSessionId() {
  return randomUUID();
}

export async function createStoredSession(sessionId: string, userId: string, userType: StoredSessionType, token: string, expiresAt: Date) {
  await prisma.userSession.create({ data: { id: sessionId, userId, userType, tokenHash: hashSessionToken(token), expiresAt } });
}

export async function storedSessionIsActive(sessionId: string, userId: string, userType: StoredSessionType, token: string) {
  const session = await prisma.userSession.findUnique({ where: { id: sessionId }, select: { userId: true, userType: true, tokenHash: true, expiresAt: true, revokedAt: true } });
  return Boolean(session && session.userId === userId && session.userType === userType && session.tokenHash === hashSessionToken(token) && !session.revokedAt && session.expiresAt.getTime() > Date.now());
}

export async function revokeStoredSession(token: string | undefined) {
  if (!token) return;
  await prisma.userSession.updateMany({ where: { tokenHash: hashSessionToken(token), revokedAt: null }, data: { revokedAt: new Date() } });
}

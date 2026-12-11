import crypto from "node:crypto";

interface RefreshTokenRecord {
  userId: string;
  role: string;
  expiresAt: number;
  revoked: boolean;
}

const REFRESH_TTL_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const MAX_TOKENS = 10000;
const tokenStore = new Map<string, RefreshTokenRecord>();

export function issueRefreshToken(userId: string, role: string): string {
  if (tokenStore.size >= MAX_TOKENS) {
    const oldestKey = tokenStore.keys().next().value;
    if (oldestKey) tokenStore.delete(oldestKey);
  }
  const token = crypto.randomBytes(32).toString("hex");
  tokenStore.set(token, {
    userId,
    role,
    expiresAt: Date.now() + REFRESH_TTL_MS,
    revoked: false,
  });
  return token;
}

export function rotateRefreshToken(
  token: string
): { valid: true; newToken: string; userId: string; role: string } | { valid: false; reason: string } {
  const record = tokenStore.get(token);
  if (!record) {
    return { valid: false, reason: "Invalid refresh token" };
  }
  if (record.revoked) {
    // Reuse detected: revoke all tokens for this user
    revokeAllUserTokens(record.userId);
    return { valid: false, reason: "Refresh token reuse detected; all sessions revoked" };
  }
  if (record.expiresAt < Date.now()) {
    tokenStore.delete(token);
    return { valid: false, reason: "Refresh token expired" };
  }

  record.revoked = true;
  const newToken = issueRefreshToken(record.userId, record.role);
  return { valid: true, newToken, userId: record.userId, role: record.role };
}

export function revokeRefreshToken(token: string): boolean {
  const record = tokenStore.get(token);
  if (!record) return false;
  record.revoked = true;
  return true;
}

export function revokeAllUserTokens(userId: string): void {
  for (const record of tokenStore.values()) {
    if (record.userId === userId) {
      record.revoked = true;
    }
  }
}

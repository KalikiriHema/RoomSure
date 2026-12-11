import crypto from "node:crypto";
import fs from "node:fs";
import path from "node:path";

interface ResetTokenRecord {
  email: string;
  tokenHash: string;
  expiresAt: number;
}

const RESET_TTL_MS = 15 * 60 * 1000; // 15 minutes
const resetTokens = new Map<string, ResetTokenRecord>();
const seekerPasswords = new Map<string, string>(); // email -> scrypt hash

export function hashPassword(password: string): string {
  const salt = crypto.randomBytes(16).toString("hex");
  const derived = crypto.scryptSync(password, salt, 64).toString("hex");
  return `${salt}:${derived}`;
}

export function verifyPassword(password: string, stored: string): boolean {
  const [salt, key] = stored.split(":");
  if (!salt || !key) return false;
  const derived = crypto.scryptSync(password, salt, 64);
  const keyBuf = Buffer.from(key, "hex");
  return keyBuf.length === derived.length && crypto.timingSafeEqual(keyBuf, derived);
}

export function createPasswordResetToken(email: string): string {
  const rawToken = crypto.randomBytes(32).toString("hex");
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  resetTokens.set(tokenHash, {
    email: email.toLowerCase().trim(),
    tokenHash,
    expiresAt: Date.now() + RESET_TTL_MS,
  });
  return rawToken;
}

export function consumePasswordResetToken(rawToken: string, newPassword: string): boolean {
  const tokenHash = crypto.createHash("sha256").update(rawToken).digest("hex");
  const record = resetTokens.get(tokenHash);
  if (!record || record.expiresAt < Date.now()) {
    resetTokens.delete(tokenHash);
    return false;
  }
  resetTokens.delete(tokenHash);
  const newHash = hashPassword(newPassword);
  seekerPasswords.set(record.email, newHash);

  // Also update passwordHash in .roomsure-local-users.json if present
  try {
    const file = path.join(process.cwd(), ".roomsure-local-users.json");
    if (fs.existsSync(file)) {
      const users = JSON.parse(fs.readFileSync(file, "utf8")) as Record<
        string,
        { email?: string; passwordHash?: string }
      >;
      let updated = false;
      for (const user of Object.values(users)) {
        if (user.email?.toLowerCase() === record.email) {
          user.passwordHash = newHash;
          updated = true;
        }
      }
      if (updated) {
        fs.writeFileSync(file, JSON.stringify(users, null, 2), "utf8");
      }
    }
  } catch {
    // Ignore local file errors
  }

  return true;
}

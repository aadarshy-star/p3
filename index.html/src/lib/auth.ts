import { db } from "@/db";
import { users, type User } from "@/db/schema";
import { eq } from "drizzle-orm";
import { createHmac, createHash } from "crypto";

const SECRET =
  process.env.AUTH_SECRET ||
  "mech-master-dev-secret-change-me-9f8e7d6c5b4a3210";

export const SESSION_COOKIE = "mm_session";
const MAX_AGE = 60 * 60 * 24 * 30; // 30 days

export function signToken(payload: string): string {
  const signature = createHmac("sha256", SECRET).update(payload).digest("hex");
  return `${payload}.${signature}`;
}

export function verifyToken(token: string): string | null {
  const idx = token.lastIndexOf(".");
  if (idx === -1) return null;
  const payload = token.slice(0, idx);
  const signature = token.slice(idx + 1);
  const expected = createHmac("sha256", SECRET).update(payload).digest("hex");
  const a = Buffer.from(signature);
  const b = Buffer.from(expected);
  if (a.length !== b.length) return null;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  if (diff !== 0) return null;
  return payload;
}

export function hashPassword(password: string): Promise<string> {
  // Use bcrypt if available, fall back to sha256 (still salted) for portability
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const bcrypt = require("bcryptjs");
    return bcrypt.hash(password, 10);
  } catch {
    const salt = createHash("sha256").update(SECRET).digest("hex").slice(0, 16);
    return Promise.resolve(
      "sha256$" + salt + "$" + createHash("sha256").update(salt + password).digest("hex")
    );
  }
}

export async function verifyPassword(password: string, hash: string): Promise<boolean> {
  if (hash.startsWith("sha256$")) {
    const [, salt, expected] = hash.split("$");
    const actual = createHash("sha256").update(salt + password).digest("hex");
    return actual === expected;
  }
  try {
    // eslint-disable-next-line @typescript-eslint/no-var-requires
    const bcrypt = require("bcryptjs");
    return await bcrypt.compare(password, hash);
  } catch {
    return false;
  }
}

export async function createSessionToken(userId: number): Promise<string> {
  const id = String(userId);
  const payload = Buffer.from(JSON.stringify({ uid: id, iat: Date.now() })).toString("base64");
  return signToken(payload);
}

export async function getSessionUser(token: string | undefined): Promise<User | null> {
  if (!token) return null;
  const valid = verifyToken(token);
  if (!valid) return null;
  try {
    const parsed = JSON.parse(Buffer.from(valid, "base64").toString("utf8"));
    const uid = parseInt(parsed.uid, 10);
    if (!uid) return null;
    const rows = await db.select().from(users).where(eq(users.id, uid)).limit(1);
    return rows[0] ?? null;
  } catch {
    return null;
  }
}

export const sessionCookieOptions = {
  httpOnly: true,
  sameSite: "lax" as const,
  secure: process.env.NODE_ENV === "production",
  path: "/",
  maxAge: MAX_AGE,
};

export function requireAdmin(user: User | null): boolean {
  return !!user && user.role === "admin";
}

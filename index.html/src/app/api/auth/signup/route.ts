import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { hashPassword, createSessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

function validateEmail(email: string): boolean {
  return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export async function POST(req: Request) {
  const body = await req.json();
  const name = String(body.name || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const mobile = String(body.mobile || "").trim();
  const password = String(body.password || "");

  if (!name || name.length < 2) {
    return Response.json({ error: "Please enter your name" }, { status: 400 });
  }
  if (!validateEmail(email)) {
    return Response.json({ error: "Please enter a valid email" }, { status: 400 });
  }
  if (!mobile || mobile.length < 10) {
    return Response.json({ error: "Please enter a valid mobile number" }, { status: 400 });
  }
  if (password.length < 6) {
    return Response.json({ error: "Password must be at least 6 characters" }, { status: 400 });
  }

  const existing = await db.select().from(users).where(eq(users.email, email)).limit(1);
  if (existing.length > 0) {
    return Response.json({ error: "An account with this email already exists" }, { status: 409 });
  }

  const passwordHash = await hashPassword(password);
  const [row] = await db
    .insert(users)
    .values({ name, email, mobile, passwordHash, role: "customer" })
    .returning();

  const token = await createSessionToken(row.id);
  const res = Response.json({
    user: { id: row.id, name: row.name, email: row.email, role: row.role },
  });
  res.headers.set(
    "Set-Cookie",
    `mm_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=2592000`
  );
  return res;
}

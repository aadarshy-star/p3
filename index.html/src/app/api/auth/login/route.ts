import { db } from "@/db";
import { users } from "@/db/schema";
import { eq } from "drizzle-orm";
import { verifyPassword, createSessionToken } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function POST(req: Request) {
  const body = await req.json();
  const email = String(body.email || "").trim().toLowerCase();
  const password = String(body.password || "");

  if (!email || !password) {
    return Response.json({ error: "Email and password are required" }, { status: 400 });
  }

  const rows = await db.select().from(users).where(eq(users.email, email)).limit(1);
  const user = rows[0];
  if (!user) {
    return Response.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const valid = await verifyPassword(password, user.passwordHash);
  if (!valid) {
    return Response.json({ error: "Invalid email or password" }, { status: 401 });
  }

  const token = await createSessionToken(user.id);
  const remember = body.remember === true;
  const maxAge = remember ? 2592000 : 86400;

  const res = Response.json({
    user: { id: user.id, name: user.name, email: user.email, role: user.role },
  });
  res.headers.set(
    "Set-Cookie",
    `mm_session=${token}; Path=/; HttpOnly; SameSite=Lax; Max-Age=${maxAge}`
  );
  return res;
}

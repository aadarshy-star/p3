import { db } from "@/db";
import { users, quotations, calculations, materials } from "@/db/schema";
import { eq, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!requireAdmin(user)) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const [userCount] = await db.select({ count: sql<number>`count(*)::int` }).from(users);
  const [quoteCount] = await db.select({ count: sql<number>`count(*)::int` }).from(quotations);
  const [pendingCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(quotations)
    .where(eq(quotations.status, "pending"));
  const [calcCount] = await db.select({ count: sql<number>`count(*)::int` }).from(calculations);
  const [matCount] = await db
    .select({ count: sql<number>`count(*)::int` })
    .from(materials)
    .where(eq(materials.active, true));

  return Response.json({
    users: userCount?.count ?? 0,
    quotations: quoteCount?.count ?? 0,
    pending: pendingCount?.count ?? 0,
    calculations: calcCount?.count ?? 0,
    materials: matCount?.count ?? 0,
  });
}

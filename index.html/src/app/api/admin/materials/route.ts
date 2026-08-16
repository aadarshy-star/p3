import { db } from "@/db";
import { materials } from "@/db/schema";
import { asc } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const user = await getCurrentUser();
  if (!requireAdmin(user)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const rows = await db.select().from(materials).orderBy(asc(materials.id));
  return Response.json(rows);
}

import { db } from "@/db";
import { materials } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET() {
  const rows = await db.select().from(materials).where(eq(materials.active, true)).orderBy(asc(materials.id));
  return Response.json(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!requireAdmin(user)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const body = await req.json();
  const name = String(body.name || "").trim();
  const density = Number(body.density);
  const pricePerKg = Number(body.pricePerKg);
  const machiningRate = Number(body.machiningRate);
  if (!name || !Number.isFinite(density) || !Number.isFinite(pricePerKg) || !Number.isFinite(machiningRate)) {
    return Response.json({ error: "Invalid material data" }, { status: 400 });
  }
  const [row] = await db
    .insert(materials)
    .values({
      name,
      density,
      pricePerKg,
      machiningRate,
      setupCost: Number(body.setupCost) || 0,
      finishingCost: Number(body.finishingCost) || 0,
      wastagePercent: Number(body.wastagePercent) ?? 5,
      active: body.active !== false,
      custom: Boolean(body.custom),
    })
    .returning();
  return Response.json(row, { status: 201 });
}

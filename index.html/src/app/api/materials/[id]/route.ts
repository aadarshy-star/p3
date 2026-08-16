import { db } from "@/db";
import { materials } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function PUT(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!requireAdmin(user)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const body = await req.json();
  const patch: Record<string, unknown> = {};
  if (body.name !== undefined) patch.name = String(body.name).trim();
  if (body.density !== undefined) patch.density = Number(body.density);
  if (body.pricePerKg !== undefined) patch.pricePerKg = Number(body.pricePerKg);
  if (body.machiningRate !== undefined) patch.machiningRate = Number(body.machiningRate);
  if (body.setupCost !== undefined) patch.setupCost = Number(body.setupCost);
  if (body.finishingCost !== undefined) patch.finishingCost = Number(body.finishingCost);
  if (body.wastagePercent !== undefined) patch.wastagePercent = Number(body.wastagePercent);
  if (body.active !== undefined) patch.active = Boolean(body.active);

  const [row] = await db
    .update(materials)
    .set(patch)
    .where(eq(materials.id, Number(id)))
    .returning();
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(row);
}

export async function DELETE(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!requireAdmin(user)) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;
  const [row] = await db
    .update(materials)
    .set({ active: false })
    .where(eq(materials.id, Number(id)))
    .returning();
  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json({ ok: true });
}

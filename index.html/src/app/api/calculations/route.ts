import { db } from "@/db";
import { calculations } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  const all = url.searchParams.get("all") === "1";

  let rows;
  if (all && requireAdmin(user)) {
    rows = await db.select().from(calculations).orderBy(desc(calculations.createdAt)).limit(200);
  } else {
    rows = await db
      .select()
      .from(calculations)
      .where(eq(calculations.userId, user.id))
      .orderBy(desc(calculations.createdAt))
      .limit(200);
  }
  return Response.json(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const body = await req.json();

  // Allow saving without login too, but attach user if present
  const values = {
    userId: user?.id ?? null,
    materialName: String(body.materialName || ""),
    shape: String(body.shape || ""),
    dimensions: JSON.stringify(body.dimensions || {}),
    volumeCm3: Number(body.volumeCm3) || 0,
    weightPerPieceKg: Number(body.weightPerPieceKg) || 0,
    quantity: Math.max(1, Math.floor(Number(body.quantity) || 1)),
    totalWeightKg: Number(body.totalWeightKg) || 0,
    materialCost: Number(body.materialCost) || 0,
    wastageCost: Number(body.wastageCost) || 0,
    machiningCost: Number(body.machiningCost) || 0,
    setupCost: Number(body.setupCost) || 0,
    finishingCost: Number(body.finishingCost) || 0,
    pricePerPiece: Number(body.pricePerPiece) || 0,
    totalPrice: Number(body.totalPrice) || 0,
  };

  const [row] = await db.insert(calculations).values(values).returning();
  return Response.json(row, { status: 201 });
}

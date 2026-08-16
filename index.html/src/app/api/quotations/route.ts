import { db } from "@/db";
import { quotations } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export function generateQuotationNumber(): string {
  const now = new Date();
  const yy = String(now.getFullYear()).slice(-2);
  const mm = String(now.getMonth() + 1).padStart(2, "0");
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `MM/${yy}${mm}/${rand}`;
}

export async function GET(req: Request) {
  const user = await getCurrentUser();
  if (!user) {
    return Response.json({ error: "Unauthorized" }, { status: 401 });
  }
  const url = new URL(req.url);
  const all = url.searchParams.get("all") === "1";

  let rows;
  if (all && requireAdmin(user)) {
    rows = await db.select().from(quotations).orderBy(desc(quotations.createdAt)).limit(500);
  } else {
    rows = await db
      .select()
      .from(quotations)
      .where(eq(quotations.userId, user.id))
      .orderBy(desc(quotations.createdAt))
      .limit(500);
  }
  return Response.json(rows);
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  const body = await req.json();

  const customerName = String(body.customerName || "").trim();
  const email = String(body.email || "").trim().toLowerCase();
  const mobile = String(body.mobile || "").trim();

  if (!customerName) return Response.json({ error: "Customer name is required" }, { status: 400 });
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    return Response.json({ error: "Valid email is required" }, { status: 400 });
  if (!mobile || mobile.length < 10)
    return Response.json({ error: "Valid mobile number is required" }, { status: 400 });
  if (!body.material || !body.shape)
    return Response.json({ error: "Material and shape are required" }, { status: 400 });

  const quotationNumber = generateQuotationNumber();

  const [row] = await db
    .insert(quotations)
    .values({
      quotationNumber,
      userId: user?.id ?? null,
      customerName,
      companyName: String(body.companyName || ""),
      mobile,
      email,
      address: String(body.address || ""),
      material: String(body.material),
      shape: String(body.shape),
      dimensions: JSON.stringify(body.dimensions || {}),
      quantity: Math.max(1, Math.floor(Number(body.quantity) || 1)),
      weightKg: Number(body.weightKg) || 0,
      materialCost: Number(body.materialCost) || 0,
      machiningCost: Number(body.machiningCost) || 0,
      setupCost: Number(body.setupCost) || 0,
      finishingCost: Number(body.finishingCost) || 0,
      otherCharges: Number(body.otherCharges) || 0,
      taxPercent: Number(body.taxPercent) ?? 18,
      estimatedTotal: Number(body.estimatedTotal) || body.totalPrice || 0,
      requiredDate: String(body.requiredDate || ""),
      surfaceFinish: String(body.surfaceFinish || ""),
      tolerance: String(body.tolerance || ""),
      additionalRequirements: String(body.additionalRequirements || ""),
      status: "pending",
    })
    .returning();

  return Response.json(row, { status: 201 });
}

import { db } from "@/db";
import { quotations, files } from "@/db/schema";
import { and, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const qid = Number(id);

  const isAdmin = requireAdmin(user);
  const rows = isAdmin
    ? await db.select().from(quotations).where(eq(quotations.id, qid)).limit(1)
    : await db
        .select()
        .from(quotations)
        .where(and(eq(quotations.id, qid), eq(quotations.userId, user.id)))
        .limit(1);

  const q = rows[0];
  if (!q) return Response.json({ error: "Not found" }, { status: 404 });

  const fileRows = await db.select().from(files).where(eq(files.quotationId, qid));
  return Response.json({ ...q, files: fileRows });
}

export async function PATCH(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!requireAdmin(user)) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const body = await req.json();

  const patch: Record<string, unknown> = {};
  if (body.status !== undefined) {
    const valid = ["pending", "under_review", "quoted", "accepted", "rejected", "completed"];
    if (!valid.includes(body.status))
      return Response.json({ error: "Invalid status" }, { status: 400 });
    patch.status = body.status;
  }
  if (body.finalPrice !== undefined) {
    const p = Number(body.finalPrice);
    if (!Number.isFinite(p) || p < 0)
      return Response.json({ error: "Invalid final price" }, { status: 400 });
    patch.finalPrice = p;
  }
  if (body.taxPercent !== undefined) patch.taxPercent = Number(body.taxPercent);

  const [row] = await db
    .update(quotations)
    .set({ ...patch, updatedAt: new Date() })
    .where(eq(quotations.id, Number(id)))
    .returning();

  if (!row) return Response.json({ error: "Not found" }, { status: 404 });
  return Response.json(row);
}

import { db } from "@/db";
import { quotations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";
import { generateQuotationPdf } from "@/lib/pdf";
import { QUOTATION_STATUS_LABELS } from "@/lib/constants";

export const dynamic = "force-dynamic";

function formatDimensions(dimStr: string): string {
  try {
    const d = JSON.parse(dimStr);
    if (typeof d === "object" && d !== null) {
      return Object.entries(d)
        .map(([k, v]) => `${k}: ${v}`)
        .join(" | ");
    }
    return dimStr;
  } catch {
    return dimStr;
  }
}

export async function GET(_req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const qid = Number(id);

  const rows = await db.select().from(quotations).where(eq(quotations.id, qid)).limit(1);
  const q = rows[0];
  if (!q) return Response.json({ error: "Not found" }, { status: 404 });

  const isAdmin = requireAdmin(user);
  if (!isAdmin && q.userId !== user.id) {
    return Response.json({ error: "Not authorized" }, { status: 403 });
  }

  const total = q.estimatedTotal || 0;
  const tax = (total * q.taxPercent) / 100;
  const grandTotal = total + tax;

  const pdf = generateQuotationPdf({
    quotationNumber: q.quotationNumber,
    date: new Date(q.createdAt).toLocaleDateString("en-IN", {
      day: "2-digit",
      month: "short",
      year: "numeric",
    }),
    customerName: q.customerName,
    companyName: q.companyName,
    mobile: q.mobile,
    email: q.email,
    address: q.address,
    material: q.material,
    shape: q.shape,
    dimensions: formatDimensions(q.dimensions),
    quantity: q.quantity,
    weightKg: q.weightKg,
    materialCost: q.materialCost,
    machiningCost: q.machiningCost,
    setupCost: q.setupCost,
    finishingCost: q.finishingCost,
    otherCharges: q.otherCharges,
    taxPercent: q.taxPercent,
    total,
    surfaceFinish: q.surfaceFinish,
    tolerance: q.tolerance,
    delivery: q.requiredDate,
    requirements: q.additionalRequirements,
  });

  const buf = Buffer.from(pdf.output("arraybuffer"));
  return new Response(new Uint8Array(buf), {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Disposition": `inline; filename="${q.quotationNumber.replace(/\//g, "-")}.pdf"`,
      "Cache-Control": "private, no-store",
    },
  });
}

export async function OPTIONS() {
  return Response.json({ label: QUOTATION_STATUS_LABELS });
}

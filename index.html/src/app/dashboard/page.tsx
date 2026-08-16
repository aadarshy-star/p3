import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import CustomerDashboard from "@/components/CustomerDashboard";
import { db } from "@/db";
import { quotations, calculations } from "@/db/schema";
import { desc, eq } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function DashboardPage() {
  const user = await getCurrentUser();
  if (!user) redirect("/signin");
  if (user.role === "admin") redirect("/admin");

  const qRows = await db
    .select()
    .from(quotations)
    .where(eq(quotations.userId, user.id))
    .orderBy(desc(quotations.createdAt))
    .limit(200);

  const cRows = await db
    .select()
    .from(calculations)
    .where(eq(calculations.userId, user.id))
    .orderBy(desc(calculations.createdAt))
    .limit(200);

  const quotationList = qRows.map((q) => ({
    id: q.id,
    quotationNumber: q.quotationNumber,
    material: q.material,
    shape: q.shape,
    quantity: q.quantity,
    weightKg: q.weightKg,
    estimatedTotal: q.estimatedTotal,
    finalPrice: q.finalPrice,
    status: q.status,
    createdAt: q.createdAt.toISOString(),
  }));

  const calculationList = cRows.map((c) => ({
    id: c.id,
    materialName: c.materialName,
    shape: c.shape,
    weightPerPieceKg: c.weightPerPieceKg,
    quantity: c.quantity,
    totalWeightKg: c.totalWeightKg,
    totalPrice: c.totalPrice,
    createdAt: c.createdAt.toISOString(),
  }));

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 pt-28">
        <CustomerDashboard
          user={{ name: user.name, email: user.email, mobile: user.mobile }}
          quotations={quotationList}
          calculations={calculationList}
        />
      </main>
      <Footer />
    </>
  );
}

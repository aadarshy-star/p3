import Navbar from "@/components/Navbar";
import AdminDashboard from "@/components/AdminDashboard";
import { db } from "@/db";
import { users, quotations, calculations, materials } from "@/db/schema";
import { asc, desc, eq, sql } from "drizzle-orm";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";
import { redirect } from "next/navigation";

export const dynamic = "force-dynamic";

export default async function AdminPage() {
  const user = await getCurrentUser();
  if (!requireAdmin(user)) redirect("/signin");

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

  const stats = {
    users: userCount?.count ?? 0,
    quotations: quoteCount?.count ?? 0,
    pending: pendingCount?.count ?? 0,
    calculations: calcCount?.count ?? 0,
    materials: matCount?.count ?? 0,
  };

  const qRows = await db.select().from(quotations).orderBy(desc(quotations.createdAt)).limit(300);
  const custRows = await db.select().from(users).orderBy(asc(users.id)).limit(300);
  const calcRows = await db.select().from(calculations).orderBy(desc(calculations.createdAt)).limit(300);

  const quotationList = qRows.map((q) => ({
    id: q.id,
    quotationNumber: q.quotationNumber,
    customerName: q.customerName,
    companyName: q.companyName,
    mobile: q.mobile,
    email: q.email,
    material: q.material,
    shape: q.shape,
    quantity: q.quantity,
    weightKg: q.weightKg,
    estimatedTotal: q.estimatedTotal,
    finalPrice: q.finalPrice,
    status: q.status,
    createdAt: q.createdAt.toISOString(),
  }));

  const customerList = custRows.map((c) => ({
    id: c.id,
    name: c.name,
    email: c.email,
    mobile: c.mobile,
    role: c.role,
    createdAt: c.createdAt.toISOString(),
  }));

  const calcList = calcRows.map((c) => ({
    id: c.id,
    materialName: c.materialName,
    shape: c.shape,
    totalWeightKg: c.totalWeightKg,
    quantity: c.quantity,
    totalPrice: c.totalPrice,
    createdAt: c.createdAt.toISOString(),
  }));

  return (
    <>
      <Navbar />
      <main className="min-h-screen bg-slate-50 pt-28">
        <AdminDashboard
          stats={stats}
          quotations={quotationList}
          customers={customerList}
          calculations={calcList}
        />
      </main>
    </>
  );
}

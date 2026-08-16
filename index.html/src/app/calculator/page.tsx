import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Calculator from "@/components/Calculator";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { asc, eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export default async function CalculatorPage() {
  const rows = await db
    .select()
    .from(materials)
    .where(eq(materials.active, true))
    .orderBy(asc(materials.id));

  const materialList = rows.map((m) => ({
    id: m.id,
    name: m.name,
    density: m.density,
    pricePerKg: m.pricePerKg,
    machiningRate: m.machiningRate,
    setupCost: m.setupCost,
    finishingCost: m.finishingCost,
    wastagePercent: m.wastagePercent,
    custom: m.custom,
  }));

  return (
    <>
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-[#0b1220] pb-16 pt-40">
          <div className="grid-bg-dark absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-7xl px-6">
            <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-400">
              Advanced Engineering Tool
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-white md:text-5xl">
              Weight, Dimension &amp; Price Calculator
            </h1>
            <p className="mt-4 max-w-2xl text-slate-300">
              Select a material and shape, enter dimensions and quantity to instantly calculate
              volume, weight and estimated machining price in Indian Rupees.
            </p>
          </div>
        </section>

        <section className="bg-slate-50 py-12">
          <div className="mx-auto max-w-7xl px-6">
            <Calculator initialMaterials={materialList} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

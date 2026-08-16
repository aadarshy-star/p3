import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { QuotationFormWrapper } from "@/components/QuotationForm";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { asc, eq } from "drizzle-orm";
import Link from "next/link";

export const dynamic = "force-dynamic";

export default async function QuotationPage() {
  const rows = await db
    .select()
    .from(materials)
    .where(eq(materials.active, true))
    .orderBy(asc(materials.id));

  const materialList = rows.map((m) => ({ id: m.id, name: m.name }));

  return (
    <>
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-[#0b1220] pb-16 pt-40">
          <div className="grid-bg-dark absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-7xl px-6">
            <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-400">
              Request a Quotation
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-white md:text-5xl">
              Get a Professional Quotation
            </h1>
            <p className="mt-4 max-w-2xl text-slate-300">
              Fill in your component details and upload your engineering drawing. Our team will
              review it and prepare a professional quotation with a unique quotation number.
            </p>
          </div>
        </section>

        <section className="bg-slate-50 py-12">
          <div className="mx-auto max-w-4xl px-6">
            <div className="mb-6 flex items-center justify-between rounded-xl border border-yellow-400/40 bg-yellow-50 px-4 py-3 text-sm text-yellow-800">
              <span>💡</span>
              <span>
                Already calculated? Continue from the{" "}
                <Link href="/calculator" className="font-semibold underline">
                  Advanced Calculator
                </Link>{" "}
                to auto-fill this form.
              </span>
            </div>
            <QuotationFormWrapper materials={materialList} />
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { SERVICES } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default function ServicesPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-[#0b1220] pb-24 pt-40">
          <div className="grid-bg-dark absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-7xl px-6">
            <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-400">
              Services
            </span>
            <h1 className="mt-2 font-display text-4xl font-bold text-white md:text-5xl">
              Precision Machining Services
            </h1>
            <p className="mt-4 max-w-2xl text-slate-300">
              From VMC milling to custom engineered components, Mech Master delivers precision
              manufacturing for every requirement — machined from your drawings or samples.
            </p>
          </div>
        </section>

        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {SERVICES.map((s) => (
                <div
                  key={s.title}
                  className="card-lift rounded-2xl border border-slate-200 bg-white p-7 shadow-sm hover:border-yellow-400/50"
                >
                  <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-slate-900 text-2xl">
                    <span>{s.icon}</span>
                  </div>
                  <h3 className="font-display text-xl font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-slate-500">{s.desc}</p>
                </div>
              ))}

              {/* Drawing-based highlight card */}
              <div className="rounded-2xl bg-[#0b1220] p-7 text-white shadow-lg sm:col-span-2 lg:col-span-1">
                <div className="mb-5 grid h-14 w-14 place-items-center rounded-2xl bg-yellow-400 text-2xl">
                  📐
                </div>
                <h3 className="font-display text-xl font-semibold">Engineering Drawing Support</h3>
                <p className="mt-3 text-sm leading-relaxed text-slate-300">
                  We manufacture directly from your drawings. Upload PDF, DXF, DWG, STEP or STP files
                  with your quotation request.
                </p>
                <Link
                  href="/quotation"
                  className="mt-5 inline-block rounded-md bg-yellow-400 px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-yellow-300"
                >
                  Submit Drawing →
                </Link>
              </div>
            </div>

            <div className="mt-16 rounded-2xl bg-slate-50 p-8 text-center">
              <h3 className="font-display text-2xl font-bold text-slate-900">
                Not sure about the exact dimensions?
              </h3>
              <p className="mx-auto mt-3 max-w-xl text-slate-600">
                Use our Advanced Weight &amp; Price Calculator to estimate material weight and cost,
                then generate a quotation in a few clicks.
              </p>
              <Link
                href="/calculator"
                className="mt-6 inline-block rounded-md bg-slate-900 px-8 py-4 text-sm font-bold text-white transition hover:bg-slate-800"
              >
                Open Advanced Calculator →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { COMPANY, companyMobileLink } from "@/lib/constants";

export const dynamic = "force-dynamic";

const CAPABILITIES = [
  { title: "VMC Machining", desc: "Multi-axis Vertical Machining Centers for complex milling, drilling, tapping and contouring operations on metal components." },
  { title: "CNC Machining", desc: "Programmed CNC turning and milling delivering repeatable, high-precision results for production and prototype runs." },
  { title: "Precision Components", desc: "Engineering components machined to tight tolerances for aerospace, automotive, robotics and industrial applications." },
  { title: "Drawing-Based Manufacturing", desc: "Direct production from your engineering drawings, CAD models and STEP/DXF/DWG files with material certification." },
];

const QUALITY = [
  "In-process and final dimensional inspection",
  "Micron-level tolerance control",
  "Verified raw material sourcing",
  "Surface finish and hardness checks",
  "Documented quality records per batch",
];

export default function AboutPage() {
  return (
    <>
      <Navbar />
      <main>
        {/* Header */}
        <section className="relative overflow-hidden bg-[#0b1220] pb-20 pt-40">
          <div className="grid-bg-dark absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-7xl px-6">
            <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-400">
              About Us
            </span>
            <h1 className="mt-2 font-display text-4xl font-bold text-white md:text-5xl">
              Precision Engineering, <span className="text-yellow-400">Machined to Perfection</span>
            </h1>
          </div>
        </section>

        {/* Intro */}
        <section className="bg-white py-20">
          <div className="mx-auto grid max-w-7xl items-center gap-12 px-6 lg:grid-cols-2">
            <div className="animate-fade-up">
              <h2 className="font-display text-3xl font-bold text-slate-900">
                Mech Master — Your VMC Machining Partner
              </h2>
              <p className="mt-5 leading-relaxed text-slate-600">
                Mech Master is a specialized VMC/CNC machining company based in the MIDC Industrial
                Area, Rabale, Navi Mumbai. We manufacture precision metal components and engineering
                parts for a wide range of industries, combining advanced machining technology with
                skilled engineering expertise.
              </p>
              <p className="mt-4 leading-relaxed text-slate-600">
                From single prototype components to large production batches, we deliver accurate,
                reliable and quality-focused manufacturing — machined directly from your drawings,
                samples or CAD files.
              </p>
              <div className="mt-8 grid grid-cols-3 gap-4">
                {[
                  ["VMC", "Machining Centers"],
                  ["Tight", "Tolerance Control"],
                  ["Fast", "Turnaround"],
                ].map(([a, b]) => (
                  <div key={a} className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center">
                    <div className="font-display text-2xl font-bold text-slate-900">{a}</div>
                    <div className="text-xs text-slate-500">{b}</div>
                  </div>
                ))}
              </div>
            </div>
            <div className="relative">
              <div className="absolute -inset-3 rounded-3xl border border-yellow-400/30" />
              <img
                src="/images/vmc-machine.jpg"
                alt="VMC machining environment at Mech Master"
                className="relative w-full rounded-3xl object-cover shadow-2xl"
              />
            </div>
          </div>
        </section>

        {/* Capabilities */}
        <section className="bg-slate-50 py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-12 text-center">
              <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-600">
                Our Capabilities
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900">
                What We Can Do For You
              </h2>
            </div>
            <div className="grid gap-5 sm:grid-cols-2">
              {CAPABILITIES.map((c) => (
                <div key={c.title} className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
                  <h3 className="font-display text-lg font-semibold text-slate-900">{c.title}</h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-500">{c.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Quality */}
        <section className="bg-[#0b1220] py-20">
          <div className="mx-auto grid max-w-7xl gap-12 px-6 lg:grid-cols-2">
            <div>
              <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-400">
                Quality Focus
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-white">
                Quality Is Non-Negotiable
              </h2>
              <p className="mt-5 leading-relaxed text-slate-300">
                Every component that leaves our facility undergoes rigorous inspection to ensure it
                meets your drawing specifications precisely. We believe in doing it right the first
                time — every time.
              </p>
            </div>
            <ul className="space-y-3">
              {QUALITY.map((q) => (
                <li key={q} className="flex items-start gap-3 rounded-xl border border-white/10 bg-white/5 p-4 text-sm text-slate-200">
                  <span className="mt-0.5 text-yellow-400">✓</span>
                  {q}
                </li>
              ))}
            </ul>
          </div>
        </section>

        {/* Location / contact */}
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="grid gap-8 md:grid-cols-3">
              <div className="rounded-2xl border border-slate-200 p-6 text-center shadow-sm">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-yellow-400/20 text-xl">📍</div>
                <h3 className="font-display text-base font-semibold text-slate-900">Location</h3>
                <p className="mt-2 text-sm text-slate-500">{COMPANY.address}</p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-6 text-center shadow-sm">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-yellow-400/20 text-xl">📞</div>
                <h3 className="font-display text-base font-semibold text-slate-900">Call Us</h3>
                <p className="mt-2 text-sm text-slate-500">
                  <a href={companyMobileLink} className="font-semibold text-slate-700 hover:text-yellow-600">{COMPANY.mobile}</a>
                </p>
              </div>
              <div className="rounded-2xl border border-slate-200 p-6 text-center shadow-sm">
                <div className="mx-auto mb-3 grid h-12 w-12 place-items-center rounded-full bg-yellow-400/20 text-xl">✉️</div>
                <h3 className="font-display text-base font-semibold text-slate-900">Email</h3>
                <p className="mt-2 text-sm text-slate-500 break-all">
                  <a href={`mailto:${COMPANY.email}`} className="font-semibold text-slate-700 hover:text-yellow-600">{COMPANY.email}</a>
                </p>
              </div>
            </div>
            <div className="mt-10 text-center">
              <Link href="/quotation" className="inline-block rounded-md bg-yellow-400 px-8 py-4 text-sm font-bold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-yellow-300">
                Request a Quotation →
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

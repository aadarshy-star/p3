import Link from "next/link";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import { SERVICES, WHY_US } from "@/lib/constants";

export const dynamic = "force-dynamic";

export default function HomePage() {
  return (
    <>
      <Navbar />
      <main>
        {/* HERO */}
        <section className="relative overflow-hidden bg-[#0b1220]">
          <div className="absolute inset-0">
            <img
              src="/images/hero-cnc.jpg"
              alt="CNC VMC machining"
              className="h-full w-full object-cover opacity-30"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-[#0b1220] via-[#0b1220]/85 to-[#0b1220]/40" />
            <div className="grid-bg-dark absolute inset-0 opacity-40" />
          </div>

          <div className="relative mx-auto max-w-7xl px-6 pb-24 pt-40 md:pb-32 md:pt-48">
            <div className="max-w-3xl animate-fade-up">
              <div className="mb-5 inline-flex items-center gap-2 rounded-full border border-yellow-400/30 bg-yellow-400/10 px-4 py-1.5 text-xs font-semibold text-yellow-400">
                <span className="h-2 w-2 animate-pulse rounded-full bg-yellow-400" />
                VMC • CNC • Precision Machining
              </div>
              <h1 className="font-display text-5xl font-extrabold leading-[1.05] tracking-tight text-white sm:text-6xl md:text-7xl">
                MECH <span className="text-yellow-400">MASTER</span>
              </h1>
              <p className="mt-4 text-xl font-medium text-slate-200 md:text-2xl">
                Precision VMC Machining & Engineering Solutions
              </p>
              <p className="mt-3 flex flex-wrap items-center gap-2 text-sm text-slate-400">
                <span>Accurate</span>
                <span className="text-yellow-400">•</span>
                <span>Reliable</span>
                <span className="text-yellow-400">•</span>
                <span>Precision Manufacturing</span>
              </p>

              <div className="mt-8 flex flex-wrap gap-3">
                <Link
                  href="/quotation"
                  className="rounded-md bg-yellow-400 px-6 py-3.5 text-sm font-bold text-slate-900 shadow-lg shadow-yellow-400/25 transition hover:-translate-y-0.5 hover:bg-yellow-300"
                >
                  Get a Quotation
                </Link>
                <Link
                  href="/calculator"
                  className="rounded-md border border-white/20 bg-white/5 px-6 py-3.5 text-sm font-semibold text-white backdrop-blur transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Advanced Weight & Price Calculator
                </Link>
                <Link
                  href="/contact"
                  className="rounded-md border border-white/20 px-6 py-3.5 text-sm font-semibold text-white transition hover:-translate-y-0.5 hover:bg-white/10"
                >
                  Contact Us
                </Link>
              </div>
            </div>

            {/* Stats strip */}
            <div className="mt-16 grid max-w-3xl grid-cols-2 gap-4 sm:grid-cols-4">
              {[
                ["VMC", "Milling"],
                ["CNC", "Machining"],
                ["Tight", "Tolerances"],
                ["Fast", "Delivery"],
              ].map(([a, b]) => (
                <div key={a} className="rounded-xl border border-white/10 bg-white/5 p-4 text-center backdrop-blur">
                  <div className="font-display text-2xl font-bold text-yellow-400">{a}</div>
                  <div className="text-xs text-slate-400">{b}</div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* SERVICES */}
        <section className="bg-white py-20">
          <div className="mx-auto max-w-7xl px-6">
            <div className="mb-12 text-center">
              <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-600">
                What We Do
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-slate-900 md:text-4xl">
                Our Services
              </h2>
              <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-yellow-400" />
            </div>

            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
              {SERVICES.map((s) => (
                <div
                  key={s.title}
                  className="card-lift group rounded-2xl border border-slate-200 bg-white p-6 shadow-sm hover:border-yellow-400/50 hover:shadow-lg"
                >
                  <div className="mb-4 grid h-12 w-12 place-items-center rounded-xl bg-slate-900 text-2xl transition group-hover:bg-yellow-400">
                    <span>{s.icon}</span>
                  </div>
                  <h3 className="font-display text-lg font-semibold text-slate-900">{s.title}</h3>
                  <p className="mt-2 text-sm text-slate-500">{s.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* WHY CHOOSE */}
        <section className="relative bg-[#0b1220] py-20">
          <div className="grid-bg-dark absolute inset-0 opacity-30" />
          <div className="relative mx-auto max-w-7xl px-6">
            <div className="mb-12 text-center">
              <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-400">
                The Mech Master Difference
              </span>
              <h2 className="mt-2 font-display text-3xl font-bold text-white md:text-4xl">
                Why Choose Mech Master
              </h2>
              <div className="mx-auto mt-3 h-1 w-16 rounded-full bg-yellow-400" />
            </div>

            <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-5">
              {WHY_US.map((w) => (
                <div
                  key={w.title}
                  className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center backdrop-blur transition hover:border-yellow-400/40"
                >
                  <div className="mx-auto mb-4 grid h-14 w-14 place-items-center rounded-full bg-yellow-400/10 text-2xl">
                    {w.icon}
                  </div>
                  <h3 className="font-display text-base font-semibold text-white">{w.title}</h3>
                  <p className="mt-2 text-xs leading-relaxed text-slate-400">{w.desc}</p>
                </div>
              ))}
            </div>

            <div className="mt-12 text-center">
              <Link
                href="/calculator"
                className="inline-block rounded-md bg-yellow-400 px-8 py-4 text-sm font-bold text-slate-900 shadow-lg shadow-yellow-400/20 transition hover:-translate-y-0.5 hover:bg-yellow-300"
              >
                Try the Advanced Calculator →
              </Link>
            </div>
          </div>
        </section>

        {/* CTA */}
        <section className="bg-gradient-to-br from-slate-900 to-slate-800 py-16">
          <div className="mx-auto max-w-4xl px-6 text-center">
            <h2 className="font-display text-3xl font-bold text-white md:text-4xl">
              Have a component to manufacture?
            </h2>
            <p className="mt-3 text-slate-300">
              Send us your drawing and get a professional quotation — fast and accurate.
            </p>
            <div className="mt-6 flex flex-wrap justify-center gap-3">
              <Link
                href="/quotation"
                className="rounded-md bg-yellow-400 px-8 py-4 text-sm font-bold text-slate-900 shadow-lg transition hover:-translate-y-0.5 hover:bg-yellow-300"
              >
                Get Quotation
              </Link>
              <Link
                href="/contact"
                className="rounded-md border border-white/20 px-8 py-4 text-sm font-semibold text-white transition hover:bg-white/10"
              >
                Contact Us
              </Link>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

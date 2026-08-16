import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import Link from "next/link";
import { COMPANY, companyMobileLink } from "@/lib/constants";

export const dynamic = "force-dynamic";

const MAP_EMBED =
  "https://www.google.com/maps?q=MIDC%20Industrial%20Area%2C%20Rabale%2C%20Navi%20Mumbai%2C%20Maharashtra%20400701&output=embed";

export default function ContactPage() {
  return (
    <>
      <Navbar />
      <main>
        <section className="relative overflow-hidden bg-[#0b1220] pb-16 pt-40">
          <div className="grid-bg-dark absolute inset-0 opacity-40" />
          <div className="relative mx-auto max-w-7xl px-6">
            <span className="font-display text-sm font-semibold uppercase tracking-widest text-yellow-400">
              Contact
            </span>
            <h1 className="mt-2 font-display text-3xl font-bold text-white md:text-5xl">
              Get In Touch With <span className="text-yellow-400">Mech Master</span>
            </h1>
          </div>
        </section>

        <section className="bg-white py-16">
          <div className="mx-auto max-w-7xl px-6">
            {/* Company name banner */}
            <div className="mb-10 rounded-2xl bg-gradient-to-r from-slate-900 to-slate-800 p-8 text-center shadow-lg">
              <h2 className="font-display text-4xl font-extrabold text-white">
                MECH <span className="text-yellow-400">MASTER</span>
              </h2>
              <p className="mt-2 text-slate-300">Precision VMC Machining & Engineering Solutions</p>
            </div>

            <div className="grid gap-8 lg:grid-cols-2">
              {/* Contact info */}
              <div className="space-y-5">
                <div className="rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <span className="text-yellow-500">📍</span> Address
                  </h3>
                  <p className="leading-relaxed text-slate-600">{COMPANY.address}</p>
                </div>
                <div className="rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <span className="text-yellow-500">📞</span> Mobile
                  </h3>
                  <p className="text-slate-600">
                    <a href={companyMobileLink} className="font-semibold text-slate-800 hover:text-yellow-600">
                      {COMPANY.mobile}
                    </a>
                  </p>
                </div>
                <div className="rounded-2xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="mb-3 flex items-center gap-2 font-display text-lg font-semibold text-slate-900">
                    <span className="text-yellow-500">✉️</span> Email
                  </h3>
                  <p className="break-all text-slate-600">
                    <a href={`mailto:${COMPANY.email}`} className="font-semibold text-slate-800 hover:text-yellow-600">
                      {COMPANY.email}
                    </a>
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-3">
                  <a
                    href={companyMobileLink}
                    className="rounded-lg bg-slate-900 py-3.5 text-center text-sm font-bold text-white transition hover:bg-slate-800"
                  >
                    📞 Call Now
                  </a>
                  <a
                    href={`mailto:${COMPANY.email}`}
                    className="rounded-lg bg-slate-900 py-3.5 text-center text-sm font-bold text-white transition hover:bg-slate-800"
                  >
                    ✉️ Email Us
                  </a>
                  <Link
                    href="/quotation"
                    className="rounded-lg bg-yellow-400 py-3.5 text-center text-sm font-bold text-slate-900 transition hover:bg-yellow-300"
                  >
                    Get Quotation
                  </Link>
                </div>
              </div>

              {/* Map */}
              <div className="overflow-hidden rounded-2xl border border-slate-200 shadow-sm">
                <iframe
                  src={MAP_EMBED}
                  title="Mech Master location"
                  className="h-full min-h-[420px] w-full"
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                />
              </div>
            </div>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}

import Link from "next/link";
import { COMPANY, companyMobileLink } from "@/lib/constants";

export default function Footer() {
  return (
    <footer className="bg-[#0b1220] text-slate-300">
      <div className="mx-auto grid max-w-7xl gap-10 px-6 py-14 md:grid-cols-2 lg:grid-cols-4">
        <div>
          <div className="flex items-center gap-2.5">
            <div className="grid h-9 w-9 place-items-center rounded-lg bg-yellow-400 text-slate-900">
              <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="3.5" />
                <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
              </svg>
            </div>
            <div>
              <span className="font-display text-lg font-extrabold text-white">
                MECH <span className="text-yellow-400">MASTER</span>
              </span>
            </div>
          </div>
          <p className="mt-4 text-sm leading-relaxed text-slate-400">
            Precision VMC & CNC machining and engineering components manufacturer in Navi Mumbai.
            Accurate • Reliable • Precision Manufacturing.
          </p>
        </div>

        <div>
          <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-white">
            Quick Links
          </h3>
          <ul className="space-y-2.5 text-sm">
            {[
              ["Home", "/"],
              ["About", "/about"],
              ["Services", "/services"],
              ["Advanced Calculator", "/calculator"],
              ["Get Quotation", "/quotation"],
              ["Contact", "/contact"],
            ].map(([label, href]) => (
              <li key={href}>
                <Link href={href} className="text-slate-400 transition hover:text-yellow-400">
                  {label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-white">
            Our Services
          </h3>
          <ul className="space-y-2.5 text-sm text-slate-400">
            <li>VMC Milling</li>
            <li>CNC Machining</li>
            <li>Precision Components</li>
            <li>Metal Plate Machining</li>
            <li>Drilling & Slotting</li>
            <li>Custom Components</li>
          </ul>
        </div>

        <div>
          <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wider text-white">
            Contact
          </h3>
          <ul className="space-y-3 text-sm text-slate-400">
            <li className="flex items-start gap-2">
              <span className="text-yellow-400">📍</span>
              <span>{COMPANY.address}</span>
            </li>
            <li>
              <a href={companyMobileLink} className="flex items-center gap-2 hover:text-yellow-400">
                <span className="text-yellow-400">📞</span> {COMPANY.mobile}
              </a>
            </li>
            <li>
              <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-2 hover:text-yellow-400">
                <span className="text-yellow-400">✉️</span> {COMPANY.email}
              </a>
            </li>
          </ul>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className="mx-auto flex max-w-7xl flex-col items-center justify-between gap-2 px-6 py-5 text-xs text-slate-500 sm:flex-row">
          <span>© {new Date().getFullYear()} Mech Master. All rights reserved.</span>
          <span>Precision VMC Machining • Navi Mumbai</span>
        </div>
      </div>
    </footer>
  );
}

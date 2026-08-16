"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { COMPANY, companyMobileLink } from "@/lib/constants";

interface NavUser {
  id: number;
  name: string;
  email: string;
  role: string;
}

const NAV_LINKS = [
  { href: "/", label: "Home" },
  { href: "/about", label: "About" },
  { href: "/services", label: "Services" },
  { href: "/calculator", label: "Advanced Calculator" },
  { href: "/quotation", label: "Quotation" },
  { href: "/contact", label: "Contact" },
];

export default function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [user, setUser] = useState<NavUser | null>(null);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch("/api/auth/me")
      .then((r) => r.json())
      .then((d) => setUser(d.user))
      .catch(() => setUser(null))
      .finally(() => setLoading(false));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 20);
    window.addEventListener("scroll", onScroll);
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  const signOut = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    setUser(null);
    router.push("/");
    router.refresh();
  };

  const accountHref = user?.role === "admin" ? "/admin" : "/dashboard";

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        scrolled
          ? "bg-[#0b1220]/95 backdrop-blur-md shadow-lg shadow-black/20"
          : "bg-gradient-to-b from-black/70 to-transparent"
      }`}
    >
      {/* Top contact strip */}
      <div
        className={`hidden border-b border-white/10 md:block ${
          scrolled ? "bg-transparent" : ""
        } bg-[#0b1220]/60`}
      >
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-1.5 text-xs text-slate-300">
          <div className="flex items-center gap-5">
            <a href={companyMobileLink} className="flex items-center gap-1.5 hover:text-yellow-400">
              <span className="text-yellow-400">📞</span> {COMPANY.mobile}
            </a>
            <a href={`mailto:${COMPANY.email}`} className="flex items-center gap-1.5 hover:text-yellow-400">
              <span className="text-yellow-400">✉️</span> {COMPANY.email}
            </a>
          </div>
          <span className="text-slate-400">MIDC Industrial Area, Rabale, Navi Mumbai</span>
        </div>
      </div>

      <nav className="mx-auto flex max-w-7xl items-center justify-between px-6 py-3">
        <Link href="/" className="flex items-center gap-2.5">
          <div className="grid h-10 w-10 place-items-center rounded-lg bg-yellow-400 text-slate-900">
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
              <circle cx="12" cy="12" r="3.5" />
              <path d="M12 2v3M12 19v3M2 12h3M19 12h3M4.9 4.9l2.1 2.1M17 17l2.1 2.1M4.9 19.1L7 17M17 7l2.1-2.1" />
            </svg>
          </div>
          <div className="leading-tight">
            <span className="font-display text-xl font-800 font-extrabold tracking-tight text-white">
              MECH <span className="text-yellow-400">MASTER</span>
            </span>
            <p className="text-[10px] uppercase tracking-[0.2em] text-slate-400">
              VMC Machining
            </p>
          </div>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_LINKS.map((l) => (
            <li key={l.href}>
              <Link
                href={l.href}
                className={`rounded-md px-3 py-2 text-sm font-medium transition ${
                  pathname === l.href
                    ? "text-yellow-400"
                    : "text-slate-200 hover:text-white"
                }`}
              >
                {l.label}
              </Link>
            </li>
          ))}
        </ul>

        <div className="hidden items-center gap-3 lg:flex">
          {loading ? (
            <span className="h-8 w-20 rounded-md bg-white/10" />
          ) : user ? (
            <>
              <Link
                href={accountHref}
                className="flex items-center gap-2 rounded-md border border-white/15 px-3 py-2 text-sm font-medium text-white transition hover:border-yellow-400 hover:text-yellow-400"
              >
                <span className="grid h-6 w-6 place-items-center rounded-full bg-yellow-400 text-[11px] font-bold text-slate-900">
                  {user.name.charAt(0).toUpperCase()}
                </span>
                {user.role === "admin" ? "Dashboard" : "My Account"}
              </Link>
              <button
                onClick={signOut}
                className="rounded-md px-3 py-2 text-sm font-medium text-slate-300 transition hover:text-white"
              >
                Sign Out
              </button>
            </>
          ) : (
            <Link
              href="/signin"
              className="rounded-md px-3 py-2 text-sm font-medium text-slate-200 transition hover:text-white"
            >
              Sign In
            </Link>
          )}
          <Link
            href="/quotation"
            className="rounded-md bg-yellow-400 px-4 py-2.5 text-sm font-bold text-slate-900 shadow-lg shadow-yellow-400/20 transition hover:bg-yellow-300"
          >
            Get Quotation
          </Link>
        </div>

        {/* Mobile menu button */}
        <button
          className="rounded-md p-2 text-white lg:hidden"
          onClick={() => setOpen(!open)}
          aria-label="Menu"
        >
          <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2">
            {open ? (
              <path d="M6 6l12 12M18 6L6 18" />
            ) : (
              <path d="M4 7h16M4 12h16M4 17h16" />
            )}
          </svg>
        </button>
      </nav>

      {/* Mobile menu */}
      {open && (
        <div className="border-t border-white/10 bg-[#0b1220] lg:hidden">
          <ul className="space-y-1 px-4 py-3">
            {NAV_LINKS.map((l) => (
              <li key={l.href}>
                <Link
                  href={l.href}
                  onClick={() => setOpen(false)}
                  className={`block rounded-md px-3 py-2.5 text-sm font-medium ${
                    pathname === l.href ? "bg-white/10 text-yellow-400" : "text-slate-200"
                  }`}
                >
                  {l.label}
                </Link>
              </li>
            ))}
            <li className="pt-2">
              {user ? (
                <div className="flex gap-2">
                  <Link
                    href={accountHref}
                    onClick={() => setOpen(false)}
                    className="flex-1 rounded-md border border-white/15 px-3 py-2.5 text-center text-sm font-medium text-white"
                  >
                    {user.role === "admin" ? "Dashboard" : "My Account"}
                  </Link>
                  <button
                    onClick={() => {
                      setOpen(false);
                      signOut();
                    }}
                    className="rounded-md border border-white/15 px-3 py-2.5 text-sm text-slate-300"
                  >
                    Sign Out
                  </button>
                </div>
              ) : (
                <Link
                  href="/signin"
                  onClick={() => setOpen(false)}
                  className="block rounded-md border border-white/15 px-3 py-2.5 text-center text-sm font-medium text-white"
                >
                  Sign In
                </Link>
              )}
            </li>
            <li>
              <Link
                href="/quotation"
                onClick={() => setOpen(false)}
                className="mt-2 block rounded-md bg-yellow-400 px-3 py-3 text-center text-sm font-bold text-slate-900"
              >
                Get Quotation
              </Link>
            </li>
          </ul>
        </div>
      )}
    </header>
  );
}

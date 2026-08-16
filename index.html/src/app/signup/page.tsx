import Navbar from "@/components/Navbar";
import AuthForm from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default function SignUpPage() {
  return (
    <>
      <Navbar />
      <main className="grid min-h-screen place-items-center bg-slate-50 pt-28 pb-16">
        <div className="grid w-full max-w-6xl gap-8 px-6 lg:grid-cols-2">
          <div className="hidden flex-col justify-center rounded-3xl bg-[#0b1220] p-10 text-white lg:flex">
            <h2 className="font-display text-3xl font-bold">
              Create your <span className="text-yellow-400">Mech Master</span> account
            </h2>
            <p className="mt-4 text-slate-300">
              Create an account to submit quotation requests, upload engineering drawings and track
              your orders from a single dashboard.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2"><span className="text-yellow-400">✓</span> Save calculator history</li>
              <li className="flex items-center gap-2"><span className="text-yellow-400">✓</span> Submit & track quotations</li>
              <li className="flex items-center gap-2"><span className="text-yellow-400">✓</span> Secure PDF drawing upload</li>
              <li className="flex items-center gap-2"><span className="text-yellow-400">✓</span> Download final quotation PDFs</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <h1 className="font-display text-2xl font-bold text-slate-900">Sign Up</h1>
            <p className="mt-1 text-sm text-slate-500">Create your free account.</p>
            <div className="mt-6">
              <AuthForm mode="signup" />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

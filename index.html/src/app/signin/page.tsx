import Navbar from "@/components/Navbar";
import AuthForm from "@/components/AuthForm";

export const dynamic = "force-dynamic";

export default function SignInPage() {
  return (
    <>
      <Navbar />
      <main className="grid min-h-screen place-items-center bg-slate-50 pt-28 pb-16">
        <div className="grid w-full max-w-6xl gap-8 px-6 lg:grid-cols-2">
          <div className="hidden flex-col justify-center rounded-3xl bg-[#0b1220] p-10 text-white lg:flex">
            <div className="grid-bg-dark absolute inset-0 rounded-3xl" />
            <h2 className="font-display text-3xl font-bold">
              Welcome back to <span className="text-yellow-400">Mech Master</span>
            </h2>
            <p className="mt-4 text-slate-300">
              Sign in to track your quotation requests, view uploaded drawings and download your
              professional quotation PDFs.
            </p>
            <ul className="mt-8 space-y-3 text-sm text-slate-300">
              <li className="flex items-center gap-2"><span className="text-yellow-400">✓</span> Track quotation status</li>
              <li className="flex items-center gap-2"><span className="text-yellow-400">✓</span> Download quotation PDFs</li>
              <li className="flex items-center gap-2"><span className="text-yellow-400">✓</span> View calculator history</li>
              <li className="flex items-center gap-2"><span className="text-yellow-400">✓</span> Manage uploaded drawings</li>
            </ul>
          </div>
          <div className="rounded-3xl border border-slate-200 bg-white p-8 shadow-sm sm:p-10">
            <h1 className="font-display text-2xl font-bold text-slate-900">Sign In</h1>
            <p className="mt-1 text-sm text-slate-500">Enter your credentials to continue.</p>
            <div className="mt-6">
              <AuthForm mode="signin" />
            </div>
          </div>
        </div>
      </main>
    </>
  );
}

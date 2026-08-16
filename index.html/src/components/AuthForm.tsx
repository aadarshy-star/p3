"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function AuthForm({ mode }: { mode: "signin" | "signup" }) {
  const router = useRouter();
  const [form, setForm] = useState({
    name: "",
    email: "",
    mobile: "",
    password: "",
    confirm: "",
    remember: true,
  });
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      if (mode === "signup" && form.password !== form.confirm) {
        setError("Passwords do not match.");
        setLoading(false);
        return;
      }
      const endpoint = mode === "signup" ? "/api/auth/signup" : "/api/auth/login";
      const res = await fetch(endpoint, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(
          mode === "signup"
            ? { name: form.name, email: form.email, mobile: form.mobile, password: form.password }
            : { email: form.email, password: form.password, remember: form.remember }
        ),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Something went wrong.");
        return;
      }
      // Redirect based on role
      if (data.user?.role === "admin") router.push("/admin");
      else router.push("/dashboard");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const update = (k: string, v: string | boolean) => setForm((p) => ({ ...p, [k]: v }));

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      {mode === "signup" && (
        <Field label="Full Name">
          <input
            type="text"
            required
            value={form.name}
            onChange={(e) => update("name", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
            placeholder="Your full name"
          />
        </Field>
      )}
      <Field label="Email">
        <input
          type="email"
          required
          value={form.email}
          onChange={(e) => update("email", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
          placeholder="you@company.com"
        />
      </Field>
      {mode === "signup" && (
        <Field label="Mobile">
          <input
            type="tel"
            required
            value={form.mobile}
            onChange={(e) => update("mobile", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
            placeholder="10-digit mobile"
          />
        </Field>
      )}
      <Field label="Password">
        <input
          type="password"
          required
          value={form.password}
          onChange={(e) => update("password", e.target.value)}
          className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
          placeholder={mode === "signup" ? "At least 6 characters" : "Your password"}
        />
      </Field>
      {mode === "signup" && (
        <Field label="Confirm Password">
          <input
            type="password"
            required
            value={form.confirm}
            onChange={(e) => update("confirm", e.target.value)}
            className="w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
            placeholder="Re-enter password"
          />
        </Field>
      )}

      {mode === "signin" && (
        <div className="flex items-center justify-between text-sm">
          <label className="flex items-center gap-2 text-slate-600">
            <input
              type="checkbox"
              checked={form.remember}
              onChange={(e) => update("remember", e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 text-yellow-400"
            />
            Remember me
          </label>
          <button type="button" className="text-slate-500 hover:text-yellow-600">
            Forgot password?
          </button>
        </div>
      )}

      {error && (
        <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>
      )}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-lg bg-slate-900 py-3.5 text-sm font-bold text-white transition hover:bg-slate-800 disabled:opacity-60"
      >
        {loading
          ? "Please wait..."
          : mode === "signup"
          ? "Create Account"
          : "Sign In"}
      </button>

      <p className="text-center text-sm text-slate-500">
        {mode === "signin" ? (
          <>
            Don&apos;t have an account?{" "}
            <Link href="/signup" className="font-semibold text-slate-900 hover:text-yellow-600">
              Sign up
            </Link>
          </>
        ) : (
          <>
            Already have an account?{" "}
            <Link href="/signin" className="font-semibold text-slate-900 hover:text-yellow-600">
              Sign in
            </Link>
          </>
        )}
      </p>
    </form>
  );
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="flex flex-col gap-1.5">
      <span className="text-sm font-medium text-slate-700">{label}</span>
      {children}
    </label>
  );
}

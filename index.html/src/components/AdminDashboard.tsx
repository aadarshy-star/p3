"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { formatINR, formatNumber } from "@/lib/engineering";
import { QUOTATION_STATUS_LABELS } from "@/lib/constants";
import AdminMaterials from "./AdminMaterials";

interface Stats {
  users: number;
  quotations: number;
  pending: number;
  calculations: number;
  materials: number;
}

interface Quotation {
  id: number;
  quotationNumber: string;
  customerName: string;
  companyName: string;
  mobile: string;
  email: string;
  material: string;
  shape: string;
  quantity: number;
  weightKg: number;
  estimatedTotal: number;
  finalPrice: number | null;
  status: string;
  createdAt: string;
}

interface Customer {
  id: number;
  name: string;
  email: string;
  mobile: string;
  role: string;
  createdAt: string;
}

interface Calculation {
  id: number;
  materialName: string;
  shape: string;
  totalWeightKg: number;
  quantity: number;
  totalPrice: number;
  createdAt: string;
}

type Tab = "overview" | "quotations" | "materials" | "customers" | "calculations";

const STATUS_OPTIONS = ["pending", "under_review", "quoted", "accepted", "rejected", "completed"];

export default function AdminDashboard({
  stats,
  quotations: initQuotations,
  customers,
  calculations,
}: {
  stats: Stats;
  quotations: Quotation[];
  customers: Customer[];
  calculations: Calculation[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("overview");
  const [quotations, setQuotations] = useState(initQuotations);
  const [selectedQ, setSelectedQ] = useState<Quotation | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);
  const [newStatus, setNewStatus] = useState("");
  const [newPrice, setNewPrice] = useState("");
  const [saving, setSaving] = useState(false);
  const [msg, setMsg] = useState("");

  async function openDetail(q: Quotation) {
    setSelectedQ(q);
    setLoadingDetail(true);
    setDetail(null);
    setNewStatus(q.status);
    setNewPrice(q.finalPrice != null ? String(q.finalPrice) : "");
    setMsg("");
    try {
      const res = await fetch(`/api/quotations/${q.id}`);
      if (res.ok) setDetail(await res.json());
    } finally {
      setLoadingDetail(false);
    }
  }

  async function saveUpdate() {
    if (!selectedQ) return;
    setSaving(true);
    setMsg("");
    try {
      const res = await fetch(`/api/quotations/${selectedQ.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: newStatus || undefined,
          finalPrice: newPrice !== "" ? parseFloat(newPrice) : undefined,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setMsg(data.error || "Update failed");
      } else {
        setMsg("Updated successfully");
        setQuotations((prev) =>
          prev.map((q) => (q.id === selectedQ.id ? { ...q, ...data } : q))
        );
        setSelectedQ({ ...selectedQ, ...data });
        setDetail({ ...detail, ...data });
      }
    } finally {
      setSaving(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "overview", label: "Overview" },
    { key: "quotations", label: "Quotations" },
    { key: "materials", label: "Materials & Pricing" },
    { key: "customers", label: "Customers" },
    { key: "calculations", label: "Calculator History" },
  ];

  const statusColor: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    under_review: "bg-blue-100 text-blue-700",
    quoted: "bg-purple-100 text-purple-700",
    accepted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    completed: "bg-slate-200 text-slate-700",
  };

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      <div className="mb-8 flex items-center justify-between">
        <div>
          <span className="text-xs font-semibold uppercase tracking-widest text-yellow-600">Admin</span>
          <h1 className="font-display text-2xl font-bold text-slate-900">Mech Master Dashboard</h1>
        </div>
        <span className="rounded-full bg-red-100 px-3 py-1 text-xs font-semibold text-red-700">
          🔒 Admin Access
        </span>
      </div>

      {/* Tab bar */}
      <div className="mb-6 flex flex-wrap gap-1 rounded-lg bg-slate-100 p-1">
        {tabs.map((t) => (
          <button
            key={t.key}
            onClick={() => setTab(t.key)}
            className={`flex-1 rounded-md px-4 py-2.5 text-sm font-semibold transition ${
              tab === t.key ? "bg-white text-slate-900 shadow" : "text-slate-500 hover:text-slate-700"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "overview" && (
        <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-5">
          <StatCard label="Total Customers" value={stats.users} />
          <StatCard label="Total Quotations" value={stats.quotations} />
          <StatCard label="Pending Review" value={stats.pending} />
          <StatCard label="Calculations" value={stats.calculations} />
          <StatCard label="Active Materials" value={stats.materials} />
        </div>
      )}

      {tab === "quotations" && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Quotation No.</th>
                <th className="px-4 py-3">Customer</th>
                <th className="px-4 py-3">Material / Shape</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Est. Total</th>
                <th className="px-4 py-3">Final Price</th>
                <th className="px-4 py-3">Status</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {quotations.map((q) => (
                <tr key={q.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-tech font-medium text-slate-900">{q.quotationNumber}</td>
                  <td className="px-4 py-3">
                    <div className="font-medium text-slate-800">{q.customerName}</div>
                    <div className="text-xs text-slate-400">{q.mobile}</div>
                  </td>
                  <td className="px-4 py-3 text-slate-600">
                    {q.material}
                    <span className="text-xs text-slate-400"> / {q.shape}</span>
                  </td>
                  <td className="px-4 py-3">{q.quantity}</td>
                  <td className="px-4 py-3 font-tech">{formatINR(q.estimatedTotal)}</td>
                  <td className="px-4 py-3 font-tech">{q.finalPrice != null ? formatINR(q.finalPrice) : "—"}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusColor[q.status] || ""}`}>
                      {QUOTATION_STATUS_LABELS[q.status] || q.status}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-right">
                    <button
                      onClick={() => openDetail(q)}
                      className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                    >
                      Review
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "materials" && <AdminMaterials />}

      {tab === "customers" && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Email</th>
                <th className="px-4 py-3">Mobile</th>
                <th className="px-4 py-3">Role</th>
                <th className="px-4 py-3">Joined</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {customers.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{c.name}</td>
                  <td className="px-4 py-3 text-slate-600">{c.email}</td>
                  <td className="px-4 py-3 text-slate-600">{c.mobile}</td>
                  <td className="px-4 py-3">
                    <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${c.role === "admin" ? "bg-red-100 text-red-700" : "bg-slate-100 text-slate-600"}`}>
                      {c.role}
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-500">{new Date(c.createdAt).toLocaleDateString("en-IN")}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {tab === "calculations" && (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Date</th>
                <th className="px-4 py-3">Material</th>
                <th className="px-4 py-3">Shape</th>
                <th className="px-4 py-3">Qty</th>
                <th className="px-4 py-3">Total Weight</th>
                <th className="px-4 py-3">Price</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {calculations.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 text-slate-500">{new Date(c.createdAt).toLocaleDateString("en-IN")}</td>
                  <td className="px-4 py-3 font-medium text-slate-900">{c.materialName}</td>
                  <td className="px-4 py-3 text-slate-600">{c.shape}</td>
                  <td className="px-4 py-3">{c.quantity}</td>
                  <td className="px-4 py-3">{formatNumber(c.totalWeightKg)} kg</td>
                  <td className="px-4 py-3 font-tech">{formatINR(c.totalPrice)}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Detail modal */}
      {selectedQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelectedQ(null)}>
          <div className="max-h-[90vh] w-full max-w-3xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl" onClick={(e) => e.stopPropagation()}>
            <div className="mb-4 flex items-start justify-between">
              <div>
                <h3 className="font-display text-xl font-bold text-slate-900">{selectedQ.quotationNumber}</h3>
                <p className="text-xs text-slate-500">{new Date(selectedQ.createdAt).toLocaleString("en-IN")}</p>
              </div>
              <button onClick={() => setSelectedQ(null)} className="text-slate-400 hover:text-slate-600">✕</button>
            </div>

            {loadingDetail ? (
              <div className="shimmer h-40 rounded-lg" />
            ) : detail ? (
              <div className="space-y-5">
                {/* Customer */}
                <div className="rounded-xl bg-slate-50 p-4">
                  <h4 className="mb-2 text-xs font-semibold uppercase text-slate-400">Customer</h4>
                  <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-3">
                    <div><span className="block text-xs text-slate-400">Name</span><span className="font-medium">{detail.customerName}</span></div>
                    <div><span className="block text-xs text-slate-400">Company</span><span className="font-medium">{detail.companyName || "—"}</span></div>
                    <div><span className="block text-xs text-slate-400">Mobile</span><span className="font-medium">{detail.mobile}</span></div>
                    <div><span className="block text-xs text-slate-400">Email</span><span className="font-medium">{detail.email}</span></div>
                    <div className="col-span-2"><span className="block text-xs text-slate-400">Address</span><span className="font-medium">{detail.address || "—"}</span></div>
                  </div>
                </div>

                {/* Job */}
                <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
                  <Info label="Material" value={detail.material} />
                  <Info label="Shape" value={detail.shape} />
                  <Info label="Quantity" value={String(detail.quantity)} />
                  <Info label="Weight" value={`${formatNumber(detail.weightKg)} kg`} />
                  <Info label="Surface Finish" value={detail.surfaceFinish || "—"} />
                  <Info label="Tolerance" value={detail.tolerance || "—"} />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase text-slate-400">Dimensions</span>
                  <p className="mt-1 rounded-md bg-slate-50 p-3 text-sm text-slate-700">{formatDims(detail.dimensions)}</p>
                </div>
                {detail.additionalRequirements && (
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-400">Requirements</span>
                    <p className="mt-1 rounded-md bg-slate-50 p-3 text-sm text-slate-700">{detail.additionalRequirements}</p>
                  </div>
                )}

                {/* Cost breakdown */}
                <div className="grid grid-cols-2 gap-2 text-sm sm:grid-cols-4">
                  <Info label="Material Cost" value={formatINR(detail.materialCost)} />
                  <Info label="Machining Cost" value={formatINR(detail.machiningCost)} />
                  <Info label="Setup Cost" value={formatINR(detail.setupCost)} />
                  <Info label="Finishing Cost" value={formatINR(detail.finishingCost)} />
                </div>

                {/* Files */}
                {detail.files && detail.files.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-400">Uploaded Drawings</span>
                    <ul className="mt-2 space-y-2">
                      {detail.files.map((f: any) => (
                        <li key={f.id} className="flex items-center justify-between rounded-md border border-slate-200 px-3 py-2 text-sm">
                          <span className="truncate text-slate-700">📎 {f.filename}</span>
                          <div className="flex gap-2">
                            <a href={`/api/files/${f.id}`} target="_blank" className="rounded bg-slate-900 px-2.5 py-1 text-xs text-white">Open Drawing</a>
                            <a href={`/api/files/${f.id}?download=1`} className="rounded border border-slate-300 px-2.5 py-1 text-xs text-slate-600">Download</a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Admin controls */}
                <div className="rounded-xl border border-slate-200 p-4">
                  <h4 className="mb-3 text-xs font-semibold uppercase text-slate-400">Admin Actions</h4>
                  <div className="grid gap-3 sm:grid-cols-2">
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs text-slate-500">Status</span>
                      <select value={newStatus} onChange={(e) => setNewStatus(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm">
                        {STATUS_OPTIONS.map((s) => (
                          <option key={s} value={s}>{QUOTATION_STATUS_LABELS[s]}</option>
                        ))}
                      </select>
                    </label>
                    <label className="flex flex-col gap-1.5">
                      <span className="text-xs text-slate-500">Final Price (₹)</span>
                      <input type="number" min="0" step="any" value={newPrice} onChange={(e) => setNewPrice(e.target.value)} className="rounded-md border border-slate-300 px-3 py-2 text-sm" placeholder="e.g. 25000" />
                    </label>
                  </div>
                  {msg && <p className="mt-2 text-xs text-green-600">{msg}</p>}
                  <div className="mt-3 flex flex-wrap gap-2">
                    <button onClick={saveUpdate} disabled={saving} className="rounded-md bg-slate-900 px-4 py-2 text-sm font-semibold text-white transition hover:bg-slate-800 disabled:opacity-60">
                      {saving ? "Saving..." : "Save Changes"}
                    </button>
                    <a href={`/api/quotations/${selectedQ.id}/pdf`} target="_blank" className="rounded-md bg-yellow-400 px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-yellow-300">
                      📄 Generate PDF
                    </a>
                  </div>
                </div>
              </div>
            ) : null}
          </div>
        </div>
      )}
    </div>
  );
}

function formatDims(dimStr: string): string {
  try {
    const d = JSON.parse(dimStr);
    const unit = d.unit || "mm";
    return Object.entries(d)
      .filter(([k]) => k !== "unit")
      .map(([k, v]) => `${k}: ${v} ${unit}`)
      .join("  •  ");
  } catch {
    return dimStr;
  }
}

function Info({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-slate-50 p-3">
      <span className="block text-xs text-slate-400">{label}</span>
      <span className="font-medium text-slate-900">{value}</span>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-5 text-center shadow-sm">
      <div className="font-display text-3xl font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

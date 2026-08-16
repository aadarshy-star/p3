"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { formatINR, formatNumber } from "@/lib/engineering";
import { QUOTATION_STATUS_LABELS } from "@/lib/constants";

interface User {
  name: string;
  email: string;
  mobile: string;
}

interface Quotation {
  id: number;
  quotationNumber: string;
  material: string;
  shape: string;
  quantity: number;
  weightKg: number;
  estimatedTotal: number;
  finalPrice: number | null;
  status: string;
  createdAt: string;
}

interface FileRec {
  id: number;
  filename: string;
  fileType: string;
}

interface Calculation {
  id: number;
  materialName: string;
  shape: string;
  weightPerPieceKg: number;
  quantity: number;
  totalWeightKg: number;
  totalPrice: number;
  createdAt: string;
}

type Tab = "quotations" | "calculations" | "profile";

export default function CustomerDashboard({
  user,
  quotations,
  calculations,
}: {
  user: User;
  quotations: Quotation[];
  calculations: Calculation[];
}) {
  const router = useRouter();
  const [tab, setTab] = useState<Tab>("quotations");
  const [selectedQ, setSelectedQ] = useState<Quotation | null>(null);
  const [detail, setDetail] = useState<any>(null);
  const [loadingDetail, setLoadingDetail] = useState(false);

  const statusColor: Record<string, string> = {
    pending: "bg-amber-100 text-amber-700",
    under_review: "bg-blue-100 text-blue-700",
    quoted: "bg-purple-100 text-purple-700",
    accepted: "bg-green-100 text-green-700",
    rejected: "bg-red-100 text-red-700",
    completed: "bg-slate-200 text-slate-700",
  };

  async function openDetail(q: Quotation) {
    setSelectedQ(q);
    setLoadingDetail(true);
    setDetail(null);
    try {
      const res = await fetch(`/api/quotations/${q.id}`);
      if (res.ok) setDetail(await res.json());
    } finally {
      setLoadingDetail(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "quotations", label: "Quotation Requests" },
    { key: "calculations", label: "Calculator History" },
    { key: "profile", label: "Profile" },
  ];

  return (
    <div className="mx-auto max-w-7xl px-6 py-10">
      {/* Header */}
      <div className="mb-8 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div className="flex items-center gap-4">
          <div className="grid h-14 w-14 place-items-center rounded-2xl bg-yellow-400 font-display text-2xl font-bold text-slate-900">
            {user.name.charAt(0).toUpperCase()}
          </div>
          <div>
            <h1 className="font-display text-2xl font-bold text-slate-900">{user.name}</h1>
            <p className="text-sm text-slate-500">{user.email}</p>
          </div>
        </div>
        <button
          onClick={() => router.push("/quotation")}
          className="rounded-md bg-yellow-400 px-6 py-3 text-sm font-bold text-slate-900 shadow-lg transition hover:bg-yellow-300"
        >
          + New Quotation
        </button>
      </div>

      {/* Stats */}
      <div className="mb-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
        <StatCard label="Quotations" value={String(quotations.length)} />
        <StatCard label="Pending" value={String(quotations.filter((q) => q.status === "pending" || q.status === "under_review").length)} />
        <StatCard label="Quoted / Accepted" value={String(quotations.filter((q) => q.status === "quoted" || q.status === "accepted").length)} />
        <StatCard label="Saved Calculations" value={String(calculations.length)} />
      </div>

      {/* Tabs */}
      <div className="mb-6 flex gap-1 rounded-lg bg-slate-100 p-1">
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

      {tab === "quotations" && (
        <div>
          {quotations.length === 0 ? (
            <EmptyState onNew={() => router.push("/quotation")} />
          ) : (
            <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
              <table className="w-full text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-4 py-3">Quotation No.</th>
                    <th className="px-4 py-3">Material</th>
                    <th className="px-4 py-3">Shape</th>
                    <th className="px-4 py-3">Qty</th>
                    <th className="px-4 py-3">Weight</th>
                    <th className="px-4 py-3">Est. Price</th>
                    <th className="px-4 py-3">Status</th>
                    <th className="px-4 py-3 text-right">Action</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {quotations.map((q) => (
                    <tr key={q.id} className="hover:bg-slate-50">
                      <td className="px-4 py-3 font-tech font-medium text-slate-900">{q.quotationNumber}</td>
                      <td className="px-4 py-3 text-slate-600">{q.material}</td>
                      <td className="px-4 py-3 text-slate-600">{q.shape}</td>
                      <td className="px-4 py-3">{q.quantity}</td>
                      <td className="px-4 py-3">{formatNumber(q.weightKg)} kg</td>
                      <td className="px-4 py-3 font-tech">{formatINR(q.estimatedTotal)}</td>
                      <td className="px-4 py-3">
                        <span className={`rounded-full px-2.5 py-1 text-xs font-semibold ${statusColor[q.status] || "bg-slate-100 text-slate-600"}`}>
                          {QUOTATION_STATUS_LABELS[q.status] || q.status}
                        </span>
                      </td>
                      <td className="px-4 py-3 text-right">
                        <button
                          onClick={() => openDetail(q)}
                          className="rounded-md bg-slate-900 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-slate-800"
                        >
                          View
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {tab === "calculations" && (
        <div>
          {calculations.length === 0 ? (
            <div className="rounded-xl border border-dashed border-slate-300 bg-white p-10 text-center text-slate-400">
              No saved calculations yet.{" "}
              <button onClick={() => router.push("/calculator")} className="font-semibold text-slate-700 underline">
                Open the calculator
              </button>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
              {calculations.map((c) => (
                <div key={c.id} className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-semibold text-slate-900">{c.materialName}</span>
                    <span className="text-xs text-slate-400">
                      {new Date(c.createdAt).toLocaleDateString("en-IN")}
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">{c.shape}</p>
                  <div className="mt-3 grid grid-cols-2 gap-2 text-sm">
                    <div><span className="block text-xs text-slate-400">Weight/pc</span>{formatNumber(c.weightPerPieceKg)} kg</div>
                    <div><span className="block text-xs text-slate-400">Qty</span>{c.quantity}</div>
                    <div><span className="block text-xs text-slate-400">Total Weight</span>{formatNumber(c.totalWeightKg)} kg</div>
                    <div><span className="block text-xs text-slate-400">Price</span><span className="font-tech font-semibold">{formatINR(c.totalPrice)}</span></div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === "profile" && (
        <div className="max-w-md rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
          <h3 className="mb-4 font-display text-lg font-semibold text-slate-900">Profile</h3>
          <dl className="space-y-3 text-sm">
            <div className="flex justify-between"><dt className="text-slate-500">Name</dt><dd className="font-medium text-slate-900">{user.name}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Email</dt><dd className="font-medium text-slate-900">{user.email}</dd></div>
            <div className="flex justify-between"><dt className="text-slate-500">Mobile</dt><dd className="font-medium text-slate-900">{user.mobile}</dd></div>
          </dl>
        </div>
      )}

      {/* Detail modal */}
      {selectedQ && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={() => setSelectedQ(null)}>
          <div
            className="max-h-[90vh] w-full max-w-2xl overflow-y-auto rounded-2xl bg-white p-6 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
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
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Info label="Material" value={detail.material} />
                  <Info label="Shape" value={detail.shape} />
                  <Info label="Quantity" value={String(detail.quantity)} />
                  <Info label="Weight" value={`${formatNumber(detail.weightKg)} kg`} />
                </div>
                <div>
                  <span className="text-xs font-semibold uppercase text-slate-400">Dimensions</span>
                  <p className="mt-1 rounded-md bg-slate-50 p-3 text-sm text-slate-700">{formatDims(detail.dimensions)}</p>
                </div>
                <div className="grid grid-cols-2 gap-3 text-sm">
                  <Info label="Estimated Total" value={formatINR(detail.estimatedTotal)} />
                  <Info label="Final Price" value={detail.finalPrice != null ? formatINR(detail.finalPrice) : "—"} />
                  <Info label="Status" value={QUOTATION_STATUS_LABELS[detail.status] || detail.status} />
                  <Info label="Tolerance" value={detail.tolerance || "—"} />
                </div>

                {detail.files && detail.files.length > 0 && (
                  <div>
                    <span className="text-xs font-semibold uppercase text-slate-400">Uploaded Drawings</span>
                    <ul className="mt-2 space-y-2">
                      {detail.files.map((f: FileRec) => (
                        <li key={f.id} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2 text-sm">
                          <span className="truncate text-slate-700">📎 {f.filename}</span>
                          <div className="flex gap-2">
                            <a href={`/api/files/${f.id}`} target="_blank" className="rounded bg-slate-900 px-2.5 py-1 text-xs text-white">View</a>
                            <a href={`/api/files/${f.id}?download=1`} className="rounded border border-slate-300 px-2.5 py-1 text-xs text-slate-600">Download</a>
                          </div>
                        </li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* Download quotation PDF */}
                <a
                  href={`/api/quotations/${selectedQ.id}/pdf`}
                  target="_blank"
                  className="block rounded-md bg-yellow-400 px-4 py-3 text-center text-sm font-bold text-slate-900 transition hover:bg-yellow-300"
                >
                  📄 Download Quotation PDF
                </a>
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

function StatCard({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-center shadow-sm">
      <div className="font-display text-2xl font-bold text-slate-900">{value}</div>
      <div className="text-xs text-slate-500">{label}</div>
    </div>
  );
}

function EmptyState({ onNew }: { onNew: () => void }) {
  return (
    <div className="rounded-xl border border-dashed border-slate-300 bg-white p-12 text-center">
      <div className="mb-3 text-4xl">📄</div>
      <h3 className="font-display text-lg font-semibold text-slate-900">No quotations yet</h3>
      <p className="mt-1 text-sm text-slate-500">Submit your first quotation request to get started.</p>
      <button onClick={onNew} className="mt-4 rounded-md bg-yellow-400 px-6 py-3 text-sm font-bold text-slate-900">
        Create Quotation
      </button>
    </div>
  );
}

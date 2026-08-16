"use client";

import { useState, useEffect, useRef, Suspense } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { formatINR } from "@/lib/engineering";

interface Material {
  id: number;
  name: string;
}

interface QuotationFile {
  id: number;
  filename: string;
  fileType: string;
  sizeBytes: number;
}

export default function QuotationForm({ materials }: { materials: Material[] }) {
  const router = useRouter();
  const searchParams = useSearchParams();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [form, setForm] = useState({
    customerName: "",
    companyName: "",
    mobile: "",
    email: "",
    address: "",
    material: "",
    shape: "",
    dimensions: "", // display string
    dimsJson: "{}",
    quantity: "1",
    weightKg: "0",
    materialCost: "0",
    machiningCost: "0",
    setupCost: "0",
    finishingCost: "0",
    estimatedTotal: "0",
    requiredDate: "",
    surfaceFinish: "",
    tolerance: "",
    additionalRequirements: "",
  });
  const [file, setFile] = useState<File | null>(null);
  const [uploads, setUploads] = useState<QuotationFile[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState<{ number: string; id: number } | null>(null);
  const [uploadMsg, setUploadMsg] = useState("");

  // Pre-fill from calculator
  useEffect(() => {
    if (!searchParams) return;
    const material = searchParams.get("material");
    const shape = searchParams.get("shape");
    const dims = searchParams.get("dims");
    const qty = searchParams.get("qty");
    const weight = searchParams.get("weight");
    const materialCost = searchParams.get("materialCost");
    const machiningCost = searchParams.get("machiningCost");
    const setupCost = searchParams.get("setupCost");
    const finishingCost = searchParams.get("finishingCost");
    const total = searchParams.get("total");

    const patch: Record<string, string> = {};
    if (material) patch.material = material;
    if (shape) patch.shape = shape;
    if (dims) {
      patch.dimsJson = dims;
      try {
        const parsed = JSON.parse(dims);
        const unit = parsed.unit || "mm";
        patch.dimensions = Object.entries(parsed)
          .filter(([k]) => k !== "unit")
          .map(([k, v]) => `${k}: ${v} ${unit}`)
          .join(" | ");
      } catch {
        patch.dimensions = dims;
      }
    }
    if (qty) patch.quantity = qty;
    if (weight) patch.weightKg = weight;
    if (materialCost) patch.materialCost = materialCost;
    if (machiningCost) patch.machiningCost = machiningCost;
    if (setupCost) patch.setupCost = setupCost;
    if (finishingCost) patch.finishingCost = finishingCost;
    if (total) patch.estimatedTotal = total;

    setForm((p) => ({ ...p, ...patch }));
  }, [searchParams]);

  const update = (k: string, v: string) => setForm((p) => ({ ...p, [k]: v }));

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f) setFile(f);
  };

  const handleUpload = async () => {
    if (!file) {
      setUploadMsg("Please select a file first.");
      return;
    }
    setUploading(true);
    setUploadMsg("");
    try {
      const fd = new FormData();
      fd.append("file", file);
      fd.append("quotationId", success?.id ? String(success.id) : "0");
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (!res.ok) {
        setUploadMsg(data.error || "Upload failed.");
      } else {
        setUploads((prev) => [...prev, data]);
        setFile(null);
        if (fileInputRef.current) fileInputRef.current.value = "";
        setUploadMsg("File uploaded successfully.");
      }
    } catch {
      setUploadMsg("Upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const res = await fetch("/api/quotations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          customerName: form.customerName,
          companyName: form.companyName,
          mobile: form.mobile,
          email: form.email,
          address: form.address,
          material: form.material,
          shape: form.shape,
          dimensions: form.dimsJson ? JSON.parse(form.dimsJson || "{}") : {},
          quantity: parseInt(form.quantity) || 1,
          weightKg: parseFloat(form.weightKg) || 0,
          materialCost: parseFloat(form.materialCost) || 0,
          machiningCost: parseFloat(form.machiningCost) || 0,
          setupCost: parseFloat(form.setupCost) || 0,
          finishingCost: parseFloat(form.finishingCost) || 0,
          otherCharges: 0,
          taxPercent: 18,
          estimatedTotal: parseFloat(form.estimatedTotal) || 0,
          requiredDate: form.requiredDate,
          surfaceFinish: form.surfaceFinish,
          tolerance: form.tolerance,
          additionalRequirements: form.additionalRequirements,
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Failed to submit quotation.");
        return;
      }
      setSuccess({ number: data.quotationNumber, id: data.id });
    } catch {
      setError("Network error. Please try again.");
    } finally {
      setSubmitting(false);
    }
  };

  if (success) {
    return (
      <div className="animate-fade-up rounded-2xl border border-slate-200 bg-white p-8 shadow-sm">
        <div className="mx-auto max-w-md text-center">
          <div className="mx-auto mb-4 grid h-16 w-16 place-items-center rounded-full bg-green-100 text-3xl">
            ✅
          </div>
          <h2 className="font-display text-2xl font-bold text-slate-900">Quotation Submitted!</h2>
          <p className="mt-2 text-slate-600">
            Your quotation number is{" "}
            <span className="font-tech font-semibold text-slate-900">{success.number}</span>
          </p>
          <p className="mt-4 text-sm text-slate-500">
            Now upload your engineering drawing (PDF/CAD) to complete your request.
          </p>

          <div className="mt-6 rounded-lg border-2 border-dashed border-slate-300 p-6">
            <input
              ref={fileInputRef}
              type="file"
              accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.dxf,.dwg,.step,.stp,.iges,.igs,.stl"
              onChange={handleFileChange}
              className="block w-full text-sm text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
            />
            {file && <p className="mt-3 text-sm text-slate-600">Selected: {file.name}</p>}
            <button
              onClick={handleUpload}
              disabled={uploading}
              className="mt-3 rounded-md bg-yellow-400 px-5 py-2.5 text-sm font-bold text-slate-900 transition hover:bg-yellow-300 disabled:opacity-60"
            >
              {uploading ? "Uploading..." : "Upload Drawing"}
            </button>
            {uploadMsg && <p className="mt-2 text-xs text-slate-500">{uploadMsg}</p>}
            {uploads.length > 0 && (
              <ul className="mt-4 space-y-2 text-left text-sm">
                {uploads.map((u) => (
                  <li key={u.id} className="flex items-center justify-between rounded-md bg-slate-50 px-3 py-2">
                    <span className="truncate text-slate-700">📎 {u.filename}</span>
                    <span className="text-xs text-green-600">✓</span>
                  </li>
                ))}
              </ul>
            )}
          </div>

          <div className="mt-6 flex gap-3">
            <button
              onClick={() => router.push("/dashboard")}
              className="flex-1 rounded-md bg-slate-900 px-5 py-3 text-sm font-bold text-white transition hover:bg-slate-800"
            >
              Go to Dashboard
            </button>
            <button
              onClick={() => router.push("/quotation")}
              className="flex-1 rounded-md border border-slate-300 px-5 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              New Quotation
            </button>
          </div>
        </div>
      </div>
    );
  }

  const inputCls =
    "w-full rounded-lg border border-slate-300 px-4 py-3 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400";

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* Contact details */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-slate-700">
          Customer Details
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Customer Name *</span>
            <input required value={form.customerName} onChange={(e) => update("customerName", e.target.value)} className={inputCls} placeholder="Full name" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Company Name</span>
            <input value={form.companyName} onChange={(e) => update("companyName", e.target.value)} className={inputCls} placeholder="Company (optional)" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Mobile *</span>
            <input required type="tel" value={form.mobile} onChange={(e) => update("mobile", e.target.value)} className={inputCls} placeholder="10-digit mobile" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Email *</span>
            <input required type="email" value={form.email} onChange={(e) => update("email", e.target.value)} className={inputCls} placeholder="you@company.com" />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Address</span>
            <textarea value={form.address} onChange={(e) => update("address", e.target.value)} rows={2} className={inputCls} placeholder="Billing / delivery address" />
          </label>
        </div>
      </section>

      {/* Job specification */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-4 font-display text-sm font-semibold uppercase tracking-wide text-slate-700">
          Job Specification
        </h3>
        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Material *</span>
            <select required value={form.material} onChange={(e) => update("material", e.target.value)} className={inputCls}>
              <option value="">Select material</option>
              {materials.map((m) => (
                <option key={m.id} value={m.name}>{m.name}</option>
              ))}
              <option value="Custom Material">Custom Material</option>
            </select>
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Shape *</span>
            <input required value={form.shape} onChange={(e) => update("shape", e.target.value)} className={inputCls} placeholder="e.g. Rectangular Block" />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Dimensions</span>
            <input value={form.dimensions} onChange={(e) => update("dimensions", e.target.value)} className={inputCls} placeholder="e.g. length: 100mm | width: 50mm | height: 20mm" />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Quantity (pieces) *</span>
            <input required type="number" min="1" value={form.quantity} onChange={(e) => update("quantity", e.target.value)} className={inputCls} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Estimated Weight (kg)</span>
            <input type="number" step="any" value={form.weightKg} onChange={(e) => update("weightKg", e.target.value)} className={inputCls} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Required Delivery Date</span>
            <input type="date" value={form.requiredDate} onChange={(e) => update("requiredDate", e.target.value)} className={inputCls} />
          </label>
          <label className="flex flex-col gap-1.5">
            <span className="text-sm font-medium text-slate-700">Surface Finish</span>
            <input value={form.surfaceFinish} onChange={(e) => update("surfaceFinish", e.target.value)} className={inputCls} placeholder="e.g. Anodized, Polished, Machined" />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Tolerance</span>
            <input value={form.tolerance} onChange={(e) => update("tolerance", e.target.value)} className={inputCls} placeholder="e.g. ±0.05mm" />
          </label>
          <label className="flex flex-col gap-1.5 sm:col-span-2">
            <span className="text-sm font-medium text-slate-700">Additional Requirements</span>
            <textarea value={form.additionalRequirements} onChange={(e) => update("additionalRequirements", e.target.value)} rows={3} className={inputCls} placeholder="Any special requirements, heat treatment, inspection reports, etc." />
          </label>
        </div>
      </section>

      {/* Pricing summary */}
      {(form.materialCost !== "0" || form.estimatedTotal !== "0") && (
        <section className="rounded-2xl bg-[#0b1220] p-6 text-white shadow-lg">
          <h3 className="mb-3 font-display text-sm font-semibold uppercase tracking-wide text-yellow-400">
            Estimated Pricing (from calculator)
          </h3>
          <div className="grid grid-cols-2 gap-3 text-sm sm:grid-cols-3">
            <div><span className="block text-xs text-slate-400">Material Cost</span><span className="font-tech">{formatINR(parseFloat(form.materialCost) || 0)}</span></div>
            <div><span className="block text-xs text-slate-400">Machining Cost</span><span className="font-tech">{formatINR(parseFloat(form.machiningCost) || 0)}</span></div>
            <div><span className="block text-xs text-slate-400">Setup Cost</span><span className="font-tech">{formatINR(parseFloat(form.setupCost) || 0)}</span></div>
            <div><span className="block text-xs text-slate-400">Finishing Cost</span><span className="font-tech">{formatINR(parseFloat(form.finishingCost) || 0)}</span></div>
            <div className="col-span-2">
              <span className="block text-xs text-slate-400">Estimated Total</span>
              <span className="font-display text-xl font-bold text-yellow-400">{formatINR(parseFloat(form.estimatedTotal) || 0)}</span>
            </div>
          </div>
        </section>
      )}

      {/* File upload (pre-submit) */}
      <section className="rounded-2xl border border-slate-200 bg-white p-6 shadow-sm">
        <h3 className="mb-2 font-display text-sm font-semibold uppercase tracking-wide text-slate-700">
          Upload Engineering File
        </h3>
        <p className="mb-3 text-xs text-slate-500">
          Supported: PDF, JPG, PNG, DXF, DWG, STEP, STP. (You can also upload after submitting.)
        </p>
        <input
          type="file"
          accept=".pdf,.jpg,.jpeg,.png,.gif,.webp,.dxf,.dwg,.step,.stp,.iges,.igs,.stl"
          onChange={handleFileChange}
          className="block w-full text-sm text-slate-500 file:mr-3 file:rounded-md file:border-0 file:bg-slate-900 file:px-4 file:py-2 file:text-sm file:font-semibold file:text-white hover:file:bg-slate-800"
        />
        {file && <p className="mt-2 text-sm text-slate-600">📎 {file.name}</p>}
        <p className="mt-2 text-xs text-slate-400">
          Note: file will be attached after your quotation is created.
        </p>
      </section>

      {error && <div className="rounded-lg bg-red-50 px-4 py-3 text-sm text-red-600">{error}</div>}

      <button
        type="submit"
        disabled={submitting}
        className="w-full rounded-lg bg-yellow-400 py-4 text-base font-bold text-slate-900 shadow-lg shadow-yellow-400/25 transition hover:bg-yellow-300 disabled:opacity-60"
      >
        {submitting ? "Submitting..." : "SUBMIT QUOTATION REQUEST"}
      </button>
    </form>
  );
}

export function QuotationFormWrapper({ materials }: { materials: Material[] }) {
  return (
    <Suspense fallback={<div className="shimmer h-96 rounded-2xl" />}>
      <QuotationForm materials={materials} />
    </Suspense>
  );
}

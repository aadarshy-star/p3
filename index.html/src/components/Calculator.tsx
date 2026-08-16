"use client";

import { useMemo, useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import dynamic from "next/dynamic";
import {
  getShapes,
  calculate,
  formatINR,
  formatNumber,
  type Unit,
  type CalculationResult,
} from "@/lib/engineering";
import { SHAPE_CATEGORIES } from "@/lib/constants";

const Shape3D = dynamic(() => import("./Shape3D"), { ssr: false });

interface Material {
  id: number;
  name: string;
  density: number;
  pricePerKg: number;
  machiningRate: number;
  setupCost: number;
  finishingCost: number;
  wastagePercent: number;
  custom?: boolean;
}

const UNITS: { value: Unit; label: string }[] = [
  { value: "mm", label: "mm" },
  { value: "cm", label: "cm" },
  { value: "inch", label: "inch" },
];

export default function Calculator({ initialMaterials }: { initialMaterials: Material[] }) {
  const router = useRouter();
  const shapes = useMemo(() => getShapes(), []);
  const [materials, setMaterials] = useState<Material[]>(initialMaterials);

  const [selectedMaterialId, setSelectedMaterialId] = useState<number | "custom">(
    initialMaterials[0]?.id ?? "custom"
  );
  const [customMaterial, setCustomMaterial] = useState({
    name: "Custom Material",
    density: 7.85,
    pricePerKg: 100,
    machiningRate: 60,
    setupCost: 0,
    finishingCost: 0,
    wastagePercent: 5,
  });

  const [shapeName, setShapeName] = useState("Rectangular Block");
  const [unit, setUnit] = useState<Unit>("mm");
  const [dims, setDims] = useState<Record<string, string>>({
    length: "100",
    width: "50",
    height: "20",
  });
  const [quantity, setQuantity] = useState("10");
  const [result, setResult] = useState<CalculationResult | null>(null);
  const [error, setError] = useState("");
  const [saving, setSaving] = useState(false);
  const [savedMsg, setSavedMsg] = useState("");

  const activeShape = shapes.find((s) => s.name === shapeName)!;

  // Reset dims when shape changes
  useEffect(() => {
    const next: Record<string, string> = {};
    activeShape.fields.forEach((f) => {
      next[f.key] = defaultFor(f.key);
    });
    setDims(next);
    setResult(null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shapeName]);

  function defaultFor(key: string): string {
    const defaults: Record<string, string> = {
      length: "100",
      width: "50",
      height: "20",
      thickness: "10",
      side: "25",
      diameter: "40",
      outerDiameter: "50",
      innerDiameter: "25",
      wallThickness: "5",
      wall: "5",
      flange: "8",
      stepHeight: "10",
      stepLength: "40",
      fillFactor: "100",
    };
    return defaults[key] ?? "10";
  }

  const currentMaterial: Material | typeof customMaterial =
    selectedMaterialId === "custom"
      ? customMaterial
      : materials.find((m) => m.id === selectedMaterialId) ?? customMaterial;

  const numericDims = useMemo(() => {
    const out: Record<string, number> = {};
    activeShape.fields.forEach((f) => {
      out[f.key] = parseFloat(dims[f.key] || "0");
    });
    return out;
  }, [dims, activeShape]);

  const hasInvalidDims = activeShape.fields.some((f) => {
    const v = parseFloat(dims[f.key] || "");
    return !Number.isFinite(v) || v <= 0;
  });

  function handleCalculate() {
    setError("");
    setSavedMsg("");
    if (hasInvalidDims) {
      setError("Please enter valid positive dimensions for all fields.");
      return;
    }
    const res = calculate({
      material: {
        name: currentMaterial.name,
        density: currentMaterial.density,
        pricePerKg: currentMaterial.pricePerKg,
        machiningRate: currentMaterial.machiningRate,
        setupCost: currentMaterial.setupCost,
        finishingCost: currentMaterial.finishingCost,
        wastagePercent: currentMaterial.wastagePercent,
      },
      shape: activeShape,
      dims: numericDims,
      unit,
      quantity: Math.max(1, Math.floor(parseFloat(quantity) || 0)),
    });
    setResult(res);
  }

  function handleReset() {
    setDims({});
    setQuantity("10");
    setResult(null);
    setError("");
    setSavedMsg("");
    const next: Record<string, string> = {};
    activeShape.fields.forEach((f) => (next[f.key] = defaultFor(f.key)));
    setDims(next);
  }

  async function handleSave() {
    if (!result) return;
    setSaving(true);
    setSavedMsg("");
    try {
      await fetch("/api/calculations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          materialName: currentMaterial.name,
          shape: shapeName,
          dimensions: { ...numericDims, unit },
          volumeCm3: result.volumeCm3,
          weightPerPieceKg: result.weightPerPieceKg,
          quantity: result.quantity,
          totalWeightKg: result.totalWeightKg,
          materialCost: result.materialCost,
          wastageCost: result.wastageCost,
          machiningCost: result.machiningCost,
          setupCost: result.setupCost,
          finishingCost: result.finishingCost,
          pricePerPiece: result.pricePerPiece,
          totalPrice: result.totalPrice,
        }),
      });
      setSavedMsg("Calculation saved to your history.");
    } catch {
      setSavedMsg("Failed to save calculation.");
    } finally {
      setSaving(false);
    }
  }

  function handleGenerateQuotation() {
    if (!result) return;
    const params = new URLSearchParams({
      material: currentMaterial.name,
      shape: shapeName,
      dims: JSON.stringify({ ...numericDims, unit }),
      qty: String(result.quantity),
      weight: String(result.totalWeightKg),
      materialCost: String(result.materialCost),
      machiningCost: String(result.machiningCost),
      setupCost: String(result.setupCost),
      finishingCost: String(result.finishingCost),
      total: String(result.totalPrice),
    });
    router.push(`/quotation?${params.toString()}`);
  }

  const shapeGroups: { group: string; items: ReturnType<typeof getShapes> }[] = SHAPE_CATEGORIES.map(
    (g) => ({ group: g.group, items: shapes.filter((s) => g.shapes.includes(s.name)) })
  );

  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* LEFT: Inputs */}
      <div className="space-y-5 lg:col-span-7">
        {/* Material */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wide text-slate-700">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-slate-900 text-xs text-yellow-400">1</span>
            Material
          </h3>
          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {materials.map((m) => (
              <button
                key={m.id}
                onClick={() => setSelectedMaterialId(m.id)}
                className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                  selectedMaterialId === m.id
                    ? "border-yellow-400 bg-yellow-50 ring-1 ring-yellow-400"
                    : "border-slate-200 hover:border-slate-300"
                }`}
              >
                <span className="block font-medium text-slate-800">{m.name}</span>
                <span className="text-[11px] text-slate-500">₹{m.pricePerKg}/kg</span>
              </button>
            ))}
            <button
              onClick={() => setSelectedMaterialId("custom")}
              className={`rounded-lg border px-3 py-2 text-left text-sm transition ${
                selectedMaterialId === "custom"
                  ? "border-yellow-400 bg-yellow-50 ring-1 ring-yellow-400"
                  : "border-slate-200 hover:border-slate-300"
              }`}
            >
              <span className="block font-medium text-slate-800">Custom Material</span>
              <span className="text-[11px] text-slate-500">Define your own</span>
            </button>
          </div>

          {selectedMaterialId === "custom" && (
            <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
              {[
                ["name", "Name"],
                ["density", "Density (g/cm³)"],
                ["pricePerKg", "Price/kg (₹)"],
                ["machiningRate", "Machining ₹/kg"],
                ["setupCost", "Setup Cost (₹)"],
                ["finishingCost", "Finishing ₹/pc"],
                ["wastagePercent", "Wastage %"],
              ].map(([k, label]) => (
                <label key={k} className="col-span-2 flex flex-col gap-1 sm:col-span-1">
                  <span className="text-xs text-slate-500">{label}</span>
                  <input
                    type={k === "name" ? "text" : "number"}
                    value={String(customMaterial[k as keyof typeof customMaterial])}
                    onChange={(e) =>
                      setCustomMaterial((prev) => ({
                        ...prev,
                        [k]: k === "name" ? e.target.value : parseFloat(e.target.value) || 0,
                      }))
                    }
                    className="rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
                  />
                </label>
              ))}
            </div>
          )}
        </section>

        {/* Shape */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <h3 className="mb-3 flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wide text-slate-700">
            <span className="grid h-7 w-7 place-items-center rounded-md bg-slate-900 text-xs text-yellow-400">2</span>
            Select Shape
          </h3>
          {shapeGroups.map((g) => (
            <div key={g.group} className="mb-2">
              <p className="mb-2 text-xs font-semibold uppercase tracking-wide text-slate-400">{g.group}</p>
              <div className="grid grid-cols-2 gap-2 sm:grid-cols-3">
                {g.items.map((s) => (
                  <button
                    key={s.id}
                    onClick={() => setShapeName(s.name)}
                    className={`rounded-lg border px-3 py-2.5 text-sm font-medium transition ${
                      shapeName === s.name
                        ? "border-slate-900 bg-slate-900 text-white"
                        : "border-slate-200 text-slate-600 hover:border-slate-400"
                    }`}
                  >
                    {s.name}
                  </button>
                ))}
              </div>
            </div>
          ))}
        </section>

        {/* Dimensions */}
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="flex items-center gap-2 font-display text-sm font-semibold uppercase tracking-wide text-slate-700">
              <span className="grid h-7 w-7 place-items-center rounded-md bg-slate-900 text-xs text-yellow-400">3</span>
              Dimensions
            </h3>
            <div className="flex items-center gap-1 rounded-md bg-slate-100 p-1">
              {UNITS.map((u) => (
                <button
                  key={u.value}
                  onClick={() => setUnit(u.value)}
                  className={`rounded px-3 py-1 text-xs font-semibold transition ${
                    unit === u.value ? "bg-slate-900 text-white" : "text-slate-600"
                  }`}
                >
                  {u.label}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
            {activeShape.fields.map((f) => (
              <label key={f.key} className="flex flex-col gap-1">
                <span className="text-sm font-medium text-slate-700">
                  {f.label} <span className="text-slate-400">({unit})</span>
                </span>
                <div className="relative">
                  <input
                    type="number"
                    min="0"
                    step="any"
                    value={dims[f.key] ?? ""}
                    onChange={(e) => setDims((p) => ({ ...p, [f.key]: e.target.value }))}
                    className="w-full rounded-md border border-slate-300 px-3 py-2.5 text-sm font-tech focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
                  />
                </div>
              </label>
            ))}
          </div>

          <div className="mt-4">
            <label className="flex flex-col gap-1">
              <span className="text-sm font-medium text-slate-700">Quantity (pieces)</span>
              <input
                type="number"
                min="1"
                value={quantity}
                onChange={(e) => setQuantity(e.target.value)}
                className="w-full max-w-[180px] rounded-md border border-slate-300 px-3 py-2.5 text-sm font-tech focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400"
              />
            </label>
          </div>

          {error && (
            <div className="mt-3 rounded-md bg-red-50 px-3 py-2 text-sm text-red-600">{error}</div>
          )}

          <div className="mt-5 flex flex-wrap gap-3">
            <button
              onClick={handleCalculate}
              className="rounded-md bg-yellow-400 px-6 py-3 text-sm font-bold text-slate-900 shadow-lg shadow-yellow-400/25 transition hover:bg-yellow-300"
            >
              CALCULATE
            </button>
            <button
              onClick={handleReset}
              className="rounded-md border border-slate-300 px-6 py-3 text-sm font-semibold text-slate-600 transition hover:bg-slate-50"
            >
              RESET
            </button>
          </div>
        </section>
      </div>

      {/* RIGHT: 3D + Results */}
      <div className="space-y-5 lg:col-span-5">
        <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-100 px-4 py-2.5">
            <span className="text-sm font-semibold text-slate-700">3D Preview</span>
            <span className="text-xs text-slate-400">{shapeName}</span>
          </div>
          <Shape3D shape={shapeName} dims={numericDims} />
        </section>

        {result ? (
          <section className="animate-fade-up rounded-2xl bg-[#0b1220] p-6 text-white shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h3 className="font-display text-lg font-bold">Calculation Result</h3>
              <span className="rounded-full bg-yellow-400/20 px-3 py-1 text-xs font-semibold text-yellow-400">
                {currentMaterial.name}
              </span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-sm">
              <ResultRow label="Volume" value={`${formatNumber(result.volumeCm3)} cm³`} />
              <ResultRow label="Weight / pc" value={`${formatNumber(result.weightPerPieceKg)} kg`} />
              <ResultRow label="Quantity" value={`${result.quantity} pcs`} />
              <ResultRow label="Total Weight" value={`${formatNumber(result.totalWeightKg)} kg`} />
              <ResultRow label="Material Cost" value={formatINR(result.materialCost)} />
              <ResultRow label="Wastage Cost" value={formatINR(result.wastageCost)} />
              <ResultRow label="Machining Cost" value={formatINR(result.machiningCost)} />
              <ResultRow label="Setup Cost" value={formatINR(result.setupCost)} />
              <ResultRow label="Finishing Cost" value={formatINR(result.finishingCost)} />
              <ResultRow label="Price / piece" value={formatINR(result.pricePerPiece)} />
            </div>

            <div className="mt-4 flex items-center justify-between rounded-lg bg-gradient-to-r from-yellow-400 to-amber-500 px-4 py-3">
              <span className="text-sm font-semibold text-slate-900">Total Estimated Price</span>
              <span className="font-display text-2xl font-extrabold text-slate-900">
                {formatINR(result.totalPrice)}
              </span>
            </div>

            <div className="mt-5 flex flex-col gap-2">
              <button
                onClick={handleGenerateQuotation}
                className="rounded-md bg-yellow-400 px-4 py-3 text-sm font-bold text-slate-900 transition hover:bg-yellow-300"
              >
                GENERATE QUOTATION
              </button>
              <button
                onClick={handleSave}
                disabled={saving}
                className="rounded-md bg-white/10 px-4 py-3 text-sm font-semibold text-white transition hover:bg-white/20 disabled:opacity-50"
              >
                {saving ? "Saving..." : "SAVE CALCULATION"}
              </button>
            </div>
            {savedMsg && <p className="mt-2 text-center text-xs text-green-400">{savedMsg}</p>}
          </section>
        ) : (
          <section className="rounded-2xl border border-dashed border-slate-300 bg-white p-8 text-center text-slate-400">
            <div className="mb-2 text-3xl">📐</div>
            <p className="text-sm">
              Enter dimensions and click <strong className="text-slate-600">CALCULATE</strong> to see
              volume, weight and estimated price.
            </p>
          </section>
        )}

        <p className="rounded-lg bg-slate-100 px-4 py-3 text-xs leading-relaxed text-slate-500">
          ⚠️ <strong>Estimated price only.</strong> Final quotation depends on drawing, material grade,
          tolerance, machining operations, quantity and inspection requirements.
        </p>
      </div>
    </div>
  );
}

function ResultRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md bg-white/5 p-2.5">
      <span className="block text-[11px] uppercase tracking-wide text-slate-400">{label}</span>
      <span className="font-tech text-sm font-semibold text-white">{value}</span>
    </div>
  );
}

"use client";

import { useEffect, useState } from "react";

interface Material {
  id: number;
  name: string;
  density: number;
  pricePerKg: number;
  machiningRate: number;
  setupCost: number;
  finishingCost: number;
  wastagePercent: number;
  active: boolean;
  custom: boolean;
}

const EMPTY = {
  name: "",
  density: "7.85",
  pricePerKg: "80",
  machiningRate: "55",
  setupCost: "0",
  finishingCost: "0",
  wastagePercent: "5",
};

export default function AdminMaterials() {
  const [materials, setMaterials] = useState<Material[]>([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState<Material | null>(null);
  const [form, setForm] = useState(EMPTY);
  const [showAdd, setShowAdd] = useState(false);
  const [msg, setMsg] = useState("");

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/admin/materials");
      if (res.ok) setMaterials(await res.json());
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  function startEdit(m: Material) {
    setEditing(m);
    setForm({
      name: m.name,
      density: String(m.density),
      pricePerKg: String(m.pricePerKg),
      machiningRate: String(m.machiningRate),
      setupCost: String(m.setupCost),
      finishingCost: String(m.finishingCost),
      wastagePercent: String(m.wastagePercent),
    });
    setShowAdd(false);
  }

  function startAdd() {
    setEditing(null);
    setForm(EMPTY);
    setShowAdd(true);
  }

  async function save() {
    setMsg("");
    const payload = {
      name: form.name,
      density: parseFloat(form.density),
      pricePerKg: parseFloat(form.pricePerKg),
      machiningRate: parseFloat(form.machiningRate),
      setupCost: parseFloat(form.setupCost) || 0,
      finishingCost: parseFloat(form.finishingCost) || 0,
      wastagePercent: parseFloat(form.wastagePercent) || 5,
    };

    try {
      if (editing) {
        const res = await fetch(`/api/materials/${editing.id}`, {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        if (!res.ok) {
          setMsg("Failed to update.");
          return;
        }
      } else {
        const res = await fetch("/api/materials", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ ...payload, active: true, custom: true }),
        });
        if (!res.ok) {
          setMsg("Failed to create.");
          return;
        }
      }
      setMsg("Saved successfully.");
      setShowAdd(false);
      setEditing(null);
      load();
    } catch {
      setMsg("Network error.");
    }
  }

  async function deactivate(id: number) {
    await fetch(`/api/materials/${id}`, { method: "DELETE" });
    load();
  }

  const inputCls = "w-full rounded-md border border-slate-300 px-3 py-2 text-sm focus:border-yellow-400 focus:ring-1 focus:ring-yellow-400";

  return (
    <div>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm text-slate-500">
          Manage material density, price per kg, machining rates, setup/finishing costs and wastage percentage.
        </p>
        <button onClick={startAdd} className="rounded-md bg-yellow-400 px-4 py-2 text-sm font-bold text-slate-900 transition hover:bg-yellow-300">
          + Add Material
        </button>
      </div>

      {msg && <p className="mb-3 text-sm text-green-600">{msg}</p>}

      {/* Editor */}
      {(showAdd || editing) && (
        <div className="mb-6 rounded-xl border border-yellow-300 bg-yellow-50 p-5">
          <h4 className="mb-3 font-display text-sm font-semibold text-slate-800">
            {editing ? `Edit: ${editing.name}` : "Add New Material"}
          </h4>
          <div className="grid gap-3 sm:grid-cols-3">
            <label className="flex flex-col gap-1"><span className="text-xs text-slate-500">Name</span>
              <input value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputCls} />
            </label>
            <label className="flex flex-col gap-1"><span className="text-xs text-slate-500">Density (g/cm³)</span>
              <input type="number" step="any" value={form.density} onChange={(e) => setForm({ ...form, density: e.target.value })} className={inputCls} />
            </label>
            <label className="flex flex-col gap-1"><span className="text-xs text-slate-500">Price/kg (₹)</span>
              <input type="number" step="any" value={form.pricePerKg} onChange={(e) => setForm({ ...form, pricePerKg: e.target.value })} className={inputCls} />
            </label>
            <label className="flex flex-col gap-1"><span className="text-xs text-slate-500">Machining Rate (₹/kg)</span>
              <input type="number" step="any" value={form.machiningRate} onChange={(e) => setForm({ ...form, machiningRate: e.target.value })} className={inputCls} />
            </label>
            <label className="flex flex-col gap-1"><span className="text-xs text-slate-500">Setup Cost (₹)</span>
              <input type="number" step="any" value={form.setupCost} onChange={(e) => setForm({ ...form, setupCost: e.target.value })} className={inputCls} />
            </label>
            <label className="flex flex-col gap-1"><span className="text-xs text-slate-500">Finishing Cost (₹/pc)</span>
              <input type="number" step="any" value={form.finishingCost} onChange={(e) => setForm({ ...form, finishingCost: e.target.value })} className={inputCls} />
            </label>
            <label className="flex flex-col gap-1"><span className="text-xs text-slate-500">Wastage %</span>
              <input type="number" step="any" value={form.wastagePercent} onChange={(e) => setForm({ ...form, wastagePercent: e.target.value })} className={inputCls} />
            </label>
          </div>
          <div className="mt-4 flex gap-2">
            <button onClick={save} className="rounded-md bg-slate-900 px-5 py-2 text-sm font-semibold text-white transition hover:bg-slate-800">Save</button>
            <button onClick={() => { setShowAdd(false); setEditing(null); }} className="rounded-md border border-slate-300 px-5 py-2 text-sm text-slate-600">Cancel</button>
          </div>
        </div>
      )}

      {loading ? (
        <div className="shimmer h-40 rounded-xl" />
      ) : (
        <div className="overflow-x-auto rounded-xl border border-slate-200 bg-white shadow-sm">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
              <tr>
                <th className="px-4 py-3">Name</th>
                <th className="px-4 py-3">Density (g/cm³)</th>
                <th className="px-4 py-3">Price/kg (₹)</th>
                <th className="px-4 py-3">Machining (₹/kg)</th>
                <th className="px-4 py-3">Setup (₹)</th>
                <th className="px-4 py-3">Finishing (₹/pc)</th>
                <th className="px-4 py-3">Wastage %</th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {materials.map((m) => (
                <tr key={m.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-medium text-slate-900">{m.name}</td>
                  <td className="px-4 py-3">{m.density}</td>
                  <td className="px-4 py-3">₹{m.pricePerKg}</td>
                  <td className="px-4 py-3">₹{m.machiningRate}</td>
                  <td className="px-4 py-3">₹{m.setupCost}</td>
                  <td className="px-4 py-3">₹{m.finishingCost}</td>
                  <td className="px-4 py-3">{m.wastagePercent}%</td>
                  <td className="px-4 py-3 text-right">
                    <div className="flex justify-end gap-2">
                      <button onClick={() => startEdit(m)} className="rounded bg-slate-900 px-2.5 py-1 text-xs text-white">Edit</button>
                      {m.custom && (
                        <button onClick={() => deactivate(m.id)} className="rounded border border-red-200 px-2.5 py-1 text-xs text-red-600">Remove</button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}

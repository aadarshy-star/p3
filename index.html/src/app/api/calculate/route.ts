import {
  calculate,
  getShapeByName,
  type CalculationInput,
  type MaterialInput,
  type Unit,
} from "@/lib/engineering";
import { db } from "@/db";
import { materials } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

const VALID_UNITS = ["mm", "cm", "inch"];

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { materialId, material, shape: shapeName, dims, unit, quantity } = body;

    if (!shapeName || !dims || !unit || !VALID_UNITS.includes(unit)) {
      return Response.json({ error: "Missing or invalid input" }, { status: 400 });
    }

    const shape = getShapeByName(shapeName);
    if (!shape) {
      return Response.json({ error: "Unknown shape" }, { status: 400 });
    }

    let mat: MaterialInput;
    if (materialId) {
      const rows = await db.select().from(materials).where(eq(materials.id, Number(materialId))).limit(1);
      const m = rows[0];
      if (!m) return Response.json({ error: "Material not found" }, { status: 404 });
      mat = {
        name: m.name,
        density: m.density,
        pricePerKg: m.pricePerKg,
        machiningRate: m.machiningRate,
        setupCost: m.setupCost,
        finishingCost: m.finishingCost,
        wastagePercent: m.wastagePercent,
      };
    } else if (material && typeof material === "object") {
      mat = material as MaterialInput;
      if (!mat.name || !Number.isFinite(Number(mat.density))) {
        return Response.json({ error: "Invalid material" }, { status: 400 });
      }
    } else {
      return Response.json({ error: "Material required" }, { status: 400 });
    }

    // Validate dimensions
    const normalizedDims: Record<string, number> = {};
    for (const f of shape.fields) {
      const raw = Number(dims[f.key]);
      if (!Number.isFinite(raw)) {
        return Response.json({ error: `Invalid ${f.label}` }, { status: 400 });
      }
      normalizedDims[f.key] = raw;
    }

    const qty = Math.max(1, Math.floor(Number(quantity) || 1));

    const result = calculate({
      material: mat,
      shape,
      dims: normalizedDims,
      unit: unit as Unit,
      quantity: qty,
    });

    return Response.json({
      ...result,
      materialName: mat.name,
      shape: shape.name,
      dimensions: normalizedDims,
      unit,
    });
  } catch (e) {
    return Response.json({ error: "Server error" }, { status: 500 });
  }
}

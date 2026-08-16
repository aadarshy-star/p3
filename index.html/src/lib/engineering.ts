// Engineering calculation engine for Mech Master
// All internal volume computation is in cm^3 (using cm as the base unit).

export type Unit = "mm" | "cm" | "inch";

export function unitToCm(unit: Unit): number {
  switch (unit) {
    case "mm":
      return 0.1;
    case "cm":
      return 1;
    case "inch":
      return 2.54;
  }
}

export const UNIT_LABELS: Record<Unit, string> = { mm: "mm", cm: "cm", inch: "inch" };

export interface DimensionField {
  key: string;
  label: string;
  short: string;
  kind: "length" | "inner" | "none";
  required?: boolean;
}

export interface ShapeDefinition {
  id: string;
  name: string;
  group: "Basic Shapes" | "Advanced Shapes";
  fields: DimensionField[];
  // Returns volume in cm^3
  volume: (dims: Record<string, number>, unit: Unit) => number;
}

const conv = (v: number, unit: Unit) => v * unitToCm(unit);

const shapes: ShapeDefinition[] = [
  {
    id: "rectangular-plate",
    name: "Rectangular Plate",
    group: "Basic Shapes",
    fields: [
      { key: "length", label: "Length", short: "L", kind: "length", required: true },
      { key: "width", label: "Width", short: "W", kind: "length", required: true },
      { key: "thickness", label: "Thickness", short: "T", kind: "length", required: true },
    ],
    volume: (d, u) => conv(d.length, u) * conv(d.width, u) * conv(d.thickness, u),
  },
  {
    id: "rectangular-block",
    name: "Rectangular Block",
    group: "Basic Shapes",
    fields: [
      { key: "length", label: "Length", short: "L", kind: "length", required: true },
      { key: "width", label: "Width", short: "W", kind: "length", required: true },
      { key: "height", label: "Height", short: "H", kind: "length", required: true },
    ],
    volume: (d, u) => conv(d.length, u) * conv(d.width, u) * conv(d.height, u),
  },
  {
    id: "square-bar",
    name: "Square Bar",
    group: "Basic Shapes",
    fields: [
      { key: "side", label: "Side", short: "A", kind: "length", required: true },
      { key: "length", label: "Length", short: "L", kind: "length", required: true },
    ],
    volume: (d, u) => conv(d.side, u) * conv(d.side, u) * conv(d.length, u),
  },
  {
    id: "round-bar",
    name: "Round Bar",
    group: "Basic Shapes",
    fields: [
      { key: "diameter", label: "Diameter", short: "Ø", kind: "length", required: true },
      { key: "length", label: "Length", short: "L", kind: "length", required: true },
    ],
    volume: (d, u) => (Math.PI / 4) * Math.pow(conv(d.diameter, u), 2) * conv(d.length, u),
  },
  {
    id: "cylinder",
    name: "Cylinder",
    group: "Basic Shapes",
    fields: [
      { key: "diameter", label: "Diameter", short: "Ø", kind: "length", required: true },
      { key: "height", label: "Height", short: "H", kind: "length", required: true },
    ],
    volume: (d, u) => (Math.PI / 4) * Math.pow(conv(d.diameter, u), 2) * conv(d.height, u),
  },
  {
    id: "disc",
    name: "Disc",
    group: "Basic Shapes",
    fields: [
      { key: "diameter", label: "Diameter", short: "Ø", kind: "length", required: true },
      { key: "thickness", label: "Thickness", short: "T", kind: "length", required: true },
    ],
    volume: (d, u) => (Math.PI / 4) * Math.pow(conv(d.diameter, u), 2) * conv(d.thickness, u),
  },
  {
    id: "tube",
    name: "Tube",
    group: "Basic Shapes",
    fields: [
      { key: "outerDiameter", label: "Outer Diameter", short: "Øo", kind: "length", required: true },
      { key: "wallThickness", label: "Wall Thickness", short: "w", kind: "inner", required: true },
      { key: "length", label: "Length", short: "L", kind: "length", required: true },
    ],
    volume: (d, u) => {
      const ro = conv(d.outerDiameter, u) / 2;
      const ri = ro - conv(d.wallThickness, u);
      if (ri <= 0) return 0;
      return Math.PI * (ro * ro - ri * ri) * conv(d.length, u);
    },
  },
  {
    id: "ring",
    name: "Ring",
    group: "Basic Shapes",
    fields: [
      { key: "outerDiameter", label: "Outer Diameter", short: "Øo", kind: "length", required: true },
      { key: "innerDiameter", label: "Inner Diameter", short: "Øi", kind: "inner", required: true },
      { key: "thickness", label: "Thickness", short: "T", kind: "length", required: true },
    ],
    volume: (d, u) => {
      const ro = conv(d.outerDiameter, u) / 2;
      const ri = conv(d.innerDiameter, u) / 2;
      if (ri >= ro) return 0;
      return Math.PI * (ro * ro - ri * ri) * conv(d.thickness, u);
    },
  },
  {
    id: "hollow-cylinder",
    name: "Hollow Cylinder",
    group: "Advanced Shapes",
    fields: [
      { key: "outerDiameter", label: "Outer Diameter", short: "Øo", kind: "length", required: true },
      { key: "innerDiameter", label: "Inner Diameter", short: "Øi", kind: "inner", required: true },
      { key: "height", label: "Height", short: "H", kind: "length", required: true },
    ],
    volume: (d, u) => {
      const ro = conv(d.outerDiameter, u) / 2;
      const ri = conv(d.innerDiameter, u) / 2;
      if (ri >= ro) return 0;
      return Math.PI * (ro * ro - ri * ri) * conv(d.height, u);
    },
  },
  {
    id: "l-block",
    name: "L Block",
    group: "Advanced Shapes",
    fields: [
      { key: "length", label: "Length", short: "L", kind: "length", required: true },
      { key: "width", label: "Width", short: "W", kind: "length", required: true },
      { key: "height", label: "Height", short: "H", kind: "length", required: true },
      { key: "flange", label: "Flange Thickness", short: "F", kind: "inner", required: true },
    ],
    // L-shaped bar: fills the rectangle, minus the cut-out of size (L - F) x (W - F) in the corner.
    volume: (d, u) => {
      const L = conv(d.length, u);
      const W = conv(d.width, u);
      const t = conv(d.flange, u) / 2; // flange leg thickness (approx)
      // Standard L section area = L*W - (L - w)(W - w) where w is leg width; use flange as leg width
      const leg = Math.max(Math.min(t * 2, L, W), 0);
      const area = L * W - (L - leg) * (W - leg);
      return Math.max(area, 0) * conv(d.height, u);
    },
  },
  {
    id: "u-block",
    name: "U Block",
    group: "Advanced Shapes",
    fields: [
      { key: "length", label: "Length", short: "L", kind: "length", required: true },
      { key: "width", label: "Width", short: "W", kind: "length", required: true },
      { key: "height", label: "Height", short: "H", kind: "length", required: true },
      { key: "wall", label: "Wall Thickness", short: "w", kind: "inner", required: true },
    ],
    volume: (d, u) => {
      const L = conv(d.length, u);
      const W = conv(d.width, u);
      const wall = conv(d.wall, u);
      const inner = Math.max(L - 2 * wall, 0) * Math.max(W - 2 * wall, 0);
      const area = Math.max(L * W - inner, 0);
      return area * conv(d.height, u);
    },
  },
  {
    id: "step-block",
    name: "Step Block",
    group: "Advanced Shapes",
    fields: [
      { key: "length", label: "Total Length", short: "L", kind: "length", required: true },
      { key: "width", label: "Width", short: "W", kind: "length", required: true },
      { key: "height", label: "Base Height", short: "H", kind: "length", required: true },
      { key: "stepHeight", label: "Step Height", short: "Hs", kind: "length", required: true },
      { key: "stepLength", label: "Step Length", short: "Ls", kind: "inner", required: true },
    ],
    volume: (d, u) => {
      const L = conv(d.length, u);
      const W = conv(d.width, u);
      const Hs = conv(d.stepLength, u);
      const stepH = conv(d.stepHeight, u);
      const base = L * W * conv(d.height, u);
      const extra = Math.max(Math.min(Hs, L), 0) * W * stepH;
      return base + extra;
    },
  },
  {
    id: "custom-multi-section",
    name: "Custom Multi-Section",
    group: "Advanced Shapes",
    fields: [
      { key: "length", label: "Length", short: "L", kind: "length", required: true },
      { key: "width", label: "Width", short: "W", kind: "length", required: true },
      { key: "height", label: "Height", short: "H", kind: "length", required: true },
      { key: "fillFactor", label: "Fill Factor %", short: "F%", kind: "none", required: true },
    ],
    volume: (d, u) => {
      const f = Math.max(Math.min(d.fillFactor ?? 100, 100), 0) / 100;
      return conv(d.length, u) * conv(d.width, u) * conv(d.height, u) * f;
    },
  },
];

export function getShapes(): ShapeDefinition[] {
  return shapes;
}

export function getShapeByName(name: string): ShapeDefinition | undefined {
  return shapes.find((s) => s.name === name);
}

export interface MaterialInput {
  name: string;
  density: number; // g/cm^3
  pricePerKg: number; // INR
  machiningRate: number; // INR per kg
  setupCost: number;
  finishingCost: number;
  wastagePercent: number;
}

export interface CalculationInput {
  material: MaterialInput;
  shape: ShapeDefinition;
  dims: Record<string, number>;
  unit: Unit;
  quantity: number;
}

export interface CalculationResult {
  volumeCm3: number;
  weightPerPieceKg: number;
  quantity: number;
  totalWeightKg: number;
  materialCost: number;
  wastageWeightKg: number;
  wastageCost: number;
  machiningCost: number;
  setupCost: number;
  finishingCost: number;
  baseCost: number;
  pricePerPiece: number;
  totalPrice: number;
}

export function round2(n: number): number {
  return Math.round(n * 100) / 100;
}

export function calculate(input: CalculationInput): CalculationResult {
  const volumeCm3 = input.shape.volume(input.dims, input.unit);
  const density = input.material.density || 1;
  const weightPerPieceKg = volumeCm3 * density / 1000; // cm^3 * g/cm^3 / 1000 = kg
  const qty = Math.max(input.quantity, 1);
  const totalWeightKg = weightPerPieceKg * qty;

  const materialCost = totalWeightKg * input.material.pricePerKg;
  const wastageWeightKg = totalWeightKg * ((input.material.wastagePercent || 0) / 100);
  const wastageCost = wastageWeightKg * input.material.pricePerKg;
  const machiningCost = totalWeightKg * input.material.machiningRate;
  const setupCost = input.material.setupCost || 0;
  const finishingCost = (input.material.finishingCost || 0) * qty;

  const baseCost = materialCost + wastageCost + machiningCost + setupCost + finishingCost;
  const totalPrice = baseCost;
  const pricePerPiece = totalPrice / qty;

  return {
    volumeCm3: round2(volumeCm3),
    weightPerPieceKg: round2(weightPerPieceKg * 1000) / 1000,
    quantity: qty,
    totalWeightKg: round2(totalWeightKg * 1000) / 1000,
    materialCost: round2(materialCost),
    wastageWeightKg: round2(wastageWeightKg * 1000) / 1000,
    wastageCost: round2(wastageCost),
    machiningCost: round2(machiningCost),
    setupCost: round2(setupCost),
    finishingCost: round2(finishingCost),
    baseCost: round2(baseCost),
    pricePerPiece: round2(pricePerPiece),
    totalPrice: round2(totalPrice),
  };
}

export function formatINR(n: number): string {
  return "₹" + n.toLocaleString("en-IN", { maximumFractionDigits: 2 });
}

export function formatNumber(n: number): string {
  return n.toLocaleString("en-IN", { maximumFractionDigits: 3 });
}

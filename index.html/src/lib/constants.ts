export const COMPANY = {
  name: "Mech Master",
  tagline: "Precision VMC Machining & Engineering Solutions",
  address:
    "Plot no. PAP R-308, near Golden Garage, Sector 8, MIDC Industrial Area, Rabale, Navi Mumbai, Maharashtra 400701",
  mobile: "8108307506",
  email: "ravanop754@gmail.com",
  gstin: "",
};

export const companyMobileLink = `tel:+91${COMPANY.mobile}`;

export const SERVICES = [
  { title: "VMC Milling", icon: "⚙️", desc: "Vertical Machining Center milling for complex precision parts." },
  { title: "CNC Machining", icon: "🛠️", desc: "Computer-controlled machining for repeatable accuracy." },
  { title: "Precision Components", icon: "🎯", desc: "Tight-tolerance engineered components for critical applications." },
  { title: "Metal Plate Machining", icon: "🟦", desc: "Machining of steel, aluminium and alloy plates." },
  { title: "Drilling", icon: "🔩", desc: "Accurate drilling and hole-making operations." },
  { title: "Slotting", icon: "🔲", desc: "Keyways, slots and grooves machined to specification." },
  { title: "Custom Components", icon: "🧩", desc: "Bespoke parts built from your samples or requirements." },
  { title: "Drawing-Based Machining", icon: "📐", desc: "Direct manufacturing from engineering drawings & CAD files." },
];

export const WHY_US = [
  { title: "Precision Machining", icon: "🎯", desc: "VMC & CNC capability delivering micron-level accuracy and repeatability." },
  { title: "Quality-Focused", icon: "✅", desc: "Every component inspected and verified before dispatch." },
  { title: "Custom Solutions", icon: "🧩", desc: "Flexible manufacturing tailored to your exact requirement." },
  { title: "Drawing Support", icon: "📐", desc: "We manufacture directly from your drawings, CAD & STEP files." },
  { title: "Quotation System", icon: "📄", desc: "Fast, transparent and professional pricing estimates." },
];

export const SHAPE_CATEGORIES: { group: string; shapes: string[] }[] = [
  {
    group: "Basic Shapes",
    shapes: [
      "Rectangular Plate",
      "Rectangular Block",
      "Square Bar",
      "Round Bar",
      "Cylinder",
      "Disc",
      "Tube",
      "Ring",
    ],
  },
  {
    group: "Advanced Shapes",
    shapes: ["L Block", "U Block", "Step Block", "Hollow Cylinder", "Custom Multi-Section"],
  },
];

export const QUOTATION_STATUSES = [
  "pending",
  "under_review",
  "quoted",
  "accepted",
  "rejected",
  "completed",
] as const;

export const QUOTATION_STATUS_LABELS: Record<string, string> = {
  pending: "Pending",
  under_review: "Under Review",
  quoted: "Quoted",
  accepted: "Accepted",
  rejected: "Rejected",
  completed: "Completed",
};

export const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

export const ALLOWED_FILE_EXTENSIONS = [
  "pdf",
  "jpg",
  "jpeg",
  "png",
  "gif",
  "webp",
  "dxf",
  "dwg",
  "step",
  "stp",
  "iges",
  "igs",
  "stl",
];

export const ALLOWED_MIMES = [
  "application/pdf",
  "image/jpeg",
  "image/png",
  "image/gif",
  "image/webp",
  "image/vnd.dxf",
  "application/dxf",
  "application/acad",
  "application/octet-stream",
  "application/step",
  "model/step",
];

import { jsPDF } from "jspdf";
import autoTable from "jspdf-autotable";
import { COMPANY } from "./constants";
import { formatINR } from "./engineering";

export interface PdfQuotationData {
  quotationNumber: string;
  date: string;
  customerName: string;
  companyName: string;
  mobile: string;
  email: string;
  address: string;
  material: string;
  shape: string;
  dimensions: string;
  quantity: number;
  weightKg: number;
  materialCost: number;
  machiningCost: number;
  setupCost: number;
  finishingCost: number;
  otherCharges: number;
  taxPercent: number;
  total: number;
  surfaceFinish: string;
  tolerance: string;
  delivery: string;
  requirements: string;
}

export function generateQuotationPdf(data: PdfQuotationData): jsPDF {
  const doc = new jsPDF({ unit: "mm", format: "a4" });
  const pageW = doc.internal.pageSize.getWidth();
  const margin = 16;
  const tax = (data.total * data.taxPercent) / 100;
  const grandTotal = data.total + tax;

  // Header band
  doc.setFillColor(15, 23, 42);
  doc.rect(0, 0, pageW, 34, "F");
  doc.setFillColor(234, 179, 8);
  doc.rect(0, 34, pageW, 1.5, "F");

  doc.setTextColor(255, 255, 255);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(22);
  doc.text("MECH MASTER", margin, 15);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  doc.setTextColor(234, 179, 8);
  doc.text("Precision VMC Machining & Engineering Solutions", margin, 22);
  doc.setTextColor(200, 210, 230);
  doc.setFontSize(8);
  doc.text(
    COMPANY.address,
    margin,
    28
  );
  doc.text(
    `Mobile: ${COMPANY.mobile}   |   Email: ${COMPANY.email}`,
    margin,
    33
  );

  // Quotation title
  doc.setTextColor(15, 23, 42);
  doc.setFont("helvetica", "bold");
  doc.setFontSize(15);
  doc.text("QUOTATION", pageW - margin, 48, { align: "right" });

  doc.setFontSize(9);
  doc.setFont("helvetica", "normal");
  doc.text(`Quotation No: ${data.quotationNumber}`, pageW - margin, 55, { align: "right" });
  doc.text(`Date: ${data.date}`, pageW - margin, 60, { align: "right" });

  // Customer details
  doc.setFont("helvetica", "bold");
  doc.setFontSize(10);
  doc.text("Customer Details", margin, 55);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(9);
  let y = 61;
  const custLines = [
    `Name: ${data.customerName}`,
    data.companyName ? `Company: ${data.companyName}` : "",
    `Mobile: ${data.mobile}`,
    `Email: ${data.email}`,
    data.address ? `Address: ${data.address}` : "",
  ].filter(Boolean);
  custLines.forEach((line) => {
    doc.text(line, margin, y);
    y += 5;
  });

  // Job specification table
  autoTable(doc, {
    startY: y + 2,
    theme: "grid",
    head: [["Item", "Details"]],
    body: [
      ["Material", data.material],
      ["Shape", data.shape],
      ["Dimensions", data.dimensions],
      ["Quantity", String(data.quantity)],
      ["Estimated Weight", `${data.weightKg} kg`],
      ["Surface Finish", data.surfaceFinish || "-"],
      ["Tolerance", data.tolerance || "-"],
      ["Required By", data.delivery || "-"],
    ],
    headStyles: { fillColor: [15, 23, 42], fontSize: 9 },
    bodyStyles: { fontSize: 9 },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 45 } },
    margin: { left: margin, right: margin },
  });

  // Pricing table
  let lastY = (doc as any).lastAutoTable?.finalY ?? 120;
  autoTable(doc, {
    startY: lastY + 4,
    theme: "grid",
    head: [["Cost Component", "Amount (₹)"]],
    body: [
      ["Material Cost", formatINR(data.materialCost)],
      ["Machining Cost", formatINR(data.machiningCost)],
      ["Setup Cost", formatINR(data.setupCost)],
      ["Finishing Cost", formatINR(data.finishingCost)],
      ["Other Charges", formatINR(data.otherCharges)],
      ["Subtotal", formatINR(data.total)],
      [`GST (${data.taxPercent}%)`, formatINR(tax)],
    ],
    foot: [["Grand Total", formatINR(grandTotal)]],
    headStyles: { fillColor: [15, 23, 42], fontSize: 9 },
    bodyStyles: { fontSize: 9 },
    footStyles: { fillColor: [234, 179, 8], textColor: [15, 23, 42], fontStyle: "bold" },
    columnStyles: { 0: { fontStyle: "bold", cellWidth: 110 } },
    margin: { left: margin, right: margin },
  });

  lastY = (doc as any).lastAutoTable?.finalY ?? 200;

  // Terms
  lastY += 8;
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.setTextColor(15, 23, 42);
  doc.text("Terms & Conditions", margin, lastY);
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  const terms = [
    "1. Prices are indicative and subject to final drawing, material grade, tolerance and quantity confirmation.",
    "2. Goods are dispatched only after receipt of advance payment / purchase order.",
    "3. Any design changes after production will be charged additional.",
    "4. Delivery schedule is subject to material availability and workload.",
    "5. Payment terms: 50% advance, balance before dispatch (unless agreed otherwise).",
  ];
  terms.forEach((t) => {
    lastY += 4.5;
    doc.text(t, margin, lastY);
  });

  lastY += 6;
  doc.text(`Quotation Validity: 15 days from the date of issue.`, margin, lastY);
  lastY += 4.5;
  doc.text(`Delivery: Ex-works from ${COMPANY.address} unless specified.`, margin, lastY);

  if (data.requirements) {
    lastY += 6;
    doc.setFont("helvetica", "bold");
    doc.setFontSize(9);
    doc.text("Additional Requirements", margin, lastY);
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    const reqLines = doc.splitTextToSize(data.requirements, pageW - margin * 2);
    reqLines.forEach((line: string) => {
      lastY += 4;
      doc.text(line, margin, lastY);
    });
  }

  // Signature
  doc.setFont("helvetica", "bold");
  doc.setFontSize(9);
  doc.text("For MECH MASTER", pageW - margin, 268, { align: "right" });
  doc.setFont("helvetica", "normal");
  doc.setFontSize(8);
  doc.text("Authorized Signatory", pageW - margin, 273, { align: "right" });

  doc.setTextColor(150, 155, 165);
  doc.setFontSize(7);
  doc.text(
    "This is a system-generated quotation. For any clarification, contact Mech Master.",
    margin,
    285
  );

  return doc;
}

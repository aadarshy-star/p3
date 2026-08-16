import { db } from "@/db";
import { files, quotations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { randomBytes } from "crypto";
import { writeFile, mkdir } from "fs/promises";
import path from "path";
import { MAX_FILE_SIZE, ALLOWED_FILE_EXTENSIONS } from "@/lib/constants";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

function extFor(name: string): string {
  const e = path.extname(name).replace(".", "").toLowerCase();
  return e;
}

export async function POST(req: Request) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });

  const formData = await req.formData();
  const file = formData.get("file") as File | null;
  const quotationIdRaw = formData.get("quotationId") as string | null;

  if (!file) return Response.json({ error: "No file uploaded" }, { status: 400 });
  if (!quotationIdRaw) return Response.json({ error: "Quotation ID required" }, { status: 400 });

  const quotationId = Number(quotationIdRaw);
  const qRows = isNaN(quotationId)
    ? []
    : requireAdmin(user)
    ? await db.select().from(quotations).where(eq(quotations.id, quotationId)).limit(1)
    : await db
        .select()
        .from(quotations)
        .where(eq(quotations.id, quotationId))
        .limit(1);

  // For customers, ensure ownership
  if (!requireAdmin(user)) {
    const owned = await db
      .select()
      .from(quotations)
      .where(eq(quotations.id, quotationId))
      .limit(1);
    if (owned[0]?.userId !== user.id) {
      return Response.json({ error: "Not authorized" }, { status: 403 });
    }
  } else if (qRows.length === 0) {
    return Response.json({ error: "Quotation not found" }, { status: 404 });
  }

  if (file.size > MAX_FILE_SIZE) {
    return Response.json({ error: "File too large (max 10MB)" }, { status: 413 });
  }

  const originalName = file.name;
  const ext = extFor(originalName);
  if (!ALLOWED_FILE_EXTENSIONS.includes(ext)) {
    return Response.json(
      { error: `File type .${ext} not allowed. Use PDF, JPG, PNG, DXF, DWG, STEP or STP.` },
      { status: 415 }
    );
  }

  const bytes = Buffer.from(await file.arrayBuffer());
  const storedName = `${randomBytes(12).toString("hex")}.${ext}`;
  const dir = path.join(process.cwd(), "storage", "uploads");
  await mkdir(dir, { recursive: true });
  const filePath = path.join(dir, storedName);
  await writeFile(filePath, bytes);

  const [row] = await db
    .insert(files)
    .values({
      quotationId,
      filename: originalName,
      storedName,
      fileType: ext,
      mimeType: file.type || "application/octet-stream",
      filePath,
      sizeBytes: bytes.length,
    })
    .returning();

  return Response.json(row, { status: 201 });
}

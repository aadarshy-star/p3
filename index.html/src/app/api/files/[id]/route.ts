import { db } from "@/db";
import { files, quotations } from "@/db/schema";
import { eq } from "drizzle-orm";
import { readFile } from "fs/promises";
import { getCurrentUser } from "@/lib/session";
import { requireAdmin } from "@/lib/auth";

export const dynamic = "force-dynamic";

export async function GET(req: Request, { params }: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return Response.json({ error: "Unauthorized" }, { status: 401 });
  const { id } = await params;
  const url = new URL(req.url);
  const download = url.searchParams.get("download") === "1";

  const fileRows = await db.select().from(files).where(eq(files.id, Number(id))).limit(1);
  const file = fileRows[0];
  if (!file) return Response.json({ error: "Not found" }, { status: 404 });

  const isAdmin = requireAdmin(user);
  if (!isAdmin) {
    const qRows = await db
      .select()
      .from(quotations)
      .where(eq(quotations.id, file.quotationId))
      .limit(1);
    if (qRows[0]?.userId !== user.id) {
      return Response.json({ error: "Not authorized" }, { status: 403 });
    }
  }

  try {
    const bytes = await readFile(file.filePath);
    const disposition = download ? "attachment" : "inline";
    return new Response(new Uint8Array(bytes), {
      headers: {
        "Content-Type": file.mimeType || "application/octet-stream",
        "Content-Disposition": `${disposition}; filename="${file.filename}"`,
        "Cache-Control": "private, no-store",
      },
    });
  } catch {
    return Response.json({ error: "File missing" }, { status: 404 });
  }
}

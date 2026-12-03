import { getCurrentUser } from "@/lib/auth";
import { can } from "@/lib/rbac";
import { prisma } from "@/lib/db";
import { readFile } from "fs/promises";
import { NextResponse } from "next/server";
import path from "path";

export async function GET(_request: Request, context: { params: Promise<{ id: string }> }) {
  const user = await getCurrentUser();
  if (!user) return NextResponse.json({ error: "Sign in required" }, { status: 401 });
  const { id } = await context.params;
  const document = await prisma.supplierDocument.findUnique({ include: { supplier: true }, where: { id } });
  if (!document) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const allowed = document.supplier.userId === user.id || can(user, "suppliers.review");
  if (!allowed) return NextResponse.json({ error: "Not found" }, { status: 404 });
  const bytes = await readFile(path.join(process.cwd(), "data", "uploads", document.storedName));
  return new NextResponse(bytes, {
    headers: {
      "Content-Type": document.mime,
      "Content-Disposition": `attachment; filename="${document.filename.replace(/"/g, "")}"`,
      "Cache-Control": "private, no-store",
    },
  });
}

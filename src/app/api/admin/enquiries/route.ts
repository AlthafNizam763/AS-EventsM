import { NextResponse } from "next/server";
import { z } from "zod";
import { isAdminAuthenticated } from "@/lib/auth";
import { getDb, getEnquiries } from "@/lib/db";

export const dynamic = "force-dynamic";

const updateSchema = z.object({
  id: z.number().int().positive(),
  status: z.enum(["Pending", "Contacted", "Confirmed", "Completed", "Cancelled"]),
  adminNotes: z.string().max(1000).optional(),
});

export async function GET() {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  return NextResponse.json({ enquiries: getEnquiries() });
}

export async function PATCH(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  try {
    const body = await request.json();
    const parsed = updateSchema.safeParse(body);
    if (!parsed.success) {
      return NextResponse.json({ error: "Invalid update payload" }, { status: 400 });
    }
    const db = getDb();
    db.prepare(
      "UPDATE enquiries SET status = ?, admin_notes = COALESCE(?, admin_notes) WHERE id = ?"
    ).run(parsed.data.status, parsed.data.adminNotes ?? null, parsed.data.id);

    return NextResponse.json({ ok: true });
  } catch (error) {
    console.error("Failed to update enquiry:", error);
    return NextResponse.json({ error: "Update failed" }, { status: 500 });
  }
}

export async function DELETE(request: Request) {
  if (!(await isAdminAuthenticated())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { searchParams } = new URL(request.url);
  const id = Number(searchParams.get("id"));
  if (!Number.isInteger(id) || id <= 0) {
    return NextResponse.json({ error: "Invalid ID" }, { status: 400 });
  }
  const db = getDb();
  db.prepare("DELETE FROM enquiries WHERE id = ?").run(id);
  return NextResponse.json({ ok: true });
}

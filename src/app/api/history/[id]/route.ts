import { db } from "@/db";
import { notesHistory } from "@/db/schema";
import { eq } from "drizzle-orm";

export const dynamic = "force-dynamic";

export async function PATCH(
  request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) {
      return Response.json({ error: "Invalid id." }, { status: 400 });
    }
    const body = await request.json();

    const [row] = await db
      .update(notesHistory)
      .set({ isFavorite: Boolean(body?.isFavorite) })
      .where(eq(notesHistory.id, numericId))
      .returning();

    if (!row) {
      return Response.json({ error: "Not found." }, { status: 404 });
    }

    return Response.json({ ok: true, isFavorite: row.isFavorite });
  } catch (err) {
    console.error("history patch error", err);
    return Response.json({ error: "Could not update entry." }, { status: 500 });
  }
}

export async function DELETE(
  _request: Request,
  { params }: { params: Promise<{ id: string }> },
) {
  try {
    const { id } = await params;
    const numericId = Number(id);
    if (!Number.isFinite(numericId)) {
      return Response.json({ error: "Invalid id." }, { status: 400 });
    }

    await db.delete(notesHistory).where(eq(notesHistory.id, numericId));
    return Response.json({ ok: true });
  } catch (err) {
    console.error("history delete error", err);
    return Response.json({ error: "Could not delete entry." }, { status: 500 });
  }
}

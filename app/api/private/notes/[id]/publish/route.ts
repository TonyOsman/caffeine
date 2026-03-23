import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth";
import { publishNote, unpublishNote } from "@/lib/notes";

const schema = z.object({
  action: z.enum(["publish", "unpublish"])
});

export async function POST(request: NextRequest, context: { params: Promise<{ id: string }> }) {
  try {
    assertAdmin(request);
    const { id } = await context.params;
    const payload = schema.parse(await request.json());
    const note = payload.action === "publish" ? await publishNote(id) : await unpublishNote(id);
    return NextResponse.json(note);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}
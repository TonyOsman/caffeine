import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { assertAdmin } from "@/lib/auth";
import { createOrUpdateNote } from "@/lib/notes";
import { recomputeGraphForNote, updateSearchIndex } from "@/lib/jobs";

const schema = z.object({
  id: z.string().optional(),
  title: z.string().min(1),
  contentMd: z.string().min(1),
  tags: z.array(z.string()).optional()
});

export async function POST(request: NextRequest) {
  try {
    assertAdmin(request);
    const payload = schema.parse(await request.json());
    const note = await createOrUpdateNote(payload);
    await recomputeGraphForNote(note.id);
    await updateSearchIndex(note.id);
    return NextResponse.json(note);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 400 });
  }
}

export async function PUT(request: NextRequest) {
  return POST(request);
}
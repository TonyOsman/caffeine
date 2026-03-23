import { NextResponse } from "next/server";
import { findRelatedNotes } from "@/lib/notes";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const related = await findRelatedNotes(slug);
  return NextResponse.json(related);
}
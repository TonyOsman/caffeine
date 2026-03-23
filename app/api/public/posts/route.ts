import { NextResponse } from "next/server";
import { listPublishedNotes } from "@/lib/notes";

export async function GET() {
  const posts = await listPublishedNotes();
  return NextResponse.json(posts);
}
import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { NoteStatus } from "@prisma/client";

export async function GET(_request: Request, context: { params: Promise<{ slug: string }> }) {
  const { slug } = await context.params;
  const post = await db.note.findFirst({
    where: { slug, status: NoteStatus.PUBLISHED },
    include: {
      tags: {
        include: {
          tag: true
        }
      }
    }
  });

  if (!post) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  return NextResponse.json(post);
}
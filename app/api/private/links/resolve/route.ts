import { NextRequest, NextResponse } from "next/server";
import { assertAdmin } from "@/lib/auth";
import { resolveWikiLinks } from "@/lib/notes";

export async function GET(request: NextRequest) {
  try {
    assertAdmin(request);
    const query = request.nextUrl.searchParams.get("q") ?? "";
    const items = await resolveWikiLinks(query);
    return NextResponse.json(items);
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 401 });
  }
}
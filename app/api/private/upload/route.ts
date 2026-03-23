import { NextRequest, NextResponse } from "next/server";
import { assertAdmin } from "@/lib/auth";

export async function POST(request: NextRequest) {
  try {
    assertAdmin(request);
    const formData = await request.formData();
    const file = formData.get("file") as File | null;

    if (!file) {
      return NextResponse.json({ error: "Missing file" }, { status: 400 });
    }

    return NextResponse.json({
      filename: file.name,
      size: file.size,
      url: `/uploads/${encodeURIComponent(file.name)}`
    });
  } catch (error) {
    return NextResponse.json({ error: (error as Error).message }, { status: 401 });
  }
}
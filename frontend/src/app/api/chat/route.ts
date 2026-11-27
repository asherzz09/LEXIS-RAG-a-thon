import { NextRequest, NextResponse } from "next/server";
import { processChatQuery } from "@/lib/server-store";

export async function POST(req: NextRequest) {
  try {
    const usn = req.headers.get("x-student-usn") || "";
    const { message } = await req.json();
    const result = processChatQuery(usn, message || "");
    return NextResponse.json(result);
  } catch (err: any) {
    return NextResponse.json({ detail: err.message }, { status: 500 });
  }
}

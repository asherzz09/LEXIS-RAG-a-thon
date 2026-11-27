import { NextRequest, NextResponse } from "next/server";
import { getIa2Schedule } from "@/lib/server-store";

export async function GET(req: NextRequest) {
  const usn = req.headers.get("x-student-usn");
  if (!usn) {
    return NextResponse.json(
      { detail: "Missing X-Student-USN header" },
      { status: 401 }
    );
  }
  const data = getIa2Schedule(usn);
  if (!data) {
    return NextResponse.json({ detail: "Schedule not found" }, { status: 404 });
  }
  return NextResponse.json(data);
}

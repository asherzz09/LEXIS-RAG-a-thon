import { NextRequest, NextResponse } from "next/server";
import { getAttendance } from "@/lib/server-store";

export async function GET(req: NextRequest) {
  const usn = req.headers.get("x-student-usn");
  if (!usn) {
    return NextResponse.json(
      { detail: "Missing X-Student-USN header" },
      { status: 401 }
    );
  }
  const att = getAttendance(usn);
  if (!att) {
    return NextResponse.json(
      { detail: "Attendance not found" },
      { status: 404 }
    );
  }
  return NextResponse.json(att);
}

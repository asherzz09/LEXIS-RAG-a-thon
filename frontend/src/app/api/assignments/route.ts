import { NextRequest, NextResponse } from "next/server";
import { getAssignments } from "@/lib/server-store";

export async function GET(req: NextRequest) {
  const usn = req.headers.get("x-student-usn");
  if (!usn) {
    return NextResponse.json(
      { detail: "Missing X-Student-USN header" },
      { status: 401 }
    );
  }
  const assignments = getAssignments(usn);
  return NextResponse.json({ assignments });
}

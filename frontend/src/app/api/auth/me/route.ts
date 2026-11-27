import { NextRequest, NextResponse } from "next/server";
import { getStudentByUsn } from "@/lib/server-store";

export async function GET(req: NextRequest) {
  const usn = req.headers.get("x-student-usn");
  if (!usn) {
    return NextResponse.json(
      { detail: "Missing X-Student-USN header" },
      { status: 401 }
    );
  }
  const student = getStudentByUsn(usn);
  if (!student) {
    return NextResponse.json(
      { detail: "Student not found" },
      { status: 401 }
    );
  }
  return NextResponse.json({ student });
}

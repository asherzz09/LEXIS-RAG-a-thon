import { NextRequest, NextResponse } from "next/server";
import { toggleAssignment } from "@/lib/server-store";

export async function PATCH(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  const usn = req.headers.get("x-student-usn");
  if (!usn) {
    return NextResponse.json(
      { detail: "Missing X-Student-USN header" },
      { status: 401 }
    );
  }
  const { completed } = await req.json();
  const updated = toggleAssignment(usn, params.id, Boolean(completed));
  if (!updated) {
    return NextResponse.json(
      { detail: "Assignment not found" },
      { status: 404 }
    );
  }
  return NextResponse.json({ assignment: updated });
}

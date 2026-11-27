import { NextRequest, NextResponse } from "next/server";
import { loginStudent } from "@/lib/server-store";

export async function POST(req: NextRequest) {
  try {
    const { email, password } = await req.json();
    const student = loginStudent(email, password);
    if (!student) {
      return NextResponse.json(
        { detail: "Invalid email or USN password" },
        { status: 401 }
      );
    }
    return NextResponse.json({ student });
  } catch (err: any) {
    return NextResponse.json({ detail: err.message }, { status: 400 });
  }
}

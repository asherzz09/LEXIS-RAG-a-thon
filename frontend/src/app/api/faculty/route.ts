import { NextResponse } from "next/server";
import { getFaculty } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json(getFaculty());
}

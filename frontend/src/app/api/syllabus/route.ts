import { NextResponse } from "next/server";
import { getSyllabus } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json(getSyllabus());
}

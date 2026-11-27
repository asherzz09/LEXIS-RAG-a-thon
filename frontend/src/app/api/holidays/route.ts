import { NextResponse } from "next/server";
import { getHolidays } from "@/lib/server-store";

export async function GET() {
  return NextResponse.json(getHolidays());
}

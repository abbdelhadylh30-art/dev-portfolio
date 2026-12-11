import { NextResponse } from "next/server";
import { nowSection } from "@/lib/now-notes";

/** Public, read-only snapshot. Update the source file to change this section. */
export async function GET() {
  return NextResponse.json({
    source: "fallback",
    blurb: nowSection.blurb,
    updatedAt: nowSection.updatedAt,
  });
}

import { NextResponse } from "next/server";
import { creatorDbGuard, errorResponse } from "@/lib/creator/guard";
import { restoreDefaultPillars } from "@/lib/creator/pillar-store";

/*
  POST /api/creator/pillars/restore → { pillars }
  Adds back any default pillar that has no row; existing rows are untouched.
*/

export const runtime = "nodejs";

export async function POST() {
  const blocked = await creatorDbGuard();
  if (blocked) return blocked;
  try {
    return NextResponse.json({ pillars: await restoreDefaultPillars() });
  } catch (err) {
    return errorResponse(err, "Database error");
  }
}

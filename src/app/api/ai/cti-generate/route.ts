import { NextResponse } from "next/server";

export async function POST() {
  return NextResponse.json(
    { error: "not_implemented", phase: 2, message: "CTI generation arrives in Phase 2A." },
    { status: 501 },
  );
}

import { NextResponse } from "next/server";
import { getTvBrowseRows, hasTmdbToken } from "@/lib/tmdb";

export async function GET() {
  if (!hasTmdbToken()) {
    return NextResponse.json({ error: "TMDB_TOKEN is not set" }, { status: 503 });
  }

  try {
    const rows = await getTvBrowseRows();
    return NextResponse.json({ rows });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Series rows failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

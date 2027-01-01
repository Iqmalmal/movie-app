import { NextRequest, NextResponse } from "next/server";
import { getRecommendations, hasTmdbToken } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind") === "tv" ? "tv" : "movie";
  const id = request.nextUrl.searchParams.get("id") || "";
  if (!/^\d+$/.test(id)) {
    return NextResponse.json({ error: "Invalid title" }, { status: 400 });
  }
  if (!hasTmdbToken()) {
    return NextResponse.json({ error: "TMDB_TOKEN is not set" }, { status: 503 });
  }

  try {
    const results = await getRecommendations(kind, id);
    return NextResponse.json({ results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Recommendations failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

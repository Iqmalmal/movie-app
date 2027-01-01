import { NextRequest, NextResponse } from "next/server";
import { getRandomAnime } from "@/lib/anilist";
import { MediaKind } from "@/lib/media";
import { getRandomTmdbTitle, hasTmdbToken } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const kind = (request.nextUrl.searchParams.get("kind") || "movie") as MediaKind;
  if (!["movie", "tv", "anime"].includes(kind)) {
    return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
  }

  try {
    if (kind === "anime") {
      const result = await getRandomAnime();
      if (!result) return NextResponse.json({ error: "No anime found" }, { status: 404 });
      return NextResponse.json({ result });
    }

    if (!hasTmdbToken()) {
      return NextResponse.json({ error: "TMDB_TOKEN is not set" }, { status: 503 });
    }

    const result = await getRandomTmdbTitle(kind);
    if (!result) return NextResponse.json({ error: "No title found" }, { status: 404 });
    return NextResponse.json({ result });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Random pick failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

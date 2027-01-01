import { NextRequest, NextResponse } from "next/server";
import { searchAnime } from "@/lib/anilist";
import { hasTmdbToken, searchMulti } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const query = request.nextUrl.searchParams.get("q") || "";
  try {
    const [tmdbResults, animeResults] = await Promise.all([
      hasTmdbToken() ? searchMulti(query) : Promise.resolve([]),
      searchAnime(query).catch(() => []),
    ]);
    const moviesAndShows = tmdbResults.filter((item) => item.kind !== "anime");
    return NextResponse.json({ results: [...moviesAndShows, ...animeResults].slice(0, 12) });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Search failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

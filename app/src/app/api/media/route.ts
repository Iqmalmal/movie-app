import { NextRequest, NextResponse } from "next/server";
import { getAnimeByKeys } from "@/lib/anilist";
import { getTitlesByKeys, hasTmdbToken } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const keys = (request.nextUrl.searchParams.get("keys") || "")
    .split(",")
    .map((value) => value.trim())
    .filter(Boolean)
    .slice(0, 40);

  try {
    const tmdbKeys = keys.filter((key) => key.startsWith("movie:") || key.startsWith("tv:"));
    const animeKeys = keys.filter((key) => key.startsWith("anime:"));
    const [tmdbResults, animeResults] = await Promise.all([
      tmdbKeys.length && hasTmdbToken() ? getTitlesByKeys(tmdbKeys) : Promise.resolve([]),
      animeKeys.length ? getAnimeByKeys(animeKeys) : Promise.resolve([]),
    ]);
    const byKey = new Map([...tmdbResults, ...animeResults].map((item) => [item.mediaKey, item]));
    return NextResponse.json({
      results: keys.map((key) => byKey.get(key)).filter(Boolean),
    });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Lookup failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

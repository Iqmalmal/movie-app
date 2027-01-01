import { NextRequest, NextResponse } from "next/server";
import { MediaKind } from "@/lib/media";
import { discoverAnime, getLatestAnimeForDay } from "@/lib/anilist";
import { discoverBrowse, hasTmdbToken } from "@/lib/tmdb";

export async function GET(request: NextRequest) {
  const params = request.nextUrl.searchParams;
  const kind = (params.get("kind") || "movie") as MediaKind;
  if (!["movie", "tv", "anime"].includes(kind)) {
    return NextResponse.json({ error: "Invalid kind" }, { status: 400 });
  }

  try {
    if (kind === "anime") {
      const sort = params.get("sort") || "popular";
      const format = params.get("format") === "movie" ? "movie" : "series";
      const results =
        format === "series" &&
        sort === "newest" &&
        (params.get("genre") || "All") === "All" &&
        (params.get("year") || "any year") === "any year"
          ? await getLatestAnimeForDay(Number(params.get("day") || "0"))
          : await discoverAnime({
              genre: params.get("genre") || "All",
              year: params.get("year") || "any year",
              sort,
              format,
            });
      return NextResponse.json({ results });
    }

    if (!hasTmdbToken()) {
      return NextResponse.json({ error: "TMDB_TOKEN is not set" }, { status: 503 });
    }

    const results = await discoverBrowse({
      kind,
      genre: params.get("genre") || "All",
      year: params.get("year") || "any year",
      country: params.get("country") || "anywhere",
      sort: params.get("sort") || "popular",
    });
    return NextResponse.json({ results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Browse failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

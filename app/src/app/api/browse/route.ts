import { NextRequest, NextResponse } from "next/server";
import { MediaKind } from "@/lib/media";
import { discoverAnime, discoverAnimePage, getLatestAnimePage } from "@/lib/anilist";
import { discoverBrowse, discoverBrowsePage, hasTmdbToken } from "@/lib/tmdb";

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
      const pageSize = Number(params.get("pageSize") || "0");
      if (format === "movie" && pageSize > 0) {
        const paged = await discoverAnimePage(
          {
            genre: params.get("genre") || "All",
            year: params.get("year") || "any year",
            sort,
            format,
          },
          Number(params.get("page") || "1"),
          pageSize
        );
        return NextResponse.json(paged);
      }
      const results =
        format === "series" &&
        sort === "newest" &&
        (params.get("genre") || "All") === "All" &&
        (params.get("year") || "any year") === "any year"
          ? await getLatestAnimePage(Number(params.get("page") || "1"))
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

    const options = {
      kind,
      genre: params.get("genre") || "All",
      year: params.get("year") || "any year",
      country: params.get("country") || "anywhere",
      sort: params.get("sort") || "popular",
    };
    const pageSize = Number(params.get("pageSize") || "0");
    if (pageSize > 0) {
      const paged = await discoverBrowsePage(options, Number(params.get("page") || "1"), pageSize);
      return NextResponse.json(paged);
    }
    const results = await discoverBrowse(options);
    return NextResponse.json({ results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Browse failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

import { NextRequest, NextResponse } from "next/server";
import { discoverBrowse, getLatestTrendingTv, getPopularMovies, getPopularTv, getTrendingKind, getTvCategoryLists, hasTmdbToken, TvCatalogCategory } from "@/lib/tmdb";

const TV_CATEGORIES: TvCatalogCategory[] = ["series", "kdrama", "cdrama", "jdrama"];

export async function GET(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind") === "tv" ? "tv" : "movie";
  const categoryParam = request.nextUrl.searchParams.get("category") || "series";
  if (!hasTmdbToken()) {
    return NextResponse.json({ error: "TMDB_TOKEN is not set" }, { status: 503 });
  }

  try {
    if (kind === "tv" && TV_CATEGORIES.includes(categoryParam as TvCatalogCategory) && categoryParam !== "series") {
      const lists = await getTvCategoryLists(categoryParam as TvCatalogCategory);
      return NextResponse.json(lists);
    }

    const [latest, popular, trending] = await Promise.all([
      discoverBrowse({ kind, sort: "newest" }),
      kind === "movie" ? getPopularMovies() : getPopularTv(),
      kind === "tv" ? getLatestTrendingTv("series") : getTrendingKind(kind),
    ]);
    return NextResponse.json({ latest, popular, trending });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Catalog failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

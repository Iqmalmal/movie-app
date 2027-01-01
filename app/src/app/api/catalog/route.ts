import { NextRequest, NextResponse } from "next/server";
import { discoverBrowse, getCatalogPage, getLatestTrendingTv, getPopularMovies, getPopularTv, getTrendingKind, getTvCategoryLists, hasTmdbToken, TvCatalogCategory } from "@/lib/tmdb";

const TV_CATEGORIES: TvCatalogCategory[] = ["series", "kdrama", "cdrama", "jdrama"];

export async function GET(request: NextRequest) {
  const kind = request.nextUrl.searchParams.get("kind") === "tv" ? "tv" : "movie";
  const categoryParam = request.nextUrl.searchParams.get("category") || "series";
  if (!hasTmdbToken()) {
    return NextResponse.json({ error: "TMDB_TOKEN is not set" }, { status: 503 });
  }

  const pageSize = Number(request.nextUrl.searchParams.get("pageSize") || "0");
  const page = Number(request.nextUrl.searchParams.get("page") || "1");
  const focus = request.nextUrl.searchParams.get("focus") === "popular" ? "popular" : "latest";

  try {
    if (pageSize > 0) {
      const category = TV_CATEGORIES.includes(categoryParam as TvCatalogCategory)
        ? (categoryParam as TvCatalogCategory)
        : "series";
      const [paged, trending] = await Promise.all([
        getCatalogPage({
          kind,
          category: kind === "tv" ? category : "series",
          focus,
          page,
          pageSize,
        }),
        kind === "tv" ? getLatestTrendingTv(category) : getTrendingKind(kind),
      ]);
      return NextResponse.json({ ...paged, trending });
    }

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

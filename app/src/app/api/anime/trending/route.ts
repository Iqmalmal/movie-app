import { NextResponse } from "next/server";
import { getTrendingAnime } from "@/lib/anilist";
import { findAnimeHeroBackdrop } from "@/lib/tmdb";

export async function GET() {
  try {
    const data = await getTrendingAnime();
    const results = await Promise.all(
      data.results.map(async (item) => {
        try {
          const backdrop = await findAnimeHeroBackdrop(item.title, item.year, item.tmdbType);
          return backdrop ? { ...item, backdropPath: backdrop } : item;
        } catch {
          return item;
        }
      })
    );
    return NextResponse.json({ ...data, results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Trending anime failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

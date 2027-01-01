import { NextResponse } from "next/server";
import { getTrendingAnime } from "@/lib/anilist";

export async function GET() {
  try {
    const data = await getTrendingAnime();
    return NextResponse.json(data);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Trending anime failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

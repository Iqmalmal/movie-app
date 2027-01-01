import { NextResponse } from "next/server";
import { getAnimeSchedule } from "@/lib/anilist";

export async function GET() {
  try {
    const results = await getAnimeSchedule();
    return NextResponse.json({ results });
  } catch (error) {
    const message = error instanceof Error ? error.message : "Schedule failed";
    return NextResponse.json({ error: message }, { status: 502 });
  }
}

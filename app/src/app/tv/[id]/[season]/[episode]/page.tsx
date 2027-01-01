import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WatchClient } from "@/components/WatchClient";
import { SetupNotice } from "@/components/SetupNotice";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getTitleDetails, hasTmdbToken } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

function positiveInt(value: string) {
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return parsed > 0 ? parsed : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; season: string; episode: string }>;
}): Promise<Metadata> {
  const { id, season, episode } = await params;
  if (!hasTmdbToken()) return { title: "Watch | Mal-VHS" };
  const item = await getTitleDetails("tv", id);
  return {
    title: item ? `${item.title} S${season}E${episode} | Mal-VHS` : "Watch | Mal-VHS",
    description: item?.description ?? "Watch on Mal-VHS.",
  };
}

export default async function TvWatchPage({
  params,
}: {
  params: Promise<{ id: string; season: string; episode: string }>;
}) {
  const { id, season, episode } = await params;
  const seasonNumber = positiveInt(season);
  const episodeNumber = positiveInt(episode);
  if (!seasonNumber || !episodeNumber) notFound();

  if (!hasTmdbToken()) {
    return (
      <div className="min-h-screen bg-[#0f0f0f]">
        <Header />
        <SetupNotice message="Series playback needs a TMDB token." />
        <Footer />
      </div>
    );
  }

  const item = await getTitleDetails("tv", id);
  if (!item) notFound();
  return <WatchClient item={item} season={seasonNumber} episode={episodeNumber} />;
}

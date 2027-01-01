import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WatchClient } from "@/components/WatchClient";
import { getAnimeDetails } from "@/lib/anilist";

export const dynamic = "force-dynamic";

function positiveInt(value: string) {
  if (!/^\d+$/.test(value)) return null;
  const parsed = Number(value);
  return parsed > 0 ? parsed : null;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string; episode: string }>;
}): Promise<Metadata> {
  const { id, episode } = await params;
  const item = await getAnimeDetails(id);
  return {
    title: item ? `${item.title} Episode ${episode} | Mal-VHS` : "Watch | Mal-VHS",
    description: item?.description ?? "Watch on Mal-VHS.",
  };
}

export default async function AnimeWatchPage({
  params,
}: {
  params: Promise<{ id: string; episode: string }>;
}) {
  const { id, episode } = await params;
  const episodeNumber = positiveInt(episode);
  if (!episodeNumber) notFound();
  const item = await getAnimeDetails(id);
  if (!item) notFound();
  return <WatchClient item={item} episode={episodeNumber} />;
}

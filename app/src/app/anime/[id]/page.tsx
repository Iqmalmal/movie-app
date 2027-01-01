import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailClient } from "@/components/DetailClient";
import { getAnimeDetails } from "@/lib/anilist";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = await getAnimeDetails(id);
  return {
    title: item ? `${item.title} | Mal-VHS` : "Anime | Mal-VHS",
    description: item?.description ?? "Anime details on Mal-VHS.",
  };
}

export default async function AnimeDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = await getAnimeDetails(id);
  if (!item) notFound();
  return <DetailClient item={item} />;
}

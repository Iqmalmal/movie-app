import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { CATALOG, getMediaById } from "@/data/catalog";
import { DetailClient } from "@/components/DetailClient";

export function generateStaticParams() {
  return CATALOG.filter((item) => item.kind !== "tv").map((item) => ({
    id: item.id,
  }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  const item = getMediaById(id);
  return {
    title: item ? `${item.title} | Movy` : "Movie | Movy",
    description: item?.description ?? "Watch details on Movy.",
  };
}

export default async function MovieDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  const item = getMediaById(id);
  if (!item) notFound();
  return <DetailClient item={item} />;
}

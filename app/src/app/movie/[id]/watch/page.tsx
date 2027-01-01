import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { WatchClient } from "@/components/WatchClient";
import { SetupNotice } from "@/components/SetupNotice";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { getTitleDetails, hasTmdbToken } from "@/lib/tmdb";

export const dynamic = "force-dynamic";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ id: string }>;
}): Promise<Metadata> {
  const { id } = await params;
  if (!hasTmdbToken()) return { title: "Watch | Mal-VHS" };
  const item = await getTitleDetails("movie", id);
  return {
    title: item ? `Watch ${item.title} | Mal-VHS` : "Watch | Mal-VHS",
    description: item?.description ?? "Watch on Mal-VHS.",
  };
}

export default async function MovieWatchPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!hasTmdbToken()) {
    return (
      <div className="min-h-screen bg-[#0f0f0f]">
        <Header />
        <SetupNotice message="Movie playback needs a TMDB token." />
        <Footer />
      </div>
    );
  }
  const item = await getTitleDetails("movie", id);
  if (!item) notFound();
  return <WatchClient item={item} />;
}

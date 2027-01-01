import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { DetailClient } from "@/components/DetailClient";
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
  if (!hasTmdbToken()) return { title: "Show | Mal-VHS" };
  const item = await getTitleDetails("tv", id);
  return {
    title: item ? `${item.title} | Mal-VHS` : "Show | Mal-VHS",
    description: item?.description ?? "Series details on Mal-VHS.",
  };
}

export default async function TvDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  if (!hasTmdbToken()) {
    return (
      <div className="min-h-screen bg-[#0f0f0f]">
        <Header />
        <SetupNotice message="Series details need a TMDB token." />
        <Footer />
      </div>
    );
  }
  const item = await getTitleDetails("tv", id);
  if (!item) notFound();
  return <DetailClient item={item} />;
}

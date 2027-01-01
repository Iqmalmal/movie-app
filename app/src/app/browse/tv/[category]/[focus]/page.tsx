import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CatalogHubClient } from "@/components/CatalogHubClient";

const CATEGORIES = {
  kdrama: "K-Drama",
  cdrama: "C-Drama",
  jdrama: "J-Drama",
} as const;

const FOCUSES = ["latest", "popular"] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ category: string; focus: string }>;
}): Promise<Metadata> {
  const { category, focus } = await params;
  const label = CATEGORIES[category as keyof typeof CATEGORIES];
  if (!label || !FOCUSES.includes(focus as (typeof FOCUSES)[number])) {
    return { title: "Series | Mal-VHS" };
  }
  const heading = focus === "latest" ? `Latest ${label}` : `Popular ${label}`;
  return {
    title: `${heading} | Mal-VHS`,
    description: `${heading}, recommendations, and trending series from TMDB.`,
  };
}

export default async function DramaCatalogPage({
  params,
}: {
  params: Promise<{ category: string; focus: string }>;
}) {
  const { category, focus } = await params;
  if (!(category in CATEGORIES) || !FOCUSES.includes(focus as (typeof FOCUSES)[number])) {
    notFound();
  }

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />
      <CatalogHubClient
        kind="tv"
        focus={focus as "latest" | "popular"}
        category={category as keyof typeof CATEGORIES}
      />
      <Footer />
    </div>
  );
}

import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CatalogHubClient } from "@/components/CatalogHubClient";

export const metadata: Metadata = {
  title: "Popular series | Mal-VHS",
  description: "Popular, recommended, and latest series from TMDB.",
};

export default function PopularSeriesPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />
      <CatalogHubClient kind="tv" focus="popular" />
      <Footer />
    </div>
  );
}

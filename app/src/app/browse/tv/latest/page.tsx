import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CatalogHubClient } from "@/components/CatalogHubClient";

export const metadata: Metadata = {
  title: "Latest series | Mal-VHS",
  description: "Latest, recommended, and popular series from TMDB.",
};

export default function LatestSeriesPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />
      <CatalogHubClient kind="tv" focus="latest" />
      <Footer />
    </div>
  );
}

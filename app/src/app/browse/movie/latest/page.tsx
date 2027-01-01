import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CatalogHubClient } from "@/components/CatalogHubClient";

export const metadata: Metadata = {
  title: "Latest movies | Mal-VHS",
  description: "Latest, recommended, and popular movies from TMDB.",
};

export default function LatestMoviesPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />
      <CatalogHubClient kind="movie" focus="latest" />
      <Footer />
    </div>
  );
}

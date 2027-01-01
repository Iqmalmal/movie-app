import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { CatalogHubClient } from "@/components/CatalogHubClient";

export const metadata: Metadata = {
  title: "Popular movies | Mal-VHS",
  description: "Popular, recommended, and latest movies from TMDB.",
};

export default function PopularMoviesPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />
      <CatalogHubClient kind="movie" focus="popular" />
      <Footer />
    </div>
  );
}

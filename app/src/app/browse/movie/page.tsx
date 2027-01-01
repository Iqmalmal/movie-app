import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BrowseClient } from "@/components/BrowseClient";

export const metadata: Metadata = {
  title: "Movies | Mal-VHS",
  description: "Browse popular movies from TMDB.",
};

export default function BrowseMoviesPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />
      <BrowseClient kind="movie" />
      <Footer />
    </div>
  );
}

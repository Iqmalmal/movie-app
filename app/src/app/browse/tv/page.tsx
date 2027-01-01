import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BrowseClient } from "@/components/BrowseClient";

export const metadata: Metadata = {
  title: "Shows | Mal-VHS",
  description: "Browse popular series from TMDB.",
};

export default function BrowseTvPage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />
      <BrowseClient kind="tv" />
      <Footer />
    </div>
  );
}

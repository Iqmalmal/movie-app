import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { AnimeBrowseClient } from "@/components/AnimeBrowseClient";

export const metadata: Metadata = {
  title: "Anime | Mal-VHS",
  description: "Latest and popular anime from AniList, plus the airing schedule.",
};

export default function BrowseAnimePage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />
      <AnimeBrowseClient />
      <Footer />
    </div>
  );
}

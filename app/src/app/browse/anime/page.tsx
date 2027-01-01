import type { Metadata } from "next";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { BrowseClient } from "@/components/BrowseClient";

export const metadata: Metadata = {
  title: "Anime | Movy",
  description: "Discover the latest and trending anime.",
};

export default function BrowseAnimePage() {
  return (
    <div className="min-h-screen bg-[#0f0f0f] pb-[45px]">
      <Header />
      <BrowseClient kind="anime" />
      <Footer />
    </div>
  );
}

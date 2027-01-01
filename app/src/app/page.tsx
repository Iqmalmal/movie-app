import React from "react";
import Link from "next/link";
import { ChevronRight } from "lucide-react";
import { Header } from "@/components/Header";
import { Footer } from "@/components/Footer";
import { HomeBillboard } from "@/components/HomeBillboard";
import { TopTenRow } from "@/components/TopTenRow";
import { ProviderRow } from "@/components/ProviderRow";
import { ScrollRow } from "@/components/ScrollRow";
import { MediaCard } from "@/components/MediaCard";
import { CinematicArt } from "@/components/ArtworkCard";
import {
  POPULAR_GENRES,
  getMediaByTitles,
} from "@/data/catalog";
import {
  HOME_4K,
  HOME_MOST_LIKED,
  HOME_TOP_RATED,
  HOME_TRENDING,
  HOME_UPCOMING,
} from "@/data/originalCatalog";

function SectionHeading({
  title,
  href,
}: {
  title: string;
  href?: string;
}) {
  return (
    <div
      className="mb-3.5 flex items-center justify-between md:mb-4"
      style={{ paddingLeft: "var(--gutter)", paddingRight: "var(--gutter)" }}
    >
      {href ? (
        <Link prefetch={false}
          href={href}
          className="group inline-flex items-center gap-1 text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] transition-colors hover:text-white md:text-[22px]"
        >
          <h2 className="text-[18px] font-semibold leading-tight tracking-[-0.015em] md:text-[22px]">
            {title}
          </h2>
          <ChevronRight className="h-5 w-5 text-[#8c8c8c] transition-transform group-hover:translate-x-0.5 group-hover:text-white" />
        </Link>
      ) : (
        <h2 className="text-[18px] font-semibold leading-tight tracking-[-0.015em] text-[#f2f2f2] md:text-[22px]">
          {title}
        </h2>
      )}
    </div>
  );
}

export default function HomePage() {
  const upcomingShows = getMediaByTitles(HOME_UPCOMING);
  const mostLiked = getMediaByTitles(HOME_MOST_LIKED);
  const trendingWeek = getMediaByTitles(HOME_TRENDING);
  const recently4K = getMediaByTitles(HOME_4K);
  const topRated = getMediaByTitles(HOME_TOP_RATED);

  return (
    <div className="min-h-screen bg-[#0f0f0f]">
      <Header />

      <main className="relative z-[1] pb-[54px] md:pb-16 md:pt-0">
        <h1 className="sr-only">Movy - Watch Free Movies & TV Shows Online</h1>

        {/* Hero Billboard Carousel */}
        <HomeBillboard />

        <div className="layout-container md:pb-[23px] lg:pb-[14px]">
        {/* TOP 10 on Movy today */}
        <TopTenRow />

        {/* Current & upcoming TV shows */}
        <div className="mt-8 md:mt-10">
          <SectionHeading title="Current & upcoming TV shows" href="/browse/tv/" />
          <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
            {upcomingShows.map((item) => (
              <div key={item.id} className="w-[158px] shrink-0 md:w-[320px]">
                <MediaCard
                  item={item}
                  layout="adaptive"
                  metaMode="episode"
                  className="w-full"
                />
              </div>
            ))}
          </ScrollRow>
        </div>

        {/* Most Liked */}
        <div className="mt-8 md:mt-10">
          <SectionHeading title="Most Liked" />
          <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
            {mostLiked.map((item) => (
              <div key={item.id} className="w-[158px] shrink-0 md:w-[320px]">
                <MediaCard
                  item={item}
                  layout="adaptive"
                  metaMode="likes"
                  className="w-full"
                />
              </div>
            ))}
          </ScrollRow>
        </div>

        {/* Trending This Week */}
        <div className="mt-8 md:mt-10">
          <SectionHeading title="Trending This Week" />
          <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
            {trendingWeek.map((item) => (
              <div key={item.id} className="w-[158px] shrink-0 md:w-[320px]">
                <MediaCard
                  item={item}
                  layout="adaptive"
                  className="w-full"
                />
              </div>
            ))}
          </ScrollRow>
        </div>

        {/* Only on [Provider] interactive toggle row */}
        <ProviderRow />

        {/* Recently added in 4K */}
        <div className="mt-8 md:mt-10">
          <SectionHeading title="Recently added in 4K" href="/browse/movie/" />
          <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
            {recently4K.map((item) => (
              <div key={item.id} className="w-[158px] shrink-0 md:w-[320px]">
                <MediaCard
                  item={item}
                  layout="adaptive"
                  className="w-full"
                />
              </div>
            ))}
          </ScrollRow>
        </div>

        {/* Top rated */}
        <div className="mt-8 md:mt-10">
          <SectionHeading title="Top rated" />
          <ScrollRow markScrollRow cluster trackClassName="gap-1.5">
            {topRated.map((item) => (
              <div key={item.id} className="w-[158px] shrink-0 md:w-[320px]">
                <MediaCard
                  item={item}
                  layout="adaptive"
                  className="w-full"
                />
              </div>
            ))}
          </ScrollRow>
        </div>

        {/* Popular Genres (268x151 exact card size!) */}
        <div className="mt-8 md:mt-10">
          <SectionHeading title="Popular Genres" href="/browse/movie/" />
          <ScrollRow markScrollRow cluster trackClassName="gap-2.5">
            {POPULAR_GENRES.map((genre) => (
              <div key={genre.id} className="h-[126px] w-[224px] shrink-0 md:h-[151px] md:w-[268px]">
              <Link prefetch={false}
                href={genre.href}
                className="group relative block h-full w-full overflow-hidden rounded-[10px] border border-white/[0.06] bg-[#212121]"
              >
                <CinematicArt
                  palette={genre.palette}
                  motif={genre.motif}
                  variant="genre"
                  className="h-full w-full transition-transform duration-300 group-hover:scale-105"
                />
                <div
                  className="absolute inset-0"
                  style={{
                    background:
                      "linear-gradient(180deg, rgba(0,0,0,0.05) 0%, rgba(0,0,0,0.62) 100%)",
                  }}
                />
                <span className="absolute bottom-3 left-3.5 text-[17px] font-semibold text-white drop-shadow">
                  {genre.name}
                </span>
              </Link>
              </div>
            ))}
          </ScrollRow>
        </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
